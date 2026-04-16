
import React, { useEffect, useRef, useState } from 'react';
import { X, Camera, Zap, AlertCircle, RefreshCw, Barcode, CheckCircle2, Loader2, Keyboard, Ban, PlusCircle, ChevronDown, ShoppingCart } from 'lucide-react';
import { Product } from '../types';

interface ScannerModalProps {
  onScan: (barcode: string) => boolean;
  onAddNew: (barcode: string) => void;
  onClose: () => void;
  registeredProducts: Product[];
}

const ScannerModal: React.FC<ScannerModalProps> = ({ onScan, onAddNew, onClose, registeredProducts }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [notFoundError, setNotFoundErrorError] = useState(false);
  const [lastScannedCode, setLastScannedCode] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [flash, setFlash] = useState(false);
  const [isSupported, setIsSupported] = useState<boolean | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [showDemoCodes, setShowDemoCodes] = useState(false);
  const [successFeedback, setSuccessFeedback] = useState<{name: string} | null>(null);

  // Fungsi untuk bunyi Beep instan
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // Nada tinggi A5
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      console.warn("Audio feedback failed", e);
    }
  };

  useEffect(() => {
    let stream: MediaStream | null = null;
    let detector: any = null;
    let detectionInterval: number;

    const supported = 'BarcodeDetector' in window;
    setIsSupported(supported);

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            facingMode: 'environment', 
            width: { ideal: 1280 }, 
            height: { ideal: 720 },
            // @ts-ignore
            advanced: [{ focusMode: 'continuous' }]
          }
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsScanning(true);
          
          if (supported) {
            // @ts-ignore
            detector = new window.BarcodeDetector({ 
              formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'qr_code'] 
            });
            
            // Interval dipercepat ke 200ms untuk respon instan
            detectionInterval = window.setInterval(async () => {
              if (videoRef.current && detector && videoRef.current.readyState === 4 && !successFeedback && !notFoundError) {
                try {
                  const barcodes = await detector.detect(videoRef.current);
                  if (barcodes.length > 0) {
                    processBarcode(barcodes[0].rawValue);
                  }
                } catch (e) {}
              }
            }, 200);
          }
        }
      } catch (err) {
        setError('Kamera tidak dapat diakses.');
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (detectionInterval) clearInterval(detectionInterval);
    };
  }, [successFeedback, notFoundError]);

  const processBarcode = (barcode: string) => {
    const cleanBarcode = barcode.trim();
    if (cleanBarcode === lastScannedCode && successFeedback) return; // Mencegah scan ganda barang yang sama dalam waktu singkat

    setLastScannedCode(cleanBarcode);
    setNotFoundErrorError(false);
    
    // Cek apakah barang terdaftar
    const matchedProduct = registeredProducts.find(p => p.barcode === cleanBarcode);
    
    if (matchedProduct) {
      playBeep();
      onScan(cleanBarcode);
      setFlash(true);
      setSuccessFeedback({ name: matchedProduct.name });
      
      if ('vibrate' in navigator) navigator.vibrate(100);
      
      // Sembunyikan feedback setelah 1 detik agar bisa scan lagi
      setTimeout(() => {
        setFlash(false);
        setSuccessFeedback(null);
      }, 1000);
    } else {
      setNotFoundErrorError(true);
      if ('vibrate' in navigator) navigator.vibrate([100, 50, 100]);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualInput.trim()) {
      processBarcode(manualInput.trim());
    }
  };

  const useDemoCode = (code: string) => {
    setManualInput(code);
    processBarcode(code);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 backdrop-blur-xl p-4 animate-in fade-in duration-300">
      <div className="bg-slate-900 w-full max-w-lg rounded-[3rem] overflow-hidden shadow-2xl relative border border-white/10 flex flex-col">
        
        {flash && <div className="absolute inset-0 bg-emerald-500/20 z-[110] animate-pulse"></div>}

        <div className="p-6 flex justify-between items-center bg-white/5 border-b border-white/5 relative z-[105]">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-emerald-500 rounded-2xl text-white shadow-lg shadow-emerald-500/20">
              <Camera size={24} />
            </div>
            <div>
              <h3 className="font-black text-white uppercase tracking-widest text-xs">Scanner Instan</h3>
              <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Pindai Berurutan Aktif</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 bg-white/5 hover:bg-rose-500 hover:text-white rounded-2xl text-slate-400 transition-all">
            <X size={28} />
          </button>
        </div>

        <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
          {error ? (
            <div className="p-10 text-center relative z-[105] space-y-4">
              <AlertCircle size={40} className="text-rose-500 mx-auto" />
              <p className="text-white font-bold text-sm">Akses Kamera Terhambat</p>
            </div>
          ) : (
            <>
              <video ref={videoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover opacity-60" />
              
              {/* Overlay Feedback Sukses */}
              {successFeedback && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-emerald-500/80 backdrop-blur-sm animate-in zoom-in duration-200">
                  <div className="bg-white p-4 rounded-full shadow-2xl mb-4 animate-bounce">
                    <CheckCircle2 size={64} className="text-emerald-500" />
                  </div>
                  <h4 className="text-white font-black text-2xl uppercase tracking-tight">{successFeedback.name}</h4>
                  <p className="text-white/80 font-bold uppercase tracking-widest text-xs mt-2">Berhasil Ditambahkan!</p>
                </div>
              )}

              <div className="relative z-10 w-4/5 h-2/3 border-2 border-white/20 rounded-[2.5rem] flex items-center justify-center">
                <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-emerald-500 rounded-tl-[2rem]"></div>
                <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-emerald-500 rounded-tr-[2rem]"></div>
                <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-emerald-500 rounded-bl-[2rem]"></div>
                <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-emerald-500 rounded-br-[2rem]"></div>
                <div className="w-full h-[3px] bg-emerald-400 shadow-[0_0_20px_#10b981] animate-laser-scan"></div>
                
                {notFoundError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 backdrop-blur-md rounded-[2.5rem] p-6 text-center animate-in zoom-in duration-200 border-2 border-rose-500/50">
                    <Ban size={48} className="text-rose-500 mb-2" />
                    <p className="text-white font-black uppercase tracking-widest text-sm">Barang Tidak Ada</p>
                    <p className="text-slate-400 text-[10px] mt-1 mb-6">Kode: <span className="text-white font-mono">{lastScannedCode}</span></p>
                    <button 
                      onClick={() => onAddNew(lastScannedCode)}
                      className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
                    >
                      <PlusCircle size={14} />
                      Daftarkan Sekarang
                    </button>
                    <button 
                      onClick={() => setNotFoundErrorError(false)}
                      className="mt-4 text-[9px] text-slate-500 uppercase font-black hover:text-white transition-colors"
                    >
                      Coba Kode Lain
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="p-8 bg-slate-900 relative z-[105] space-y-6">
          <div className="flex items-center justify-between text-slate-400 bg-white/5 p-4 rounded-2xl">
             <div className="flex items-center gap-3">
               <ShoppingCart size={18} className="text-emerald-500" />
               <span className="text-[10px] font-black uppercase tracking-widest">Scan barang satu per satu</span>
             </div>
             <button 
               onClick={onClose}
               className="text-[10px] font-black uppercase tracking-widest bg-white/10 px-4 py-2 rounded-xl text-white"
             >
               Selesai
             </button>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3 text-slate-400">
                <Keyboard size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">Input Barcode Manual</span>
              </div>
              <button 
                type="button"
                onClick={() => setShowDemoCodes(!showDemoCodes)}
                className="flex items-center gap-1 text-[9px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full"
              >
                Lihat Kode Contoh <ChevronDown size={10} className={showDemoCodes ? 'rotate-180' : ''} />
              </button>
            </div>

            {showDemoCodes && (
              <div className="grid grid-cols-2 gap-2 pb-4 animate-in slide-in-from-top-2 duration-300">
                {registeredProducts.slice(0, 4).map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => useDemoCode(p.barcode)}
                    className="p-3 bg-white/5 border border-white/5 rounded-xl text-left hover:bg-white/10 transition-all group"
                  >
                    <p className="text-[8px] text-slate-500 uppercase font-black tracking-widest group-hover:text-emerald-400">{p.name}</p>
                    <p className="text-[10px] text-white font-mono mt-0.5">{p.barcode}</p>
                  </button>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Masukkan barcode di sini..."
                className={`flex-1 bg-white/5 border-2 rounded-2xl px-6 py-4 text-white font-bold outline-none transition-all placeholder:text-slate-700 ${
                  notFoundError ? 'border-rose-500/30 bg-rose-500/5' : 'border-white/5 focus:border-emerald-500'
                }`}
                value={manualInput}
                onChange={(e) => {
                  setManualInput(e.target.value);
                  if (notFoundError) setNotFoundErrorError(false);
                }}
              />
              <button 
                type="submit"
                className="px-6 rounded-2xl bg-emerald-500 text-white font-bold hover:bg-emerald-600 transition-all active:scale-95"
              >
                <CheckCircle2 />
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes laser-scan {
          0% { transform: translateY(-80px); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(80px); opacity: 0; }
        }
        .animate-laser-scan {
          animation: laser-scan 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default ScannerModal;
