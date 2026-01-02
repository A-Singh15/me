import { auth } from "@clerk/nextjs/server";
import { type NextRequest, NextResponse } from "next/server";
import { createChatOwnership } from "@/lib/db/queries";

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIP = request.headers.get("x-real-ip");

  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  if (realIP) {
    return realIP;
  }

  return "unknown";
}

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

    const clientIP = getClientIP(request);
    await createChatOwnership({
      chatId,
      userId: userId || null,
      ipAddress: userId ? null : clientIP,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to create chat ownership/log:", error);
    return NextResponse.json(
      { error: "Failed to create ownership record" },
      { status: 500 },
    );
  }
}
