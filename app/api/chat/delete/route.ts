import { auth } from "@clerk/nextjs/server";
import { type NextRequest, NextResponse } from "next/server";
import { deleteChat, getChatOwnership } from "@/lib/db/queries";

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

    // Verify ownership if user is logged in
    if (userId) {
      const ownership = await getChatOwnership({ chatId });

      if (!ownership) {
        return NextResponse.json({ error: "Chat not found" }, { status: 404 });
      }

      if (ownership.userId !== userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const result = await deleteChat(chatId);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error deleting chat:", error);
    return NextResponse.json(
      { error: "Failed to delete chat" },
      { status: 500 },
    );
  }
}
