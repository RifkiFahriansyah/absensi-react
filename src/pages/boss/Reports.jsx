import { useState, useEffect } from 'react';
import api from '../../lib/api';

export default function Reports() {
    const [data, setData] = useState(null);
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [employeeId, setEmployeeId] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchData = (m, empId) => {
        setLoading(true);
        const params = { month: m };
        if (empId) params.employee_id = empId;
        api.get('/boss/reports', { params })
            .then(res => setData(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchData(month, employeeId); }, []);

    const handleFilter = (e) => {
        e.preventDefault();
        fetchData(month, employeeId);
    };

    const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    const formatDay = (d) => new Date(d).toLocaleDateString('id-ID', { weekday: 'short' });

    const downloadCsv = () => {
        if (!data || !data.attendances || data.attendances.length === 0) return;

        // CSV Header
        const headers = ['Tanggal', 'Hari', 'Karyawan', 'Check In', 'Check Out', 'Status'];

        // CSV Rows
        const rows = data.attendances.map(a => {
            const dateStr = formatDate(a.date);
            const dayStr = formatDay(a.date);
            const empName = a.user?.name || '-';
            const checkIn = a.check_in || '-';
            const checkOut = a.check_out || '-';
            const status = a.status === 'hadir' ? 'Hadir' : (a.status === 'telat' ? 'Terlambat' : (a.status === 'cuti' ? 'Cuti' : '-'));

            return `"${dateStr}";"${dayStr}";"${empName}";"${checkIn}";"${checkOut}";"${status}"`;
        });

        // Add UTF-8 BOM for Excel and use semicolon separator
        const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(';'), ...rows].join("\n");
        const encodedUri = encodeURI(csvContent);

        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Laporan_Absensi_${month}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Laporan Kehadiran</h2>
                <p className="text-gray-500 text-sm mt-1">Rekap absensi bulanan karyawan</p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <form onSubmit={handleFilter} className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">Bulan</label>
                        <input type="month" value={month} onChange={e => setMonth(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500" />
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">Karyawan</label>
                        <select value={employeeId} onChange={e => setEmployeeId(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500">
                            <option value="">Semua Karyawan</option>
                            {data?.employees?.map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-end gap-2">
                        <button type="submit" className="w-full sm:w-auto px-6 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 transition-colors cursor-pointer">
                            Filter
                        </button>
                        <button type="button" onClick={downloadCsv} className="w-full sm:w-auto px-6 py-2.5 bg-gray-800 text-white text-sm font-semibold rounded-xl hover:bg-gray-900 transition-colors cursor-pointer flex items-center justify-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            Export CSV
                        </button>
                    </div>
                </form>
            </div>

            {/* Summary Stats */}
            {data && (
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-emerald-50 rounded-2xl p-5 border border-emerald-100">
                        <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider">Total Hadir</p>
                        <p className="text-3xl font-bold text-emerald-700 mt-1">{data.totalPresent}</p>
                    </div>
                    <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100">
                        <p className="text-xs text-amber-600 font-semibold uppercase tracking-wider">Total Terlambat</p>
                        <p className="text-3xl font-bold text-amber-700 mt-1">{data.totalLate}</p>
                    </div>
                    <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
                        <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider">Total Cuti</p>
                        <p className="text-3xl font-bold text-blue-700 mt-1">{data.totalCuti || 0}</p>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
                    </div>
                ) : data?.attendances?.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-100">
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Tanggal</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Karyawan</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Check In</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Check Out</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {data.attendances.map((a, index) => (
                                    <tr key={`${a.id || 'att'}-${index}`} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-semibold text-gray-800">{formatDate(a.date)}</p>
                                            <p className="text-xs text-gray-500">{formatDay(a.date)}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-700 font-medium">{a.user?.name || '-'}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {a.status === 'cuti' && a.leave_start && a.leave_end ? (
                                                <div>
                                                    <span className="text-sm font-medium text-gray-700">-</span>
                                                    <p className="text-xs text-gray-400 mt-1 whitespace-nowrap">
                                                        {new Date(a.leave_start).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}<br />({new Date(a.leave_end).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })})
                                                    </p>
                                                </div>
                                            ) : <span className="text-sm text-gray-700">{a.check_in || '-'}</span>}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-700">{a.status === 'cuti' ? '-' : (a.check_out || '-')}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${a.status === 'hadir' ? 'bg-emerald-100 text-emerald-700' : (a.status === 'telat' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700')}`}>
                                                {a.status === 'hadir' ? 'Hadir' : (a.status === 'telat' ? 'Terlambat' : 'Sedang Cuti')}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <p className="text-gray-500 text-sm">Tidak ada data untuk periode ini</p>
                    </div>
                )}
            </div>
        </div>
    );
}
