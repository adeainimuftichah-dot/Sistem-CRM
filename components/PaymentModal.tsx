
import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, Delete, CreditCard, Banknote, Receipt, ArrowRight, Printer, Store, ChevronLeft, Loader2, Smartphone, User } from 'lucide-react';
import { QUICK_CASH_AMOUNTS, formatCurrency } from '../constants';
import { CartItem, Member } from '../types';

interface PaymentModalProps {
  total: number;
  items: CartItem[];
  onClose: () => void;
  onConfirm: (paymentMethod: string, amountPaid: number) => void;
  selectedMember?: Member;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ total, items, onClose, onConfirm, selectedMember }) => {
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'digital'>('cash');
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [inputStr, setInputStr] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [trxId] = useState(`TRX-${Date.now().toString().slice(-6)}`);
  const [trxDate] = useState(new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }));

  useEffect(() => {
    setAmountPaid(parseInt(inputStr) || 0);
  }, [inputStr]);

  // Simulasi verifikasi otomatis untuk QRIS
  useEffect(() => {
    let timer: number;
    if (paymentMethod === 'digital' && !isSuccess) {
      setIsVerifying(true);
      // Simulasi: Setelah 8 detik pembayaran dianggap sukses otomatis (seolah pelanggan sudah scan)
      timer = window.setTimeout(() => {
        // Kami tidak langsung mensukseskan agar kasir bisa klik tombol konfirmasi sendiri
        // atau simulasi klik manual di bawah.
      }, 8000);
    } else {
      setIsVerifying(false);
    }
    return () => clearTimeout(timer);
  }, [paymentMethod, isSuccess]);

  const handleNumpad = (val: string) => {
    if (val === 'DEL') {
      setInputStr(prev => prev.slice(0, -1));
    } else if (val === 'AC') {
      setInputStr('');
    } else {
      if (inputStr.length < 10) setInputStr(prev => prev + val);
    }
  };

  const changeAmount = amountPaid - total;
  const isEnough = amountPaid >= total;

  const handleFinalize = () => {
    if (paymentMethod === 'digital') {
      setIsVerifying(true);
      // Beri jeda sedikit seolah mengecek ke server bank
      setTimeout(() => {
        setIsSuccess(true);
        setIsVerifying(false);
      }, 1500);
    } else if (isEnough) {
      setIsSuccess(true);
    }
  };

  const handleDone = () => {
    onConfirm(paymentMethod, amountPaid || total);
  };

  if (showReceipt) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/80 backdrop-blur-xl p-4 animate-in fade-in duration-300">
        <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-500">
          <div className="bg-slate-50 p-6 flex justify-between items-center border-b border-slate-200">
            <button 
              onClick={() => setShowReceipt(false)}
              className="flex items-center gap-2 text-slate-800 font-bold hover:text-black transition-colors"
            >
              <ChevronLeft size={20} />
              Kembali
            </button>
            <h3 className="font-black text-slate-900">STRUK DIGITAL</h3>
            <div className="w-10"></div>
          </div>
          
          <div className="p-8 max-h-[70vh] overflow-y-auto bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]">
            <div className="bg-white p-6 shadow-sm border border-slate-100 rounded-sm relative">
              <div className="text-center mb-6">
                <div className="inline-flex p-2 bg-slate-900 rounded-lg text-white mb-2 shadow-md">
                  <Store size={24} />
                </div>
                <h2 className="font-black text-xl text-slate-800">WARUNG PINTAR</h2>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Jl. Raya Digital No. 101, Jakarta</p>
                <div className="mt-4 border-t border-dashed border-slate-200 pt-4 text-[10px] text-slate-500 flex justify-between px-2">
                  <span>{trxDate}</span>
                  <span className="font-bold">{trxId}</span>
                </div>
              </div>

              {selectedMember && (
                <div className="mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100 italic">
                  <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    <span>Pelanggan</span>
                    <span className="text-slate-900">{selectedMember.name}</span>
                  </div>
                  <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">
                    <span>Poin Baru</span>
                    <span className="text-emerald-600">+{Math.floor(total/10000)} Pts</span>
                  </div>
                </div>
              )}

              <div className="space-y-3 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="text-xs">
                    <div className="flex justify-between items-start font-bold text-slate-700">
                      <span className="flex-1 pr-4">{item.name}</span>
                      <span>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                    <div className="text-slate-400 font-medium">
                      {item.quantity} x {formatCurrency(item.price)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-dashed border-slate-200 pt-4 space-y-2">
                <div className="flex justify-between text-xs font-bold text-slate-800 pt-2 border-t-2 border-slate-50">
                  <span className="uppercase tracking-wider">Total</span>
                  <span className="text-lg">{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                  <span>Bayar ({paymentMethod === 'cash' ? 'Tunai' : 'Digital'})</span>
                  <span>{formatCurrency(paymentMethod === 'cash' ? amountPaid : total)}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                  <span>Kembalian</span>
                  <span>{formatCurrency(paymentMethod === 'cash' ? changeAmount : 0)}</span>
                </div>
              </div>

              <div className="mt-8 text-center border-t border-slate-50 pt-6">
                <p className="text-[10px] font-black text-slate-800 uppercase tracking-[0.3em] mb-1">Terima Kasih</p>
                <p className="text-[9px] text-slate-300 italic font-medium">Barang yang sudah dibeli tidak dapat ditukar</p>
              </div>
              <div className="absolute -bottom-2 left-0 right-0 h-4 bg-white" style={{ clipPath: 'polygon(0% 0%, 5% 100%, 10% 0%, 15% 100%, 20% 0%, 25% 100%, 30% 0%, 35% 100%, 40% 0%, 45% 100%, 50% 0%, 55% 100%, 60% 0%, 65% 100%, 70% 0%, 75% 100%, 80% 0%, 85% 100%, 90% 0%, 95% 100%, 100% 0%)' }}></div>
            </div>
          </div>

          <div className="p-8 bg-white border-t border-slate-100 grid grid-cols-2 gap-4">
            <button 
              onClick={() => window.print()}
              className="flex items-center justify-center gap-2 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-200"
            >
              <Printer size={20} />
              Cetak Fisik
            </button>
            <button 
              onClick={handleDone}
              className="flex items-center justify-center gap-2 py-4 bg-slate-800 text-white font-bold rounded-2xl hover:bg-slate-900 transition-all shadow-xl shadow-slate-100"
            >
              Selesai Kasir
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-lg p-4 animate-in fade-in duration-300">
        <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-200">
          <div className="bg-slate-900 p-10 text-center text-white">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 rounded-full mb-4">
              <CheckCircle2 size={48} className="text-white" />
            </div>
            <h2 className="text-3xl font-black">TRANSAKSI BERHASIL</h2>
            <p className="opacity-80 font-medium tracking-wide uppercase text-xs">ID: {trxId}</p>
          </div>
          
          <div className="p-10 space-y-6">
            <div className="space-y-4 border-b border-slate-100 pb-6">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Total Belanja</span>
                <span className="font-bold text-slate-950 text-lg">{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-medium">
                <span>Metode Pembayaran</span>
                <span className="font-bold text-slate-800 uppercase">{paymentMethod === 'cash' ? 'Tunai' : 'Digital'}</span>
              </div>
              {selectedMember && (
                <div className="flex justify-between items-center text-[10px] text-emerald-600 font-black uppercase tracking-widest">
                  <span>Poin Member</span>
                  <span>+1 PTS</span>
                </div>
              )}
            </div>

            <div className="bg-slate-50 p-6 rounded-3xl text-center border-2 border-slate-200 shadow-inner">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest block mb-1">Kembalian Pelanggan</span>
              <div className="text-4xl font-black text-slate-900">
                {paymentMethod === 'cash' ? formatCurrency(changeAmount) : formatCurrency(0)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <button 
                onClick={() => setShowReceipt(true)}
                className="flex flex-col items-center justify-center gap-1 py-4 bg-white text-slate-900 font-bold rounded-2xl border-2 border-slate-200 hover:border-slate-800 hover:bg-slate-50 transition-all group"
              >
                <Printer size={24} className="group-hover:scale-110 transition-transform" />
                <span className="text-xs">Lihat Struk</span>
              </button>
              <button 
                onClick={handleDone}
                className="flex flex-col items-center justify-center gap-1 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-100 group"
              >
                <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" />
                <span className="text-xs">Transaksi Baru</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden max-h-[95vh] border border-slate-200">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-900 text-white">
          <div>
            <h2 className="text-3xl font-black tracking-tight flex items-center gap-3">
              <Receipt size={32} />
              PEMBAYARAN
            </h2>
            <p className="opacity-80 font-medium">Pilih metode dan masukkan nominal pembayaran</p>
          </div>
          <button 
            onClick={onClose}
            className="p-3 hover:bg-white/20 rounded-2xl transition-all"
          >
            <X size={32} />
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className="w-1/2 p-8 bg-slate-50 overflow-y-auto border-r border-slate-200">
            <div className="space-y-6">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
                <span className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Total Tagihan</span>
                <div className="text-5xl font-black text-slate-900 leading-none relative z-10">
                  {formatCurrency(total)}
                </div>
                <div className="absolute -right-6 -bottom-6 text-slate-100 opacity-50">
                  <Receipt size={120} />
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-slate-500 uppercase mb-3 block">Metode Pembayaran</label>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setPaymentMethod('cash')}
                    className={`p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all ${
                      paymentMethod === 'cash' 
                        ? 'border-slate-800 bg-white shadow-xl ring-4 ring-slate-100' 
                        : 'border-slate-200 bg-white text-slate-400 opacity-60'
                    }`}
                  >
                    <div className={`p-4 rounded-2xl ${paymentMethod === 'cash' ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-100 text-slate-400'}`}>
                      <Banknote size={32} />
                    </div>
                    <span className="font-bold">Uang Tunai</span>
                  </button>
                  <button 
                    onClick={() => setPaymentMethod('digital')}
                    className={`p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all ${
                      paymentMethod === 'digital' 
                        ? 'border-slate-800 bg-white shadow-xl ring-4 ring-slate-100' 
                        : 'border-slate-200 bg-white text-slate-400 opacity-60'
                    }`}
                  >
                    <div className={`p-4 rounded-2xl ${paymentMethod === 'digital' ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-100 text-slate-400'}`}>
                      <CreditCard size={32} />
                    </div>
                    <span className="font-bold">Digital / QRIS</span>
                  </button>
                </div>
              </div>

              {paymentMethod === 'cash' && (
                <div className="animate-in slide-in-from-left duration-300">
                  <label className="text-sm font-bold text-slate-500 uppercase mb-3 block">Pilihan Uang Pas</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => setInputStr(total.toString())}
                      className="p-4 bg-slate-900 text-white font-black rounded-2xl shadow-lg shadow-slate-100 hover:bg-black transition-all text-sm uppercase"
                    >
                      UANG PAS
                    </button>
                    {QUICK_CASH_AMOUNTS.filter(a => a >= total).map((amt) => (
                      <button 
                        key={amt}
                        onClick={() => setInputStr(amt.toString())}
                        className="p-4 bg-white text-slate-700 font-bold rounded-2xl border-2 border-slate-200 hover:border-slate-800 hover:text-slate-900 transition-all text-sm"
                      >
                        {formatCurrency(amt)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="w-1/2 p-8 flex flex-col bg-white">
            {paymentMethod === 'cash' ? (
              <div className="flex flex-col h-full">
                <div className="mb-6 space-y-4">
                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-sm font-black text-slate-400 uppercase tracking-widest">Uang Diterima</span>
                      <span className="text-xs font-bold text-slate-300">Maks. 10 digit</span>
                    </div>
                    <div className="w-full bg-slate-50 border-2 border-slate-100 p-6 rounded-3xl text-5xl font-black text-right text-slate-900 shadow-inner group focus-within:border-slate-800 transition-all">
                      {formatCurrency(amountPaid)}
                    </div>
                  </div>

                  <div className={`p-6 rounded-3xl flex justify-between items-center transition-all ${
                    isEnough ? 'bg-slate-900 text-white border-2 border-slate-800 shadow-lg' : 'bg-slate-50 text-slate-400 border-2 border-slate-100'
                  }`}>
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] block mb-1 opacity-70">Sisa Kembalian</span>
                      <div className="text-3xl font-black">
                        {isEnough ? formatCurrency(changeAmount) : 'MENUNGGU...'}
                      </div>
                    </div>
                    {isEnough ? (
                      <div className="bg-white/20 p-3 rounded-2xl">
                        <CheckCircle2 size={32} />
                      </div>
                    ) : (
                       <div className="bg-slate-200 text-slate-400 p-3 rounded-2xl">
                        <Banknote size={32} />
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6 flex-1 max-h-[320px]">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'AC', '0', 'DEL'].map((btn) => (
                    <button
                      key={btn}
                      onClick={() => handleNumpad(btn)}
                      className={`flex items-center justify-center text-2xl font-black rounded-2xl transition-all active:scale-95 shadow-sm border border-slate-100 ${
                        btn === 'AC' ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' :
                        btn === 'DEL' ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' :
                        'bg-white text-slate-800 hover:bg-slate-900 hover:border-slate-900 hover:text-white'
                      }`}
                    >
                      {btn === 'DEL' ? <Delete size={28} /> : btn}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-6 py-4 animate-in zoom-in duration-300">
                <div className="w-full flex items-center justify-center gap-2 bg-slate-900 text-white py-3 px-6 rounded-2xl mb-2">
                  <Smartphone size={20} />
                  <span className="text-xs font-black tracking-widest uppercase">Scan QRIS Untuk Bayar</span>
                </div>
                
                <div className="w-64 h-64 bg-white p-4 rounded-[2rem] border-4 border-slate-900 shadow-2xl relative group">
                  <div className="w-full h-full bg-slate-50 rounded-xl flex items-center justify-center overflow-hidden">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=WP-POS-${trxId}-${total}`} 
                      alt="QRIS Digital" 
                      className="w-full h-full object-contain" 
                    />
                  </div>
                  {/* Scanning Animation Effect */}
                  <div className="absolute top-4 left-4 right-4 h-1 bg-slate-900/10 animate-bounce opacity-20"></div>
                </div>

                <div className="bg-slate-50 w-full p-4 rounded-3xl border-2 border-slate-100 space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <span>Status Pembayaran</span>
                    <span className="flex items-center gap-2 text-slate-900 animate-pulse">
                      <Loader2 size={12} className="animate-spin" />
                      Menunggu...
                    </span>
                  </div>
                  <div className="text-3xl font-black text-slate-900">
                    {formatCurrency(total)}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 w-full">
                   <button 
                     onClick={handleFinalize}
                     className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20 transition-all active:scale-95"
                   >
                     Simulasi Pembayaran Sukses
                   </button>
                   <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                     Klik tombol hijau di atas jika pelanggan sudah scan
                   </p>
                </div>
              </div>
            )}
            
            <button 
              disabled={(paymentMethod === 'cash' && !isEnough) || isVerifying}
              onClick={handleFinalize}
              className="mt-auto w-full py-6 bg-slate-900 text-white rounded-3xl font-black text-2xl shadow-2xl shadow-slate-200 hover:bg-black active:scale-95 transition-all disabled:opacity-20 disabled:grayscale uppercase tracking-wider flex items-center justify-center gap-4"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="animate-spin" />
                  MEMVERIFIKASI...
                </>
              ) : (
                <>
                  <CheckCircle2 size={24} />
                  KONFIRMASI BAYAR
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
