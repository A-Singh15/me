import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import { PrismaClient } from "@prisma/client";

async function testPrisma() {
  console.log("Testing Prisma...");
  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
    const result = await prisma.$queryRaw`SELECT 1 as result`;
    console.log("✅ Prisma connected:", result);
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message.split('\n')[0] : String(e);
    console.error("❌ Prisma connection failed (Expected if no local DB):", msg);
  } finally {
    await prisma.$disconnect();
  }
}

async function testNvidia() {
  console.log("Testing NVIDIA NIM (via fetch)...");
  if (!process.env.NVIDIA_API_KEY) {
      console.log("⚠️ NVIDIA_API_KEY not found, skipping.");
      return;
  }

  const apiKey = process.env.NVIDIA_API_KEY;
  const baseUrl = process.env.NVIDIA_API_BASE || "https://integrate.api.nvidia.com/v1";

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "meta/llama-3.1-8b-instruct",
        messages: [{ role: "user", content: "Hello" }],
        max_tokens: 10,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }

    const data = await response.json();
    console.log("✅ NVIDIA response:", data.choices[0].message.content);
  } catch (e) {
    console.error("❌ NVIDIA test failed:", e);
  }
}

async function testGroq() {
  console.log("Testing Groq...");
  if (!process.env.GROQ_API_KEY) {
    console.log("⚠️ GROQ_API_KEY not found, skipping.");
    return;
  }
  try {
    const groq = createOpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const model = groq("llama-3.1-8b-instant");
    const { text } = await generateText({
      model,
      prompt: "Hello from a test script!",
    });
    console.log(`✅ Groq response: ${text.slice(0, 50)}...`);
  } catch (e) {
    console.error("❌ Groq test failed:", e);
  }
}

async function main() {
  await testPrisma();
  await testNvidia();
  await testGroq();
}

main();
