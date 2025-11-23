import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const bookings = await prisma.booking.findMany({
      orderBy: { startTime: 'asc' }
    });
    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Booking API Error (GET):", error);
    return NextResponse.json({ error: "Gagal mengambil data" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status } = body;
    
    const updated = await prisma.booking.update({
      where: { id: Number(id) },
      data: { status: status }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Booking API Error (PATCH):", error);
    return NextResponse.json({ error: "Gagal update status" }, { status: 500 });
  }
}