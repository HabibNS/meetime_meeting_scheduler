'use client';

import { useState, useEffect } from 'react';
// Area Logical
interface Slot {
  date: string;
  time: string;
  datetime: string;
}


export default function BookingPage() {
  // State (Penyimpanan Data Sementara di Browser)
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [bookingStatus, setBookingStatus] = useState('idle');

  // Ambil Data Jadwal saat Halaman Dibuka (Fetch)
  useEffect(() => {
    fetch('/api/availability')
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setSlots(data.slots);
        setLoading(false);
      })
      .catch((err) => {
        setError('Gagal memuat jadwal. Pastikan server database nyala.');
        setLoading(false);
      });
  }, []);

  // Fungsi saat Tombol "Konfirmasi" ditekan
  const handleBooking = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedSlot) return;

    setBookingStatus('loading');
    
    // Ambil data dari form
    const formData = new FormData(e.currentTarget);
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'), 
      datetime: selectedSlot.datetime
    };

    // Kirim data ke API
    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || 'Terjadi kesalahan');

      setBookingStatus('success');
      // Hapus slot yang baru saja di-booking dari daftar
      setSlots((prev) => prev.filter(s => s.datetime !== selectedSlot.datetime));
    } catch (err: any) {
      alert('Gagal Booking: ' + err.message);
      setBookingStatus('idle');
    }
  };

  // AREA TAMPILAN (UI)
  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        
        {/* Bagian Header */}
        <div className="bg-blue-700 p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">📅 Meetime</h1>
          <p className="text-blue-100">Tentukan jadwal yang paling nyaman sesuai dengan agenda anda.</p>
        </div>

        <div className="p-6 md:p-8">
          {/* Tampilan Loading / Error */}
          {loading && <p className="text-center text-gray-500 animate-pulse py-10">Sedang memuat jadwal...</p>}
          {error && <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">{error}</div>}

          {/* Tampilan Sukses Booking */}
          {bookingStatus === 'success' ? (
            <div className="text-center py-16 animate-in fade-in zoom-in duration-300">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-green-600 mb-2">Booking Berhasil!</h2>
              <p className="text-gray-600 mb-6">Jadwal Anda telah tercatat di sistem kami.</p>
              <button 
                onClick={() => { setBookingStatus('idle'); setSelectedSlot(null); }}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Buat Booking Baru
              </button>
            </div>
          ) : (
            !loading && (
              <>
                {/* Banner Pemberitahuan */}
                <div className="bg-yellow-50 border-l-4 border-yellow-500 text-yellow-800 px-4 py-4 mb-6 rounded-lg">
                  <p className="font-bold text-sm">⚠️ Perhatian Jadwal</p>
                  <ul className="text-xs list-disc ml-5 mt-1 mb-0"> 
                    <li>Jam Operasional kami adalah 09:00 - 17:00 WIB.</li>
                    <li>Booking jadwal dapat dilakukan minimal 60 menit sebelumnya.</li>
                  </ul>
                </div>

                <div className="grid md:grid-cols-12 gap-8">
                
                {/* KOLOM KIRI: DAFTAR SLOT */}
                <div className="md:col-span-5 border-r border-gray-100 pr-0 md:pr-6">
                  <h3 className="font-bold text-lg mb-4 text-gray-700">Pilih Waktu</h3>
                  
                  <div className="h-[400px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                    {slots.length === 0 ? (
                      <p className="text-gray-500 italic text-sm">Tidak ada slot tersedia dalam 14 hari ke depan.</p>
                    ) : (
                      slots.map((slot) => (
                        <button
                          key={slot.datetime}
                          onClick={() => setSelectedSlot(slot)}
                          className={`w-full text-left px-4 py-3 rounded-xl border transition-all duration-200 group
                            ${selectedSlot?.datetime === slot.datetime 
                              ? 'bg-blue-600 text-white border-blue-600 shadow-md transform scale-[1.02]' 
                              : 'bg-white text-slate-600 border-gray-200 hover:border-blue-400 hover:bg-blue-50'}
                          `}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium">
                               {new Date(slot.datetime).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}
                            </span>
                            <span className={`px-2 py-1 rounded text-xs font-bold ${selectedSlot?.datetime === slot.datetime ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
                              {slot.time}
                            </span>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* KOLOM KANAN: FORMULIR */}
                <div className="md:col-span-7 pl-0 md:pl-2">
                  <h3 className="font-bold text-lg mb-4 text-gray-700">Detail Anda</h3>
                  
                  {!selectedSlot ? (
                    <div className="h-[300px] flex flex-col items-center justify-center bg-gray-50 rounded-xl border border-dashed border-gray-300 text-gray-400">
                      <span className="text-4xl mb-2">👈</span>
                      <p>Pilih jadwal di sebelah kiri untuk lanjut.</p>
                    </div>
                  ) : (
                    <form onSubmit={handleBooking} className="bg-white space-y-5 animate-in slide-in-from-right-4 duration-300">
                      {/* Ringkasan Pilihan */}
                      <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3">
                        <span className="text-2xl">⏰</span>
                        <div>
                          <p className="text-sm text-blue-600 font-bold uppercase tracking-wider">Pilihan Jadwal</p>
                          <p className="text-blue-900 font-medium text-lg">
                            {new Date(selectedSlot.datetime).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                          <p className="text-blue-800">Pukul {selectedSlot.time} WIB</p>
                        </div>
                      </div>

                      {/* Input Nama */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Nama Lengkap</label>
                        <input 
                          name="name" required type="text"
                          placeholder="Masukkan nama Anda"
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                        />
                      </div>

                      {/* Input Email */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Alamat Email</label>
                        <input 
                          name="email" required type="email"
                          placeholder="email@contoh.com"
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                        />
                      </div>

                      {/* Nomor Telepon */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Nomor Telepon</label>
                        <input 
                          name="phone" type="tel"
                          placeholder="0812..."
                          className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                        />
                      </div>

                      {/* Tombol Submit */}
                      <button 
                        type="submit" 
                        disabled={bookingStatus === 'loading'}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                      >
                        {bookingStatus === 'loading' ? (
                          <span>Sedang Memproses...</span>
                        ) : (
                          <span>Konfirmasi</span>
                        )}
                      </button>
                    </form>
                  )}
                </div>

              </div>
            </>
            )
          )}
        </div>
      </div>
    </main>
  );
}