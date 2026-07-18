import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { chunkText, embedBatch } from "@/lib/embeddings";

export const runtime = "nodejs";

async function extractText(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();

  if (name.endsWith(".pdf")) {
    const pdfParseModule: any = await import("pdf-parse");
    const pdfParse = pdfParseModule.default || pdfParseModule;
    const data = await pdfParse(buffer);
    return data.text;
  }
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
  // Fallback: treat as plain text (.txt, .md, etc.)
  return buffer.toString("utf-8");
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const text = await extractText(file);
  if (!text.trim()) {
    return NextResponse.json(
      { error: "Couldn't extract any text from that file" },
      { status: 400 }
    );
  }

  const document = await prisma.document.create({
    data: { filename: file.name },
  });

  const chunks = chunkText(text);
  const embeddings = await embedBatch(chunks);

  await prisma.chunk.createMany({
    data: chunks.map((content, i) => ({
      documentId: document.id,
      content,
      embedding: JSON.stringify(embeddings[i]),
    })),
  });

  return NextResponse.json({
    ok: true,
    filename: file.name,
    chunks: chunks.length,
  });
}
