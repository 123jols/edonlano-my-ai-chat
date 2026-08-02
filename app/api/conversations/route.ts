import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const conversations = await prisma.conversation.findMany({
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json(conversations);
}

export async function POST() {
  const conversation = await prisma.conversation.create({
    data: { title: "New chat" },
  });
  return NextResponse.json(conversation);
}
