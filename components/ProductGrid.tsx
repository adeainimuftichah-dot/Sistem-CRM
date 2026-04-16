
import React, { useState, useEffect } from 'react';
import { Search, ScanBarcode, Filter } from 'lucide-react';
import { Product } from '../types';
import { CATEGORIES, formatCurrency } from '../constants';
import ScannerModal from './ScannerModal';

interface ProductGridProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  onQuickAdd: (barcode: string) => void;
}

const ProductGrid: React.FC<ProductGridProps> = ({ products, onAddToCart, onQuickAdd }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  // Fungsi untuk bunyi Beep instan (duplikasi untuk input keyboard)
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {}
  };

  useEffect(() => {
    const cleanSearch = searchTerm.trim();
    // Jika input terlihat seperti barcode (hanya angka dan panjangnya 8-13 digit)
    if (/^\d{8,13}$/.test(cleanSearch)) {
      const matchedProduct = products.find(p => p.barcode === cleanSearch);
      if (matchedProduct) {
        playBeep();
        onAddToCart(matchedProduct);
        setSearchTerm(''); 
        
        const originalTitle = document.title;
        document.title = "DITAMBAHKAN!";
        setTimeout(() => document.title = originalTitle, 1000);
      }
    }
  }, [searchTerm, products, onAddToCart]);

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         p.barcode.includes(searchTerm);
    const matchesCategory = selectedCategory === 'Semua' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleScanAttempt = (barcode: string): boolean => {
    const cleanBarcode = barcode.trim();
    const matchedProduct = products.find(p => p.barcode === cleanBarcode);
    
    if (matchedProduct) {
      onAddToCart(matchedProduct);
      // ScannerModal sekarang menangani feedback suksesnya sendiri
      return true;
    }
    return false;
  };

  const handleQuickAddRequest = (barcode: string) => {
    setIsScannerOpen(false);
    onQuickAdd(barcode);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      <div className="p-6 bg-white border-b border-slate-200">
        <div className="relative max-w-4xl mx-auto flex gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={24} />
            <input
              type="text"
              placeholder="Ketik nama atau TEMBAK BARCODE di sini..."
              className="w-full pl-12 pr-4 py-4 bg-slate-100 border-none rounded-2xl text-lg focus:ring-4 focus:ring-emerald-500/20 focus:bg-white transition-all outline-none shadow-inner font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>
          <button 
            onClick={() => setIsScannerOpen(true)}
            className="px-6 py-4 bg-slate-900 text-white rounded-2xl hover:bg-black transition-all flex items-center gap-2 group shadow-lg shadow-slate-200 active:scale-95"
          >
            <ScanBarcode size={24} />
            <span className="font-black uppercase tracking-widest text-xs">Scan Kamera</span>
          </button>
        </div>
      </div>

      <div className="px-6 py-4 flex gap-3 overflow-x-auto no-scrollbar bg-white shadow-sm border-b border-slate-100">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-6 py-2 rounded-full whitespace-nowrap font-black uppercase tracking-widest text-[10px] transition-all ${
              selectedCategory === cat
                ? 'bg-slate-900 text-white shadow-md ring-2 ring-slate-200'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {filteredProducts.map((product) => (
            <button
              key={product.id}
              onClick={() => onAddToCart(product)}
              className="group flex flex-col bg-white rounded-3xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all border border-slate-100 text-left active:scale-95 h-full min-h-[160px] justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                    {product.category}
                  </span>
                  <div className="bg-slate-50 px-2 py-1 rounded-lg text-[9px] font-black text-slate-500 border border-slate-100">
                    STOK: {product.stock}
                  </div>
                </div>
                <h3 className="font-black text-slate-800 line-clamp-3 leading-tight group-hover:text-slate-900 transition-colors text-sm uppercase tracking-tight">
                  {product.name}
                </h3>
              </div>
              
              <div className="mt-4 flex items-center justify-between">
                <div className="text-xl font-black text-slate-900 tracking-tighter">
                  {formatCurrency(product.price)}
                </div>
                <div className="w-8 h-8 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 group-hover:bg-slate-900 group-hover:text-white transition-all">
                  <Filter size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <Search size={64} className="mb-4 opacity-10" />
            <p className="text-sm font-black uppercase tracking-[0.2em]">Barang tidak ditemukan</p>
          </div>
        )}
      </div>

      {isScannerOpen && (
        <ScannerModal 
          onScan={handleScanAttempt} 
          onAddNew={handleQuickAddRequest}
          onClose={() => setIsScannerOpen(false)} 
          registeredProducts={products}
        />
      )}
    </div>
  );
};

export default ProductGrid;
