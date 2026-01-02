import { auth } from "@clerk/nextjs/server";
import { type NextRequest, NextResponse } from "next/server";
import {
  getChatMessages,
  getChatOwnership,
  getLatestCodeMessage,
} from "@/lib/db/queries";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ chatId: string }> },
) {
  try {
    const { userId } = await auth();
    const { chatId } = await params;

    if (!chatId) {
      return NextResponse.json(
        { error: "Chat ID is required" },
        { status: 400 },
      );
    }

    // Check ownership if user is logged in
    if (userId) {
      const ownership = await getChatOwnership({ chatId });

      if (!ownership) {
        return NextResponse.json({ error: "Chat not found" }, { status: 404 });
      }

      if (ownership.userId !== userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const messages = await getChatMessages(chatId);
    const latestCode = await getLatestCodeMessage(chatId);

    if (messages.length === 0) {
      return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    }

    const chatDetails = {
      id: chatId,
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        code: m.code,
      })),
      demo: latestCode?.code ? "" : "", // Preview URL would be generated from code
      createdAt: messages[0]?.createdAt,
      updatedAt: messages[messages.length - 1]?.createdAt,
    };

    return NextResponse.json(chatDetails);
  } catch (error) {
    console.error("Error fetching chat details:", error);

    return NextResponse.json(
      {
        error: "Failed to fetch chat details",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
