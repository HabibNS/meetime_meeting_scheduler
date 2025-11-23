'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<{ timeZone: string } | null>(null);
  const router = useRouter();

  const fetchData = async () => {
    // 1. Ambil data bookings
    const bookingsRes = await fetch('/api/bookings');
    const bookingsData = await bookingsRes.json();
    
    // 2. Ambil data settings
    const settingsRes = await fetch('/api/settings');
    const settingsData = await settingsRes.json();
    
    setBookings(bookingsData);
    setSettings(settingsData); 
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCancel = async (id: number) => {
    if (!confirm('Yakin ingin membatalkan booking ini?')) return;
    
    await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'CANCELLED' })
    });
    fetchData();
  };

  const handleReschedule = async (id: number) => {
    if (!confirm('Untuk reschedule, jadwal lama akan dibatalkan dan Anda akan diarahkan untuk booking baru. Lanjut?')) return;

    await fetch('/api/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'CANCELLED' })
    });

    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans text-slate-800">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">🛠️ Organizer Dashboard</h1>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-blue-500 border-b border-gray-200">
              <tr>
                {/* DATA INPUT TAMU */}
                <th className="p-4 font-bold text-center rounded-tl-lg border-r border-white/50">Tamu</th>
                <th className="p-4 font-bold text-center border-r border-white/50">Kontak</th>
                <th className="p-4 font-bold text-center border-r border-white/50">Jadwal (WIB)</th>
                <th className="p-4 font-bold text-center border-r border-white/50">Status</th>
                <th className="p-4 font-bold text-center rounded-tr-lg">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center">Memuat data...</td></tr>
              ) : bookings.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center">Belum ada booking.</td></tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} className="border-b border-gray-100 hover:bg-gray-50">
                    {/* Kolom 1: Tamu (Nama) */}
                    <td className="p-4 text-left">
                      <div className="font-medium text-gray-900">{b.inviteeName}</div>
                    </td>
                    
                    {/* Kolom 2: Kontak (Email & HP) */}
                    <td className="p-4 text-left">
                        <div className="text-sm text-gray-700 break-all">{b.inviteeEmail}</div>
                        <div className="text-sm text-gray-500 font-mono">HP: {b.inviteePhone || '—'}</div>
                    </td>
                    
                    {/* Kolom 3: Tanggal */}
                    <td className="p-4 text-center">
                      {new Date(b.startTime).toLocaleString('id-ID', { 
                        dateStyle: 'medium', timeStyle: 'short', 
                        timeZone: settings?.timeZone || 'Asia/Jakarta'
                      })}
                    </td>

                    {/* Kolom 4: Status */}
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold
                        ${b.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}
                      `}>
                        {b.status}
                      </span>
                    </td>

                    {/* Kolom 5: Aksi */}
                    <td className="p-4 text-center space-x-2">
                      {b.status === 'CONFIRMED' && (
                        <>
                          <button 
                            onClick={() => handleReschedule(b.id)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:underline"
                          >
                            Reschedule
                          </button>
                          <span className="text-gray-300">|</span>
                          <button 
                            onClick={() => handleCancel(b.id)}
                            className="text-red-600 hover:text-red-800 text-sm font-medium hover:underline"
                          >
                            Batalkan
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}