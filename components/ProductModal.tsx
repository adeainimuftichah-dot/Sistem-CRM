
import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, Package, Tag, Barcode, Layers, ArrowDownCircle } from 'lucide-react';
import { Product } from '../types';
import { CATEGORIES } from '../constants';

interface ProductModalProps {
  product: Product | null;
  initialBarcode?: string;
  onClose: () => void;
  onSave: (product: Product) => void;
  onDelete?: (id: string) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({ product, initialBarcode = '', onClose, onSave, onDelete }) => {
  const [formData, setFormData] = useState<Omit<Product, 'id'>>({
    name: '',
    buyPrice: 0,
    price: 0,
    category: 'Sembako',
    barcode: initialBarcode,
    stock: 0,
    image: ''
  });

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        buyPrice: product.buyPrice || 0,
        price: product.price,
        category: product.category,
        barcode: product.barcode,
        stock: product.stock,
        image: product.image
      });
    } else if (initialBarcode) {
      setFormData(prev => ({ ...prev, barcode: initialBarcode }));
    }
  }, [product, initialBarcode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: product?.id || Math.random().toString(36).substr(2, 9)
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border border-slate-200">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-900 text-white">
          <div>
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-3 uppercase">
              {product ? 'Edit Barang' : 'Tambah Barang Baru'}
            </h2>
            <p className="opacity-70 text-xs font-bold uppercase tracking-widest mt-1">Lengkapi informasi detail produk</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white/10 rounded-2xl transition-all">
            <X size={28} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Package size={14} /> Nama Produk
              </label>
              <input
                required
                className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 outline-none transition-all font-bold"
                placeholder="Contoh: Indomie Goreng Spesial"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Layers size={14} /> Kategori
              </label>
              <select
                className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 outline-none transition-all font-bold appearance-none"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {CATEGORIES.filter(c => c !== 'Semua').map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Barcode size={14} /> Barcode / SKU
              </label>
              <input
                className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 outline-none transition-all font-bold"
                placeholder="Scan atau ketik kode"
                value={formData.barcode}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-2">
                <ArrowDownCircle size={14} /> Harga Beli / Asli (Rp)
              </label>
              <input
                type="number"
                required
                min="0"
                className="w-full px-5 py-4 bg-rose-50 border-2 border-rose-100 rounded-2xl focus:border-slate-900 outline-none transition-all font-bold text-rose-600"
                placeholder="0"
                value={formData.buyPrice || ''}
                onChange={(e) => setFormData({ ...formData, buyPrice: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                <Tag size={14} /> Harga Jual Ke Orang (Rp)
              </label>
              <input
                type="number"
                required
                min="0"
                className="w-full px-5 py-4 bg-emerald-50 border-2 border-emerald-100 rounded-2xl focus:border-slate-900 outline-none transition-all font-bold text-emerald-600"
                placeholder="0"
                value={formData.price || ''}
                onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Package size={14} /> Stok Tersedia
              </label>
              <input
                type="number"
                required
                min="0"
                className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 outline-none transition-all font-bold"
                placeholder="0"
                value={formData.stock || ''}
                onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>

          <div className="pt-8 flex gap-4">
            {product && onDelete && (
              <button
                type="button"
                onClick={() => onDelete(product.id)}
                className="flex items-center justify-center gap-2 px-6 py-4 bg-rose-50 text-rose-600 rounded-2xl font-bold hover:bg-rose-100 transition-all"
              >
                <Trash2 size={20} />
                Hapus
              </button>
            )}
            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-slate-100"
            >
              <Save size={20} />
              Simpan Barang
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductModal;
