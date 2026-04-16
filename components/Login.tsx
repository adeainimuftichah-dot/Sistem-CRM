
import React, { useState } from 'react';
import { Lock, User, Store, ArrowRight, AlertCircle } from 'lucide-react';

interface LoginProps {
  onLogin: (username: string, role: 'admin' | 'kasir') => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simplified authentication
    if (username === 'admin' && password === '123') {
      onLogin(username, 'admin');
    } else if (username === 'kasir' && password === 'kasir123') {
      onLogin(username, 'kasir');
    } else {
      setError('Username/Password salah (admin/123, kasir/kasir123)');
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50 overflow-hidden">
      {/* Left Side: Illustration & Branding */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 flex-col justify-between p-16 relative">
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-3 bg-white rounded-2xl text-slate-900 shadow-xl">
            <Store size={32} />
          </div>
          <span className="text-3xl font-black text-white tracking-tight">Hepy Mart</span>
        </div>

        <div className="relative z-10">
          <h1 className="text-6xl font-black text-white leading-tight mb-6 uppercase tracking-tighter">
            Kelola Toko <br />
            <span className="text-emerald-400">Lebih Cepat.</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-md font-medium">
            Sistem POS khusus toko kelontong yang dirancang untuk kecepatan transaksi dan akurasi laporan keuangan harian.
          </p>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-[120px] -ml-48 -mb-48"></div>
      </div>

      {/* Right Side: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="mb-10">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Masuk Sistem</h2>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-2">Silakan login untuk mengakses kasir</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 animate-in fade-in slide-in-from-top-2">
                <AlertCircle size={20} />
                <p className="text-xs font-black uppercase tracking-widest">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Username</label>
              <div className="relative">
                <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                <input
                  required
                  type="text"
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 focus:bg-white outline-none transition-all font-bold text-slate-900"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
                <input
                  required
                  type="password"
                  className="w-full pl-14 pr-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 focus:bg-white outline-none transition-all font-bold text-slate-900"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest shadow-2xl shadow-slate-200 hover:bg-black transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              Masuk Sekarang
              <ArrowRight size={20} />
            </button>
          </form>

          <div className="mt-12 text-center">
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
              Hepy Mart POS v2.5.0 <br />
              &copy; 2024 Toko Kelontong Modern
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
