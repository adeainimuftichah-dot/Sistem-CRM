
import React from 'react';
import { ShoppingCart, Trash2, Plus, Minus, CreditCard, UserPlus } from 'lucide-react';
import { CartItem, Member } from '../types';
import { formatCurrency } from '../constants';

interface CartPanelProps {
  cart: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onCheckout: () => void;
  members: Member[];
  selectedMemberId: string | null;
  onSelectMember: (id: string | null) => void;
}

const CartPanel: React.FC<CartPanelProps> = ({ 
  cart, 
  onUpdateQuantity, 
  onRemove, 
  onClear,
  onCheckout,
  members,
  selectedMemberId,
  onSelectMember
}) => {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const selectedMember = members.find(m => m.id === selectedMemberId);

  return (
    <div className="w-96 bg-white border-l border-slate-200 flex flex-col h-full shadow-2xl z-10">
      {/* Member Selection Section */}
      <div className="p-4 bg-slate-50 border-b border-slate-100">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer / Member</span>
          {selectedMemberId && (
            <button 
              onClick={() => onSelectMember(null)}
              className="text-[10px] font-bold text-rose-500 hover:underline"
            >
              Hapus Member
            </button>
          )}
        </div>
        <div className="relative">
          <select 
            className="w-full pl-4 pr-10 py-3 bg-white border-2 border-slate-200 rounded-xl focus:border-slate-900 outline-none font-bold text-sm appearance-none shadow-sm"
            value={selectedMemberId || ''}
            onChange={(e) => onSelectMember(e.target.value || null)}
          >
            <option value="">-- Pilih Member (Opsional) --</option>
            {members.map(m => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.points} pts)
              </option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            <UserPlus size={16} />
          </div>
        </div>
        {selectedMember && (
          <div className="mt-2 flex items-center gap-2 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <span className="text-[10px] font-black text-emerald-700 uppercase">{selectedMember.points} Poin Terakumulasi</span>
          </div>
        )}
      </div>

      {/* Cart Header */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="relative">
            <ShoppingCart className="text-slate-900" size={24} />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-slate-900 text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full border-2 border-white ring-2 ring-slate-100">
                {totalItems}
              </span>
            )}
          </div>
          <h2 className="font-bold text-xl text-slate-950 tracking-tight">Struk Belanja</h2>
        </div>
        <button 
          onClick={onClear}
          className="text-slate-400 hover:text-rose-500 transition-colors p-2 rounded-lg hover:bg-rose-50"
          title="Kosongkan Keranjang"
        >
          <Trash2 size={20} />
        </button>
      </div>

      {/* Cart List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4 opacity-50">
            <div className="p-6 bg-slate-100 rounded-full">
              <ShoppingCart size={48} />
            </div>
            <p className="font-medium text-center text-slate-400">Keranjang masih kosong<br/>pilih produk di sebelah kiri</p>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 group">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-slate-700 text-sm leading-tight pr-4">
                  {item.name}
                </h4>
                <button 
                  onClick={() => onRemove(item.id)}
                  className="text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="text-slate-900 font-bold">
                  {formatCurrency(item.price * item.quantity)}
                </div>
                <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 border border-slate-200">
                  <button 
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white text-slate-900 transition-all hover:shadow-sm"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center font-bold text-sm text-slate-900">{item.quantity}</span>
                  <button 
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white text-slate-900 transition-all hover:shadow-sm"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Total Section */}
      <div className="p-6 bg-white border-t border-slate-100 space-y-4 shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
        <div className="space-y-2">
          <div className="flex justify-between text-slate-500 text-sm font-medium">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-500 text-sm font-medium">
            <span>PPN (0%)</span>
            <span>Rp0</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-dashed border-slate-200 mt-2">
            <span className="font-semibold text-slate-800">Total</span>
            <span className="text-3xl font-extrabold text-slate-900">{formatCurrency(subtotal)}</span>
          </div>
        </div>

        <button 
          disabled={cart.length === 0}
          onClick={onCheckout}
          className="w-full bg-slate-900 text-white py-5 rounded-2xl font-bold text-lg shadow-lg shadow-slate-200 hover:bg-black hover:scale-[1.02] transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed uppercase tracking-wider"
        >
          <CreditCard size={24} />
          BAYAR SEKARANG
        </button>
      </div>
    </div>
  );
};

export default CartPanel;
