import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';

export default function Leaves() {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/employee/leaves').then(res => setLeaves(res.data.data || [])).catch(console.error).finally(() => setLoading(false));
    }, []);

    const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

    const statusLabel = (s) => s === 'approved' ? 'Disetujui' : s === 'rejected' ? 'Ditolak' : 'Menunggu';
    const statusClass = (s) => s === 'approved' ? 'bg-emerald-100 text-emerald-700' : s === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700';

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Pengajuan Cuti</h2>
                    <p className="text-gray-500 text-sm">Riwayat pengajuan cuti Anda</p>
                </div>
                <Link to="/employee/leaves/create" className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 shadow-lg shadow-primary-500/20 transition-all">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                    Ajukan Cuti
                </Link>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
                    </div>
                ) : leaves.length > 0 ? (
                    <div className="divide-y divide-gray-50">
                        {leaves.map(leave => (
                            <div key={leave.id} className="p-5 hover:bg-gray-50/50 transition-colors">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusClass(leave.status)}`}>
                                                {statusLabel(leave.status)}
                                            </span>
                                        </div>
                                        <p className="text-sm font-semibold text-gray-800">{formatDate(leave.start_date)} — {formatDate(leave.end_date)}</p>
                                        <p className="text-sm text-gray-500 mt-1">{leave.reason}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </div>
                        <p className="text-gray-500 text-sm">Belum ada pengajuan cuti</p>
                    </div>
                )}
            </div>
        </div>
    );
}
