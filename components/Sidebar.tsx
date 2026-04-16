
import React from 'react';
import { LayoutDashboard, Package, BarChart3, ClipboardList, LogOut, Store, LayoutGrid, Users } from 'lucide-react';
import { ViewState } from '../types';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  onLogout: () => void;
  username: string;
  role: 'admin' | 'kasir';
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, onLogout, username, role }) => {
  const allMenuItems = [
    { id: 'dashboard', label: 'Dashboard Utama', icon: LayoutGrid, roles: ['admin'] },
    { id: 'pos', label: 'Kasir Utama', icon: LayoutDashboard, roles: ['kasir'] },
    { id: 'inventory', label: 'Stok Barang', icon: Package, roles: ['admin', 'kasir'] },
    { id: 'reports', label: 'Harian Kasir', icon: BarChart3, roles: ['admin', 'kasir'] },
    { id: 'members', label: 'Member / CRM', icon: Users, roles: ['admin', 'kasir'] },
    { id: 'recap', label: 'Rekap Laporan', icon: ClipboardList, roles: ['admin'] },
  ];

  const menuItems = allMenuItems.filter(item => item.roles.includes(role));

  return (
    <aside className="w-20 lg:w-64 bg-white border-r border-slate-200 flex flex-col transition-all duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="p-2 bg-slate-900 rounded-xl text-white shadow-lg shadow-slate-200">
          <Store size={24} />
        </div>
        <span className="font-bold text-xl hidden lg:block text-slate-950">Hepy Mart</span>
      </div>

      <div className="px-6 mb-4 hidden lg:block">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Kasir Aktif</span>
          <span className="font-black text-slate-800 uppercase tracking-tight">{username}</span>
        </div>
      </div>

      <nav className="flex-1 mt-4 px-3 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id as ViewState)}
              className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all ${
                isActive 
                  ? 'bg-slate-900 text-white font-semibold shadow-md' 
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <Icon size={24} />
              <span className="hidden lg:block text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 p-4 rounded-xl text-rose-600 hover:bg-rose-50 transition-all font-bold"
        >
          <LogOut size={24} />
          <span className="text-sm uppercase tracking-wider">Keluar</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
