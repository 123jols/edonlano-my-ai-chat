import type { ChatMessage } from "./claude";

export async function streamGroq(messages: ChatMessage[], systemPrompt: string) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("No Groq API key configured. Set GROQ_API_KEY in your environment.");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      stream: true,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Groq request failed (${response.status}): ${text}`);
  }

  if (!response.body) {
    throw new Error("Groq returned no response body.");
  }

  return new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const decoder = new TextDecoder();
      const reader = response.body!.getReader();
      let buffer = "";

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;

            const payload = trimmed.slice(5).trim();
            if (payload === "[DONE]") {
              controller.close();
              return;
            }

            try {
              const parsed = JSON.parse(payload);
              const text = parsed.choices?.[0]?.delta?.content || "";
              if (text) {
                controller.enqueue(encoder.encode(text));
              }
            } catch {
              // Ignore malformed SSE chunks and keep streaming.
            }
          }
        }

        if (buffer) {
          const trimmed = buffer.trim();
          if (trimmed.startsWith("data:")) {
            const payload = trimmed.slice(5).trim();
            if (payload !== "[DONE]") {
              try {
                const parsed = JSON.parse(payload);
                const text = parsed.choices?.[0]?.delta?.content || "";
                if (text) {
                  controller.enqueue(encoder.encode(text));
                }
              } catch {
                // Ignore malformed SSE chunks and keep streaming.
              }
            }
          }
        }
      } finally {
        controller.close();
      }
    },
  });
}
