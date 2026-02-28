import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../lib/api';

export default function CheckIn() {
    const [photoData, setPhotoData] = useState('');
    const [photoTaken, setPhotoTaken] = useState(false);
    const [gpsReady, setGpsReady] = useState(false);
    const [latitude, setLatitude] = useState(null);
    const [longitude, setLongitude] = useState(null);
    const [gpsStatus, setGpsStatus] = useState('Mendapatkan lokasi...');
    const [gpsCoords, setGpsCoords] = useState('Mohon izinkan akses lokasi');
    const [gpsError, setGpsError] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        initCamera();
        getLocation();
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(t => t.stop());
            }
        };
    }, []);

    const initCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
                audio: false
            });
            streamRef.current = stream;
            if (videoRef.current) videoRef.current.srcObject = stream;
        } catch (err) {
            setError('Gagal mengakses kamera. Pastikan izin kamera diberikan.');
        }
    };

    const getLocation = () => {
        if (!navigator.geolocation) {
            setGpsStatus('GPS tidak didukung');
            setGpsError(true);
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLatitude(pos.coords.latitude);
                setLongitude(pos.coords.longitude);
                setGpsStatus('Lokasi ditemukan');
                setGpsCoords(`${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`);
                setGpsReady(true);
            },
            () => {
                setGpsStatus('Gagal mendapatkan lokasi');
                setGpsCoords('Pastikan GPS aktif dan izin diberikan');
                setGpsError(true);
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    };

    const capturePhoto = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setPhotoData(dataUrl);
        setPhotoTaken(true);
    };

    const retakePhoto = () => {
        setPhotoData('');
        setPhotoTaken(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!photoTaken || !gpsReady) return;
        setSubmitting(true);
        setError('');
        try {
            await api.post('/employee/check-in', { latitude, longitude, photo: photoData });
            navigate('/employee/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal melakukan check-in.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800">Check In</h2>
                <p className="text-gray-500 text-sm mt-1">Ambil foto selfie dan pastikan Anda di area kantor</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm animate-scale-in">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Camera */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="relative">
                        <video ref={videoRef} className={`w-full aspect-[4/3] object-cover bg-gray-900 ${photoTaken ? 'hidden' : ''}`} autoPlay playsInline />
                        <canvas ref={canvasRef} className="hidden" />
                        {photoTaken && <img src={photoData} className="w-full aspect-[4/3] object-cover" alt="Selfie" />}
                        {!photoTaken && (
                            <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                                <button type="button" onClick={capturePhoto} className="w-16 h-16 bg-white rounded-full shadow-xl flex items-center justify-center hover:scale-105 transition-transform border-4 border-primary-500 cursor-pointer">
                                    <div className="w-12 h-12 bg-primary-500 rounded-full" />
                                </button>
                            </div>
                        )}
                        {photoTaken && (
                            <div className="absolute top-4 right-4">
                                <button type="button" onClick={retakePhoto} className="px-4 py-2 bg-white/90 backdrop-blur-sm rounded-xl text-sm font-medium text-gray-700 shadow-lg hover:bg-white transition-all cursor-pointer">
                                    Ulangi Foto
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* GPS */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 ${gpsReady ? 'bg-primary-100' : gpsError ? 'bg-red-100' : 'bg-gray-100'} rounded-xl flex items-center justify-center`}>
                            {gpsReady ? (
                                <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            ) : gpsError ? (
                                <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            ) : (
                                <svg className="w-5 h-5 text-gray-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            )}
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-gray-800">{gpsStatus}</p>
                            <p className="text-xs text-gray-500">{gpsCoords}</p>
                        </div>
                    </div>
                </div>

                <button type="submit" disabled={!photoTaken || !gpsReady || submitting} className="w-full py-4 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-sm font-bold rounded-2xl shadow-lg shadow-primary-500/25 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:-translate-y-0.5 disabled:hover:translate-y-0 cursor-pointer">
                    {submitting ? 'Memproses...' : 'Check In Sekarang'}
                </button>

                <Link to="/employee/dashboard" className="block text-center text-sm text-gray-500 hover:text-gray-700 transition-colors">
                    ← Kembali ke Dashboard
                </Link>
            </form>
        </div>
    );
}
