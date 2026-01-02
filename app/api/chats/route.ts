import { auth } from "@clerk/nextjs/server";
import { type NextRequest, NextResponse } from "next/server";
import { getChatIdsByUserId, getChatMessages } from "@/lib/db/queries";

export async function GET(_request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ data: [] });
    }

    const chatIds = await getChatIdsByUserId({ userId });
    const userChats = await Promise.all(
      chatIds.map(async (chatId) => {
        const messages = await getChatMessages(chatId);
        const firstMessage = messages.find((m) => m.role === "user");

        return {
          id: chatId,
          name: firstMessage?.content?.slice(0, 50) || "Untitled",
          createdAt:
            messages[0]?.createdAt?.toISOString() || new Date().toISOString(),
          updatedAt:
            messages[messages.length - 1]?.createdAt?.toISOString() ||
            new Date().toISOString(),
        };
      }),
    );

    return NextResponse.json({
      object: "list",
      data: userChats,
    });
  } catch (error) {
    console.error("Chats fetch error:", error);

    return NextResponse.json(
      {
        error: "Failed to fetch chats",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
