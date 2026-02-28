import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../lib/api';

export default function CreateLeave() {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setErrors({});
        try {
            await api.post('/employee/leaves', { start_date: startDate, end_date: endDate, reason });
            navigate('/employee/leaves');
        } catch (err) {
            if (err.response?.data?.errors) setErrors(err.response.data.errors);
            else setErrors({ general: [err.response?.data?.message || 'Gagal mengirim pengajuan.'] });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800">Ajukan Cuti</h2>
                <p className="text-gray-500 text-sm mt-1">Isi form di bawah untuk mengajukan cuti</p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
                {errors.general && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl mb-5 text-sm">{errors.general[0]}</div>}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label htmlFor="start_date" className="block text-sm font-semibold text-gray-700 mb-2">Tanggal Mulai</label>
                        <input type="date" id="start_date" value={startDate} onChange={e => setStartDate(e.target.value)} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" />
                        {errors.start_date && <p className="text-red-500 text-xs mt-1">{errors.start_date[0]}</p>}
                    </div>
                    <div>
                        <label htmlFor="end_date" className="block text-sm font-semibold text-gray-700 mb-2">Tanggal Selesai</label>
                        <input type="date" id="end_date" value={endDate} onChange={e => setEndDate(e.target.value)} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" />
                        {errors.end_date && <p className="text-red-500 text-xs mt-1">{errors.end_date[0]}</p>}
                    </div>
                    <div>
                        <label htmlFor="reason" className="block text-sm font-semibold text-gray-700 mb-2">Alasan</label>
                        <textarea id="reason" value={reason} onChange={e => setReason(e.target.value)} rows="4" required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none" placeholder="Jelaskan alasan cuti Anda..." />
                        {errors.reason && <p className="text-red-500 text-xs mt-1">{errors.reason[0]}</p>}
                    </div>
                    <div className="flex gap-3 pt-2">
                        <Link to="/employee/leaves" className="flex-1 py-3 text-center bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition-colors">Batal</Link>
                        <button type="submit" disabled={submitting} className="flex-1 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-primary-500/25 hover:shadow-xl transition-all disabled:opacity-50 cursor-pointer">{submitting ? 'Mengirim...' : 'Kirim Pengajuan'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
