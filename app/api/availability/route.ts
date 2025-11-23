import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { addDays, format, parse, addMinutes, isBefore, isAfter, startOfDay, isSameDay } from 'date-fns';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const settings = await prisma.organizerSettings.findFirst({
      include: { blackoutDates: true } // Ambil data tanggal merah
    });
    
    if (!settings) {
      return NextResponse.json({ error: "Settings not found" }, { status: 500 });
    }

    const today = startOfDay(new Date());
    const endPeriod = addDays(today, 14);

    const bookings = await prisma.booking.findMany({
      where: {
        startTime: { gte: today, lt: endPeriod },
        status: 'CONFIRMED'
      }
    });

    let availableSlots = [];
    const { workDayStart, workDayEnd, meetingDuration, bufferTime, minNotice, blackoutDates } = settings;

    for (let i = 0; i < 14; i++) {
      const currentDate = addDays(today, i);
      const dateString = format(currentDate, 'yyyy-MM-dd');

      // Cek apakah hari ini tanggal merah?
      const isBlackout = blackoutDates.some(b => isSameDay(new Date(b.date), currentDate));
      if (isBlackout) {
        continue;
      }

      let slotTime = parse(`${dateString} ${workDayStart}`, 'yyyy-MM-dd HH:mm', new Date());
      const closingTime = parse(`${dateString} ${workDayEnd}`, 'yyyy-MM-dd HH:mm', new Date());

      while (isBefore(slotTime, closingTime)) {
        const slotEnd = addMinutes(slotTime, meetingDuration);

        if (isAfter(slotEnd, closingTime)) break;

        const nowPlusNotice = addMinutes(new Date(), minNotice);
        if (isBefore(slotTime, nowPlusNotice)) {
          slotTime = addMinutes(slotTime, meetingDuration);
          continue;
        }

        const isConflict = bookings.some(booking => {
          const bStart = new Date(booking.startTime);
          const bEnd = new Date(booking.endTime);
          const slotStartWithBuffer = addMinutes(slotTime, -bufferTime);
          const slotEndWithBuffer = addMinutes(slotEnd, bufferTime);
          return (slotEndWithBuffer > bStart && slotStartWithBuffer < bEnd);
        });

        if (!isConflict) {
          availableSlots.push({
            date: dateString,
            time: format(slotTime, 'HH:mm'),
            datetime: slotTime.toISOString()
          });
        }
        slotTime = addMinutes(slotTime, meetingDuration);
      }
    }

    return NextResponse.json({ slots: availableSlots });

  } catch (error) {
    console.error("Availability API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}