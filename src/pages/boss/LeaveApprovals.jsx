import { useState, useEffect } from 'react';
import api from '../../lib/api';

export default function LeaveApprovals() {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLeaves = () => {
        setLoading(true);
        api.get('/boss/leaves').then(res => setLeaves(res.data.data || [])).catch(console.error).finally(() => setLoading(false));
    };

    useEffect(() => { fetchLeaves(); }, []);

    const handleApprove = async (id) => {
        try {
            await api.post(`/boss/leaves/${id}/approve`);
            fetchLeaves();
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal menyetujui cuti.');
        }
    };

    const handleReject = async (id) => {
        try {
            await api.post(`/boss/leaves/${id}/reject`);
            fetchLeaves();
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal menolak cuti.');
        }
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

    const statusLabel = (s) => s === 'approved' ? 'Disetujui' : s === 'rejected' ? 'Ditolak' : 'Menunggu';
    const statusClass = (s) => s === 'approved' ? 'bg-emerald-100 text-emerald-700' : s === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700';

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Persetujuan Cuti</h2>
                <p className="text-gray-500 text-sm mt-1">Kelola pengajuan cuti karyawan</p>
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
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                                                {leave.user?.name?.[0] || '?'}
                                            </div>
                                            <span className="text-sm font-semibold text-gray-800">{leave.user?.name || 'Unknown'}</span>
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${statusClass(leave.status)}`}>
                                                {statusLabel(leave.status)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600 ml-11">
                                            {formatDate(leave.start_date)} — {formatDate(leave.end_date)}
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1 ml-11">{leave.reason}</p>
                                    </div>
                                    {leave.status === 'pending' && (
                                        <div className="flex items-center gap-2 ml-11 sm:ml-0">
                                            <button
                                                onClick={() => handleApprove(leave.id)}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-50 text-emerald-700 text-sm font-semibold rounded-xl hover:bg-emerald-100 transition-colors cursor-pointer"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                                </svg>
                                                Setujui
                                            </button>
                                            <button
                                                onClick={() => handleReject(leave.id)}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-700 text-sm font-semibold rounded-xl hover:bg-red-100 transition-colors cursor-pointer"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                                Tolak
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <p className="text-gray-500 text-sm">Belum ada pengajuan cuti</p>
                    </div>
                )}
            </div>
        </div>
    );
}
