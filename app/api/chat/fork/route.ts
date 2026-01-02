import { auth } from "@clerk/nextjs/server";
import { nanoid } from "nanoid";
import { type NextRequest, NextResponse } from "next/server";
import {
  createChatOwnership,
  getChatMessages,
  saveChatMessage,
} from "@/lib/db/queries";

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    const { chatId } = await request.json();

    if (!chatId) {
      return NextResponse.json(
        { error: "Chat ID is required" },
        { status: 400 },
      );
    }

    // Get original chat messages
    const originalMessages = await getChatMessages(chatId);

    if (originalMessages.length === 0) {
      return NextResponse.json(
        { error: "Original chat not found" },
        { status: 404 },
      );
    }

    // Create new chat ID
    const newChatId = nanoid();

    // Copy all messages to new chat
    for (const msg of originalMessages) {
      await saveChatMessage({
        chatId: newChatId,
        role: msg.role,
        content: msg.content,
        code: msg.code || undefined,
        userId: userId || null,
      });
    }

    // Create ownership for new chat
    if (userId) {
      await createChatOwnership({
        chatId: newChatId,
        userId,
        ipAddress: null,
      });
    }

    return NextResponse.json({
      id: newChatId,
      object: "chat",
      forkedFrom: chatId,
    });
  } catch (error) {
    console.error("Error forking chat:", error);
    return NextResponse.json({ error: "Failed to fork chat" }, { status: 500 });
  }
}
