import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const conversations = await prisma.conversation.findMany({
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json(conversations);
  } catch (error) {
    console.error("Failed to load conversations", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to load conversations" },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const conversation = await prisma.conversation.create({
      data: { title: "New chat" },
    });
    return NextResponse.json(conversation);
  } catch (error) {
    console.error("Failed to create conversation", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create a conversation" },
      { status: 500 }
    );
  }
}
