import "server-only";

import type { ChatMessage, ChatOwnership } from "@prisma/client";
import { db } from "./db";

/** Creates a mapping between a chat ID and a user ID (or IP for anonymous). */
export async function createChatOwnership({
  chatId,
  userId,
  ipAddress,
}: {
  chatId: string;
  userId?: string | null;
  ipAddress?: string | null;
}) {
  try {
    return await db.chatOwnership.upsert({
      where: { chatId },
      update: {},
      create: {
        chatId,
        userId: userId || null,
        ipAddress: ipAddress || null,
      },
    });
  } catch (error) {
    console.error("Failed to create chat ownership in database");
    throw error;
  }
}

/** Gets the ownership record for a chat ID. */
export async function getChatOwnership({
  chatId,
}: {
  chatId: string;
}): Promise<ChatOwnership | null> {
  try {
    return await db.chatOwnership.findUnique({
      where: { chatId },
    });
  } catch (error) {
    console.error("Failed to get chat ownership from database");
    throw error;
  }
}

/** Gets all chat IDs owned by a user, sorted by creation date (newest first). */
export async function getChatIdsByUserId({
  userId,
}: {
  userId: string;
}): Promise<string[]> {
  try {
    const ownerships = await db.chatOwnership.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { chatId: true },
    });

    return ownerships.map((o) => o.chatId);
  } catch (error) {
    console.error("Failed to get chat IDs by user from database");
    throw error;
  }
}

/** Deletes the ownership record for a chat ID. */
export async function deleteChatOwnership({ chatId }: { chatId: string }) {
  try {
    return await db.chatOwnership.delete({
      where: { chatId },
    });
  } catch (error) {
    console.error("Failed to delete chat ownership from database");
    throw error;
  }
}

/**
 * Gets the number of chats created by a user in the specified time window.
 * Used for rate limiting authenticated users.
 */
export async function getChatCountByUserId({
  userId,
  differenceInHours,
}: {
  userId: string;
  differenceInHours: number;
}): Promise<number> {
  try {
    const hoursAgo = new Date(Date.now() - differenceInHours * 60 * 60 * 1000);

    return await db.chatOwnership.count({
      where: {
        userId,
        createdAt: {
          gte: hoursAgo,
        },
      },
    });
  } catch (error) {
    console.error("Failed to get chat count by user from database");
    throw error;
  }
}

/**
 * Gets the number of chats created from an IP address in the specified time window.
 * Used for rate limiting anonymous users.
 */
export async function getChatCountByIP({
  ipAddress,
  differenceInHours,
}: {
  ipAddress: string;
  differenceInHours: number;
}): Promise<number> {
  try {
    const hoursAgo = new Date(Date.now() - differenceInHours * 60 * 60 * 1000);

    return await db.chatOwnership.count({
      where: {
        ipAddress,
        createdAt: {
          gte: hoursAgo,
        },
      },
    });
  } catch (error) {
    console.error("Failed to get chat count by IP from database");
    throw error;
  }
}

/** Saves a chat message to the database. */
export async function saveChatMessage({
  chatId,
  role,
  content,
  code,
  userId,
}: {
  chatId: string;
  role: string;
  content: string;
  code?: string;
  userId?: string | null;
}) {
  try {
    return await db.chatMessage.create({
      data: {
        chatId,
        role,
        content,
        code: code || null,
        userId: userId || null,
      },
    });
  } catch (error) {
    console.error("Failed to save chat message to database");
    throw error;
  }
}

/** Gets all messages for a chat, ordered by creation date. */
export async function getChatMessages(chatId: string): Promise<ChatMessage[]> {
  try {
    return await db.chatMessage.findMany({
      where: { chatId },
      orderBy: { createdAt: "asc" },
    });
  } catch (error) {
    console.error("Failed to get chat messages from database");
    throw error;
  }
}

/** Gets the latest message with code for a chat (for preview). */
export async function getLatestCodeMessage(
  chatId: string,
): Promise<ChatMessage | null> {
  try {
    return await db.chatMessage.findFirst({
      where: {
        chatId,
        role: "assistant",
        code: {
          not: null,
        },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (error) {
    console.error("Failed to get latest code message from database");
    throw error;
  }
}

/** Deletes all messages for a chat. */
export async function deleteChatMessages(chatId: string) {
  try {
    return await db.chatMessage.deleteMany({
      where: { chatId },
    });
  } catch (error) {
    console.error("Failed to delete chat messages from database");
    throw error;
  }
}

/** Deletes a chat (messages and ownership). */
export async function deleteChat(chatId: string) {
  try {
    await deleteChatMessages(chatId);
    await deleteChatOwnership({ chatId });
    return { success: true };
  } catch (error) {
    console.error("Failed to delete chat from database");
    throw error;
  }
}
