import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET: Ambil pengaturan (khususnya timeZone)
export async function GET() {
  try {
    const settings = await prisma.organizerSettings.findFirst({
      select: { timeZone: true }
    });
    return NextResponse.json(settings);
  } catch (error) {
    console.error("Settings API Error:", error);
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}