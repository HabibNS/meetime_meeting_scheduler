import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Memulai seeding...')

  // 1. Bersihkan data lama
  await prisma.booking.deleteMany()
  await prisma.blackoutDate.deleteMany()
  await prisma.organizerSettings.deleteMany()
  
  console.log('🧹 Data lama dibersihkan.')

  // 2. Pengaturan Organizer (Jam 09:00 - 17:00)
  const lusa = new Date();
  lusa.setDate(lusa.getDate() + 2); 
  await prisma.organizerSettings.create({
    data: {
      workDayStart: '09:00',
      workDayEnd: '17:00',
      meetingDuration: 30, 
      bufferTime: 10,       
      minNotice: 60,       
      timeZone: 'Asia/Jakarta', 
      blackoutDates: {
        create: [
          {
            date: lusa,
            reason: 'Libur Nasional'
          }
        ]
      }     
    }
  })
  
  console.log('⚙️ Organizer Settings dibuat.')

  // 3. Test booking 
  const besok = new Date()
  besok.setDate(besok.getDate() + 1)
  besok.setHours(10, 0, 0, 0) // Jam 10:00 WIB

  const selesai = new Date(besok)
  selesai.setMinutes(besok.getMinutes() + 30) // Selesai 10:30

  await prisma.booking.create({
    data: {
      inviteeName: 'Budi (Contoh)',
      inviteeEmail: 'budi@test.com',
      startTime: besok,
      endTime: selesai,
      status: 'CONFIRMED'
    }
  })

  console.log('📅 Booking dummy berhasil dibuat.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })