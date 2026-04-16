
import { Product } from './types';

export const INITIAL_PRODUCTS: Product[] = [
  // SEMBAKO
  { id: '1', name: 'Beras Pandan Wangi 5kg', buyPrice: 68000, price: 75000, category: 'Sembako', image: '', barcode: '899123456001', stock: 50 },
  { id: '2', name: 'Telur Ayam 1kg', buyPrice: 24000, price: 28000, category: 'Sembako', image: '', barcode: '899123456002', stock: 100 },
  { id: '3', name: 'Minyak Goreng Bimoli 2L', buyPrice: 32500, price: 36000, category: 'Sembako', image: '', barcode: '899123456003', stock: 30 },
  { id: '4', name: 'Gula Pasir Gulaku 1kg', buyPrice: 14500, price: 16500, category: 'Sembako', image: '', barcode: '899123456004', stock: 45 },
  { id: '7', name: 'Tepung Segitiga Biru 1kg', buyPrice: 11000, price: 13000, category: 'Sembako', image: '', barcode: '899123456007', stock: 40 },
  { id: '8', name: 'Garam Cap Kapal 250g', buyPrice: 2000, price: 3500, category: 'Sembako', image: '', barcode: '899123456008', stock: 60 },
  
  // CAMILAN
  { id: '5', name: 'Indomie Goreng Spesial', buyPrice: 2800, price: 3500, category: 'Camilan', image: '', barcode: '899123456005', stock: 240 },
  { id: '13', name: 'Taro Net Seaweed', buyPrice: 4200, price: 5500, category: 'Camilan', image: '', barcode: '899123456013', stock: 24 },
  { id: '14', name: 'Nabati Wafer Keju', buyPrice: 1800, price: 2500, category: 'Camilan', image: '', barcode: '899123456014', stock: 48 },
  { id: '15', name: 'Roma Biskuit Kelapa', buyPrice: 9000, price: 11000, category: 'Camilan', image: '', barcode: '899123456015', stock: 20 },
  { id: '16', name: 'Silverqueen Almond 65g', buyPrice: 14000, price: 17500, category: 'Camilan', image: '', barcode: '899123456016', stock: 15 },

  // MINUMAN
  { id: '6', name: 'Aqua Botol 600ml', buyPrice: 2500, price: 4000, category: 'Minuman', image: '', barcode: '899123456006', stock: 72 },
  { id: '9', name: 'Teh Botol Sosro 450ml', buyPrice: 5500, price: 7500, category: 'Minuman', image: '', barcode: '899123456009', stock: 24 },
  { id: '10', name: 'Kopi Kapal Api Mix 1 Renceng', buyPrice: 13500, price: 16000, category: 'Minuman', image: '', barcode: '899123456010', stock: 12 },
  { id: '11', name: 'Coca Cola 390ml', buyPrice: 4500, price: 6000, category: 'Minuman', image: '', barcode: '899123456011', stock: 36 },
  { id: '12', name: 'Susu Ultra Milk 250ml', buyPrice: 6200, price: 7500, category: 'Minuman', image: '', barcode: '899123456012', stock: 30 },

  // ROKOK
  { id: '17', name: 'Sampoerna Mild 16', buyPrice: 32000, price: 35000, category: 'Rokok', image: '', barcode: '899123456017', stock: 20 },
  { id: '18', name: 'Gudang Garam Filter 12', buyPrice: 22500, price: 25000, category: 'Rokok', image: '', barcode: '899123456018', stock: 24 },
  { id: '19', name: 'Dji Sam Soe 12 (Kuning)', buyPrice: 19500, price: 22000, category: 'Rokok', image: '', barcode: '899123456019', stock: 30 },

  // PERALATAN MANDI
  { id: '20', name: 'Lifebuoy Sabun Batang 75g', buyPrice: 4000, price: 5500, category: 'Peralatan Mandi', image: '', barcode: '899123456020', stock: 48 },
  { id: '21', name: 'Pepsodent White 120g', buyPrice: 12000, price: 15000, category: 'Peralatan Mandi', image: '', barcode: '899123456021', stock: 12 },
  { id: '22', name: 'Shampoo Sunsilk Black 170ml', buyPrice: 24000, price: 28500, category: 'Peralatan Mandi', image: '', barcode: '899123456022', stock: 8 },
  { id: '23', name: 'Mama Lemon Jeruk Nipis 780ml', buyPrice: 13500, price: 16000, category: 'Peralatan Mandi', image: '', barcode: '899123456023', stock: 15 },
];

export const CATEGORIES = ['Semua', 'Sembako', 'Camilan', 'Minuman', 'Rokok', 'Peralatan Mandi'];

export const INITIAL_TRANSACTIONS = [
  {
    id: 'TRX-1001',
    items: [{ name: 'Beras Pandan Wangi 5kg', quantity: 1, price: 75000, buyPrice: 68000 }],
    total: 75000,
    method: 'cash',
    amountPaid: 100000,
    date: new Date(Date.now() - 3600000 * 2).toISOString()
  }
];

export const QUICK_CASH_AMOUNTS = [10000, 20000, 50000, 100000];

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
};
