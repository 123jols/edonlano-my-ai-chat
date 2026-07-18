import OpenAI from "openai";
import type { ChatMessage } from "./claude";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function streamOpenAI(
  messages: ChatMessage[],
  systemPrompt: string
) {
  const stream = await openai.chat.completions.create({
    model: "gpt-5.2", // update to whatever current model you have access to
    messages: [{ role: "system", content: systemPrompt }, ...messages],
    stream: true,
  });

  return new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || "";
        if (text) controller.enqueue(encoder.encode(text));
      }
      controller.close();
    },
  });
}
