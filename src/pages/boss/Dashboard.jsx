import { useState, useEffect, useRef } from 'react';
import api from '../../lib/api';

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [loading, setLoading] = useState(true);
    const canvasRef = useRef(null);
    const chartRef = useRef(null);

    const fetchData = (m) => {
        setLoading(true);
        api.get('/boss/dashboard', { params: { chart_month: m } })
            .then(res => { setData(res.data); setMonth(res.data.month); })
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchData(month); }, []);

    useEffect(() => {
        if (!data?.chartData || !canvasRef.current) return;
        // Dynamically import Chart.js
        import('https://cdn.jsdelivr.net/npm/chart.js@4.4.0/+esm').then(({ Chart, registerables }) => {
            Chart.register(...registerables);
            if (chartRef.current) chartRef.current.destroy();
            const ctx = canvasRef.current.getContext('2d');
            chartRef.current = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: data.chartData.map(d => d.date),
                    datasets: [
                        { label: 'Hadir', data: data.chartData.map(d => d.present), backgroundColor: 'rgba(34, 197, 94, 0.8)', borderRadius: 4, borderSkipped: false },
                        { label: 'Terlambat', data: data.chartData.map(d => d.late), backgroundColor: 'rgba(245, 158, 11, 0.8)', borderRadius: 4, borderSkipped: false },
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'top', labels: { usePointStyle: true, pointStyle: 'circle', padding: 20, font: { family: 'Inter', size: 12 } } } },
                    scales: {
                        x: { grid: { display: false }, ticks: { font: { family: 'Inter', size: 11 } } },
                        y: { beginAtZero: true, ticks: { stepSize: 1, font: { family: 'Inter', size: 11 } }, grid: { color: 'rgba(0,0,0,0.04)' } }
                    }
                }
            });
        });
        return () => { if (chartRef.current) chartRef.current.destroy(); };
    }, [data]);

    if (loading) return (
        <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="space-y-8 animate-fade-in">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
                <p className="text-gray-500 text-sm mt-1">Ringkasan kehadiran hari ini</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
                {[
                    { label: 'Total Karyawan', value: data?.totalEmployees, color: 'blue', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
                    { label: 'Hadir Hari Ini', value: data?.presentToday, color: 'emerald', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
                    { label: 'Terlambat', value: data?.lateToday, color: 'amber', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z' },
                    { label: 'Tidak Hadir', value: data?.absentToday, color: 'red', icon: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z' },
                ].map((card, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-3 mb-3">
                            <div className={`w-10 h-10 bg-${card.color}-100 rounded-xl flex items-center justify-center`}>
                                <svg className={`w-5 h-5 text-${card.color}-600`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={card.icon} />
                                </svg>
                            </div>
                        </div>
                        <p className={`text-2xl font-bold ${i === 0 ? 'text-gray-800' : `text-${card.color}-600`}`}>{card.value}</p>
                        <p className="text-xs text-gray-500 font-medium mt-1">{card.label}</p>
                    </div>
                ))}
            </div>

            {/* Chart */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <h3 className="text-lg font-bold text-gray-800">Grafik Kehadiran Bulanan</h3>
                    <form onSubmit={(e) => { e.preventDefault(); fetchData(month); }} className="flex items-center gap-2">
                        <input type="month" value={month} onChange={e => setMonth(e.target.value)} className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500" />
                        <button type="submit" className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition-colors cursor-pointer">Tampilkan</button>
                    </form>
                </div>
                <div className="relative h-64">
                    <canvas ref={canvasRef}></canvas>
                </div>
            </div>
        </div>
    );
}
