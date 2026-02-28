import { useState, useEffect } from 'react';
import api from '../../lib/api';

export default function Monitor() {
    const [employees, setEmployees] = useState([]);
    const [date, setDate] = useState('');
    const [loading, setLoading] = useState(true);
    const [photoModal, setPhotoModal] = useState({ show: false, src: '', title: '' });

    const fetchData = () => {
        setLoading(true);
        api.get('/boss/monitor').then(res => {
            setEmployees(res.data.employees);
            setDate(res.data.date);
        }).catch(console.error).finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Monitoring Real-time</h2>
                        <p className="text-gray-500 text-sm mt-1">Status kehadiran karyawan hari ini ({date})</p>
                    </div>
                    <button onClick={fetchData} className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer" title="Refresh">
                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                    </button>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="flex items-center justify-center py-16"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Karyawan</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Check In</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Check Out</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Foto</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {employees.map(emp => (
                                        <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center text-white text-sm font-bold">{emp.name[0]}</div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-gray-800">{emp.name}</p>
                                                        <p className="text-xs text-gray-500">{emp.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4"><span className="text-sm font-medium text-gray-700">{emp.check_in || '-'}</span></td>
                                            <td className="px-6 py-4"><span className="text-sm font-medium text-gray-700">{emp.check_out || '-'}</span></td>
                                            <td className="px-6 py-4">
                                                {emp.status === 'hadir' && <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">Hadir</span>}
                                                {emp.status === 'telat' && <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">Terlambat</span>}
                                                {emp.status === 'absent' && <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">Belum Hadir</span>}
                                                {emp.status === 'cuti' && <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">Sedang Cuti</span>}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {emp.check_in_photo && (
                                                        <button type="button" onClick={() => setPhotoModal({ show: true, src: emp.check_in_photo, title: 'Foto Check In' })} className="px-2.5 py-1.5 bg-primary-50 text-primary-700 text-xs font-medium rounded-lg hover:bg-primary-100 transition-colors cursor-pointer">In</button>
                                                    )}
                                                    {emp.check_out_photo && (
                                                        <button type="button" onClick={() => setPhotoModal({ show: true, src: emp.check_out_photo, title: 'Foto Check Out' })} className="px-2.5 py-1.5 bg-blue-50 text-blue-700 text-xs font-medium rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">Out</button>
                                                    )}
                                                    {!emp.check_in_photo && !emp.check_out_photo && (
                                                        <span className="text-xs text-gray-400">-</span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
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
