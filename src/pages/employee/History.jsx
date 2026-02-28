import { useState, useEffect } from 'react';
import api from '../../lib/api';

export default function History() {
    const [attendances, setAttendances] = useState([]);
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [loading, setLoading] = useState(true);
    const [photoModal, setPhotoModal] = useState({ show: false, src: '', title: '' });

    const fetchHistory = (m) => {
        setLoading(true);
        api.get('/employee/history', { params: { month: m } })
            .then(res => { setAttendances(res.data.attendances); setMonth(res.data.month); })
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchHistory(month); }, []);

    const handleFilter = (e) => {
        e.preventDefault();
        fetchHistory(month);
    };

    const formatDate = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    };
    const formatDay = (dateStr) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', { weekday: 'long' });
    };

    return (
        <>
            <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Riwayat Kehadiran</h2>
                        <p className="text-gray-500 text-sm">Lihat riwayat absensi bulanan Anda</p>
                    </div>
                    <form onSubmit={handleFilter} className="flex items-center gap-2">
                        <input type="month" value={month} onChange={e => setMonth(e.target.value)} className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500" />
                        <button type="submit" className="px-4 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition-colors cursor-pointer">Filter</button>
                    </form>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
                        </div>
                    ) : attendances.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Check In</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Check Out</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Foto</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {attendances.map(a => (
                                        <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="text-sm font-semibold text-gray-800">{formatDate(a.date)}</p>
                                                <p className="text-xs text-gray-500">{formatDay(a.date)}</p>
                                            </td>
                                            <td className="px-6 py-4"><span className="text-sm font-medium text-gray-700">{a.check_in || '-'}</span></td>
                                            <td className="px-6 py-4"><span className="text-sm font-medium text-gray-700">{a.check_out || '-'}</span></td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${a.status === 'hadir' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                                    {a.status === 'hadir' ? 'Hadir' : 'Terlambat'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {a.check_in_photo && (
                                                        <button type="button" onClick={() => setPhotoModal({ show: true, src: a.check_in_photo, title: 'Foto Check In' })} className="px-2.5 py-1.5 bg-primary-50 text-primary-700 text-xs font-medium rounded-lg hover:bg-primary-100 transition-colors cursor-pointer">In</button>
                                                    )}
                                                    {a.check_out_photo && (
                                                        <button type="button" onClick={() => setPhotoModal({ show: true, src: a.check_out_photo, title: 'Foto Check Out' })} className="px-2.5 py-1.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">Out</button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                            </div>
                            <p className="text-gray-500 text-sm">Tidak ada data kehadiran untuk bulan ini</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Photo Modal */}
            {photoModal.show && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setPhotoModal({ show: false, src: '', title: '' })}>
                    <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden animate-scale-in" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-between p-5 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">{photoModal.title}</h3>
                            <button onClick={() => setPhotoModal({ show: false, src: '', title: '' })} className="p-2 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer">
                                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <div className="p-4">
                            <img src={photoModal.src} alt="Selfie" className="w-full rounded-2xl" />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
