import { useState, useEffect } from 'react';
import api from '../../lib/api';

export default function Settings() {
    const [form, setForm] = useState({
        office_lat: '',
        office_long: '',
        radius_meter: '',
        work_start: '',
        late_tolerance_minutes: '',
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [errors, setErrors] = useState({});

    useEffect(() => {
        api.get('/boss/settings').then(res => {
            setForm({
                office_lat: res.data.office_lat || '',
                office_long: res.data.office_long || '',
                radius_meter: res.data.radius_meter || '',
                work_start: res.data.work_start || '',
                late_tolerance_minutes: res.data.late_tolerance_minutes || '',
            });
        }).catch(console.error).finally(() => setLoading(false));
    }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setSuccess('');
        setErrors({});
        try {
            await api.put('/boss/settings', form);
            setSuccess('Pengaturan berhasil disimpan.');
            setTimeout(() => setSuccess(''), 4000);
        } catch (err) {
            if (err.response?.data?.errors) setErrors(err.response.data.errors);
        } finally {
            setSaving(false);
        }
    };

    const getMyLocation = () => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setForm(f => ({
                    ...f,
                    office_lat: pos.coords.latitude.toFixed(8),
                    office_long: pos.coords.longitude.toFixed(8),
                }));
            },
            () => alert('Gagal mendapatkan lokasi. Pastikan GPS aktif.'),
            { enableHighAccuracy: true }
        );
    };

    if (loading) return <div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;

    return (
        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Pengaturan</h2>
                <p className="text-gray-500 text-sm mt-1">Konfigurasi lokasi kantor dan jadwal kerja</p>
            </div>

            {success && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-2xl text-sm animate-scale-in flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {success}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Location Settings */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-base font-bold text-gray-800 flex items-center gap-2">
                            <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Lokasi Kantor
                        </h3>
                        <button type="button" onClick={getMyLocation} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors cursor-pointer">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            Gunakan Lokasi Saya
                        </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="office_lat" className="block text-sm font-semibold text-gray-700 mb-2">Latitude</label>
                            <input type="text" id="office_lat" name="office_lat" value={form.office_lat} onChange={handleChange} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" placeholder="-6.200000" />
                            {errors.office_lat && <p className="text-red-500 text-xs mt-1">{errors.office_lat[0]}</p>}
                        </div>
                        <div>
                            <label htmlFor="office_long" className="block text-sm font-semibold text-gray-700 mb-2">Longitude</label>
                            <input type="text" id="office_long" name="office_long" value={form.office_long} onChange={handleChange} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" placeholder="106.816666" />
                            {errors.office_long && <p className="text-red-500 text-xs mt-1">{errors.office_long[0]}</p>}
                        </div>
                    </div>
                    <div className="mt-4">
                        <label htmlFor="radius_meter" className="block text-sm font-semibold text-gray-700 mb-2">Radius (meter)</label>
                        <input type="number" id="radius_meter" name="radius_meter" value={form.radius_meter} onChange={handleChange} required min="10" max="100000" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" placeholder="100" />
                        <p className="text-xs text-gray-500 mt-1">Jarak maksimal dari lokasi kantor untuk absensi (10-1000 meter)</p>
                        {errors.radius_meter && <p className="text-red-500 text-xs mt-1">{errors.radius_meter[0]}</p>}
                    </div>
                </div>

                {/* Schedule Settings */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h3 className="text-base font-bold text-gray-800 flex items-center gap-2 mb-5">
                        <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Jadwal Kerja
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="work_start" className="block text-sm font-semibold text-gray-700 mb-2">Jam Masuk</label>
                            <input type="time" id="work_start" name="work_start" value={form.work_start} onChange={handleChange} required className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" />
                            {errors.work_start && <p className="text-red-500 text-xs mt-1">{errors.work_start[0]}</p>}
                        </div>
                        <div>
                            <label htmlFor="late_tolerance_minutes" className="block text-sm font-semibold text-gray-700 mb-2">Toleransi Keterlambatan (menit)</label>
                            <input type="number" id="late_tolerance_minutes" name="late_tolerance_minutes" value={form.late_tolerance_minutes} onChange={handleChange} required min="0" max="120" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all" placeholder="15" />
                            <p className="text-xs text-gray-500 mt-1">Menit setelah jam masuk sebelum dianggap terlambat</p>
                            {errors.late_tolerance_minutes && <p className="text-red-500 text-xs mt-1">{errors.late_tolerance_minutes[0]}</p>}
                        </div>
                    </div>
                </div>

                <button type="submit" disabled={saving} className="w-full py-4 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-sm font-bold rounded-2xl shadow-lg shadow-primary-500/25 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 cursor-pointer">
                    {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
            </form>
        </div>
    );
}
