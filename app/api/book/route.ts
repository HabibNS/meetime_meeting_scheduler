import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { addMinutes, parseISO } from 'date-fns';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, datetime, phone, } = body;

    // Validasi Input
    if (!name || !email || !datetime || !phone) {
      return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
    }

    const bookingStart = parseISO(datetime);
    
    // Ambil durasi rapat dari settings
    const settings = await prisma.organizerSettings.findFirst();
    const duration = settings?.meetingDuration || 30;
    const bookingEnd = addMinutes(bookingStart, duration);

    // TRANSACTION (Cek Bentrok)
    const result = await prisma.$transaction(async (tx) => {
      // Cek apakah slot SUDAH ada yang punya?
      const bentrok = await tx.booking.count({
        where: {
          status: 'CONFIRMED',
          OR: [
            {
              startTime: { lt: bookingEnd },
              endTime: { gt: bookingStart }
            }
          ]
        }
      });

      if (bentrok > 0) {
        throw new Error("Maaf, terlambat! Slot ini baru saja diambil orang lain.");
      }

      // Simpan Booking
      return await tx.booking.create({
        data: {
          inviteeName: name,
          inviteeEmail: email,
          inviteePhone: phone,
          startTime: bookingStart,
          endTime: bookingEnd,
          status: 'CONFIRMED'
        }
      });
    });

    return NextResponse.json({ success: true, data: result });

  } catch (error: any) {
    console.error("Booking Error:", error);
    return NextResponse.json(
      { error: error.message || "Terjadi kesalahan server" }, 
      { status: 500 }
    );
  }
}