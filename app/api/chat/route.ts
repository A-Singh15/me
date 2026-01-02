import { auth } from "@clerk/nextjs/server";
import { streamText } from "ai";
import { nanoid } from "nanoid";
import { type NextRequest, NextResponse } from "next/server";
import { DEFAULT_MODEL, getModelClient } from "@/lib/models";
import { buildPrompt } from "@/lib/prompts";
import { createDataUrlPreview, extractCodeFromMarkdown } from "@/lib/sandbox";

// In-memory message store for development (no database)
const messageStore = new Map<
  string,
  Array<{ role: string; content: string }>
>();

export async function POST(request: NextRequest) {
  try {
    // Try to get auth, but don't fail if it's not available
    let _userId: string | null = null;
    try {
      const authResult = await auth();
      _userId = authResult.userId;
    } catch (_authError) {
      console.log("Auth not available, proceeding as anonymous");
    }

    const {
      message,
      chatId,
      streaming = true,
      model: modelId,
    } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 },
      );
    }

    // Get or create chat ID
    const currentChatId = chatId || nanoid();

    // Get previous messages from memory store
    const previousMessages = messageStore.get(currentChatId) || [];

    // Build messages array
    const messages = [
      // { role: "system" as const, content: REACT_COMPONENT_SYSTEM_PROMPT },
      ...previousMessages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      { role: "user" as const, content: buildPrompt(message) },
    ];

    // Get the model client
    let modelClient: any;
    try {
      modelClient = getModelClient(modelId || DEFAULT_MODEL.id);
    } catch (modelError) {
      console.error("Model client creation error:", modelError);
      return NextResponse.json(
        {
          error: "Failed to initialize model",
          details:
            modelError instanceof Error
              ? modelError.message
              : "Unknown model error",
        },
        { status: 500 },
      );
    }

    // Store user message in memory
    const updatedMessages = [
      ...previousMessages,
      { role: "user", content: message },
    ];
    messageStore.set(currentChatId, updatedMessages);

    if (streaming) {
      // Stream the response
      let result: any;
      try {
        result = streamText({
          model: modelClient,
          messages,
          temperature: 0.7,
          maxTokens: 4096,
        });
      } catch (streamError) {
        console.error("StreamText creation error:", streamError);
        return NextResponse.json(
          {
            error: "Failed to create stream",
            details:
              streamError instanceof Error
                ? streamError.message
                : "Unknown stream error",
          },
          { status: 500 },
        );
      }

      // Return streaming response with chat ID in header
      const encoder = new TextEncoder();
      let fullResponse = "";

      const stream = new ReadableStream({
        async start(controller) {
          // Send chat ID first
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "chat_id", id: currentChatId })}\n\n`,
            ),
          );

          try {
            for await (const chunk of result.textStream) {
              fullResponse += chunk;
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ type: "text", content: chunk })}\n\n`,
                ),
              );
            }

            // Extract code and create preview URL
            const code = extractCodeFromMarkdown(fullResponse);
            if (code) {
              const previewUrl = createDataUrlPreview(code);
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ type: "preview", url: previewUrl, code })}\n\n`,
                ),
              );
            }

            // Store assistant message in memory
            const msgs = messageStore.get(currentChatId) || [];
            msgs.push({ role: "assistant", content: fullResponse });
            messageStore.set(currentChatId, msgs);

            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            controller.close();
          } catch (error) {
            console.error("Stream error:", error);
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ type: "error", message: error instanceof Error ? error.message : "Stream failed" })}\n\n`,
              ),
            );
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    // Non-streaming response
    const result = await streamText({
      model: modelClient,
      messages,
      temperature: 0.7,
      maxTokens: 4096,
    });

    const fullResponse = await result.text;
    const code = extractCodeFromMarkdown(fullResponse);
    const previewUrl = code ? createDataUrlPreview(code) : "";

    // Store assistant message in memory
    updatedMessages.push({ role: "assistant", content: fullResponse });
    messageStore.set(currentChatId, updatedMessages);

    return NextResponse.json({
      id: currentChatId,
      demo: previewUrl,
      messages: [
        { role: "user", content: message },
        {
          role: "assistant",
          content: fullResponse,
          code,
        },
      ],
    });
  } catch (error) {
    console.error("Chat API Error:", error);
    // @ts-expect-error
    if (error.data) {
      // @ts-expect-error
      console.error("Error Data:", JSON.stringify(error.data, null, 2));
    }
    // @ts-expect-error
    if (error.cause) {
      // @ts-expect-error
      console.error("Error Cause:", error.cause);
    }

    return NextResponse.json(
      {
        error: "Failed to process request",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
