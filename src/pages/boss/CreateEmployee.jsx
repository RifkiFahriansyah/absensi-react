import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../lib/api';

export default function CreateEmployee() {
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', password_confirmation: '' });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true); setErrors({});
        try {
            await api.post('/boss/employees', form);
            navigate('/boss/employees');
        } catch (err) {
            if (err.response?.data?.errors) setErrors(err.response.data.errors);
        } finally { setSubmitting(false); }
    };

    return (
        <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
            <div><h2 className="text-2xl font-bold text-gray-800">Tambah Karyawan</h2><p className="text-gray-500 text-sm mt-1">Tambahkan karyawan baru ke sistem</p></div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
                <form onSubmit={handleSubmit} className="space-y-5">
                    {['name', 'email', 'phone', 'password', 'password_confirmation'].map(field => (
                        <div key={field}>
                            <label htmlFor={field} className="block text-sm font-semibold text-gray-700 mb-2">
                                {field === 'name' ? 'Nama Lengkap' : field === 'email' ? 'Email' : field === 'phone' ? 'Nomor Telepon' : field === 'password' ? 'Password' : 'Konfirmasi Password'}
                            </label>
                            <input
                                type={field.includes('password') ? 'password' : field === 'email' ? 'email' : 'text'}
                                id={field} name={field} value={form[field]} onChange={handleChange}
                                required={field !== 'phone'}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                placeholder={field === 'name' ? 'Nama karyawan' : field === 'email' ? 'email@coffeeshop.com' : field === 'phone' ? '081234567890' : field === 'password' ? 'Minimal 6 karakter' : 'Ulangi password'}
                            />
                            {errors[field] && <p className="text-red-500 text-xs mt-1">{errors[field][0]}</p>}
                        </div>
                    ))}
                    <div className="flex gap-3 pt-2">
                        <Link to="/boss/employees" className="flex-1 py-3 text-center bg-gray-100 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-200 transition-colors">Batal</Link>
                        <button type="submit" disabled={submitting} className="flex-1 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-primary-500/25 hover:shadow-xl transition-all disabled:opacity-50 cursor-pointer">{submitting ? 'Menyimpan...' : 'Simpan'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
