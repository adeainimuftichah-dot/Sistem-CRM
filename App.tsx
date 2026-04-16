
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { ViewState, Product, CartItem, ExpenseRecord, AppUser, Transaction, Member } from './types';
import { INITIAL_PRODUCTS, INITIAL_TRANSACTIONS, formatCurrency } from './constants';
import Sidebar from './components/Sidebar';
import ProductGrid from './components/ProductGrid';
import CartPanel from './components/CartPanel';
import PaymentModal from './components/PaymentModal';
import ProductModal from './components/ProductModal';
import Login from './components/Login';
import { 
  CheckCircle2, BarChart3, Plus, 
  Edit2, Calendar, Wallet, Trash2, X, Save,
  ShoppingCart, TrendingUp, ArrowDownCircle, ArrowUpCircle,
  Banknote, ReceiptText, LogOut, Store, LayoutGrid, PieChart as PieChartIcon,
  User
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, PieChart, Cell, Pie 
} from 'recharts';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    const saved = localStorage.getItem('wp_auth');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentView, setView] = useState<ViewState>(() => {
    const saved = localStorage.getItem('wp_auth');
    if (saved) {
      const user = JSON.parse(saved);
      return user.role === 'admin' ? 'dashboard' : 'pos';
    }
    return 'pos';
  });
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [members, setMembers] = useState<Member[]>(() => {
    const saved = localStorage.getItem('wp_members');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('wp_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('wp_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => {
    const saved = localStorage.getItem('wp_expenses');
    return saved ? JSON.parse(saved) : [];
  });

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingExpense, setEditingExpense] = useState<ExpenseRecord | null>(null);
  const [prefilledBarcode, setPrefilledBarcode] = useState<string>('');
  const [selectedReportDate, setSelectedReportDate] = useState<string>(new Date().toISOString().split('T')[0]);
  
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [newMemberData, setNewMemberData] = useState({ name: '', phone: '' });
  const [newExpense, setNewExpense] = useState<{ description: string, amount: number, category: ExpenseRecord['category'] }>({ 
    description: '', 
    amount: 0, 
    category: 'lainnya' 
  });

  const syncStorage = (key: string, data: any) => {
    setSaveStatus('saving');
    localStorage.setItem(key, JSON.stringify(data));
    setTimeout(() => setSaveStatus('saved'), 500);
  };

  useEffect(() => { if (currentUser) syncStorage('wp_products', products); }, [products, currentUser]);
  useEffect(() => { if (currentUser) syncStorage('wp_transactions', transactions); }, [transactions, currentUser]);
  useEffect(() => { if (currentUser) syncStorage('wp_expenses', expenses); }, [expenses, currentUser]);
  useEffect(() => { if (currentUser) syncStorage('wp_members', members); }, [members, currentUser]);

  const handleLogin = (username: string, role: 'admin' | 'kasir') => {
    const user: AppUser = { username, role, isLoggedIn: true };
    setCurrentUser(user);
    localStorage.setItem('wp_auth', JSON.stringify(user));
    
    // Set default view based on role
    if (role === 'admin') {
      setView('dashboard');
    } else {
      setView('pos');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('wp_auth');
    setCart([]);
  };

  const handleAddToCart = useCallback((product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const finalizeTransaction = (method: string, amount: number) => {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const pointsEarned = 1; // 1 point per transaction

    const newTransaction: Transaction = {
      id: `TRX-${Date.now().toString().slice(-4)}`,
      items: cart.map(item => ({ 
        name: item.name, 
        quantity: item.quantity, 
        price: item.price,
        buyPrice: item.buyPrice || 0 
      })),
      total,
      method,
      amountPaid: method === 'cash' ? amount : total,
      date: new Date().toISOString(),
      memberId: selectedMemberId || undefined,
      pointsEarned: selectedMemberId ? pointsEarned : undefined
    };
    
    setTransactions(prev => [newTransaction, ...prev]);
    setIsPaymentModalOpen(false);
    setCart([]);
    
    // Update Stock
    setProducts(prev => prev.map(p => {
      const cartItem = cart.find(ci => ci.id === p.id);
      return cartItem ? { ...p, stock: Math.max(0, p.stock - cartItem.quantity) } : p;
    }));

    // Update Member Points
    if (selectedMemberId) {
      setMembers(prev => prev.map(m => 
        m.id === selectedMemberId ? { ...m, points: m.points + pointsEarned } : m
      ));
      setSelectedMemberId(null);
    }
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingExpense) {
      setExpenses(prev => prev.map(exp => 
        exp.id === editingExpense.id 
          ? { ...exp, description: newExpense.description, amount: newExpense.amount, category: newExpense.category } 
          : exp
      ));
    } else {
      const record: ExpenseRecord = {
        id: `EXP-${Date.now()}`,
        description: newExpense.description,
        amount: newExpense.amount,
        category: newExpense.category,
        date: new Date().toISOString()
      };
      setExpenses(prev => [record, ...prev]);
    }
    
    setNewExpense({ description: '', amount: 0, category: 'lainnya' });
    setEditingExpense(null);
    setIsExpenseModalOpen(false);
  };

  const handleEditExpense = (exp: ExpenseRecord) => {
    setEditingExpense(exp);
    setNewExpense({ description: exp.description, amount: exp.amount, category: exp.category });
    setIsExpenseModalOpen(true);
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const [recapMode, setRecapMode] = useState<'daily' | 'monthly'>('daily');

  const recapData = useMemo(() => {
    const dates = new Set([
      ...transactions.map(t => t.date.split('T')[0]),
      ...expenses.map(e => e.date.split('T')[0])
    ]);

    return Array.from(dates)
      .sort((a, b) => b.localeCompare(a))
      .map(date => {
        const dayTransactions = transactions.filter(t => t.date.startsWith(date));
        const dayIncome = dayTransactions.reduce((sum, t) => sum + t.total, 0);
        const dayExpense = expenses
          .filter(e => e.date.startsWith(date))
          .reduce((sum, e) => sum + e.amount, 0);
        
        const daySalesProfit = dayTransactions.reduce((sum, t) => {
          const transProfit = t.items.reduce((pSum, item) => pSum + (item.price - item.buyPrice) * item.quantity, 0);
          return sum + transProfit;
        }, 0);
        
        return {
          date,
          income: dayIncome,
          expense: dayExpense,
          salesProfit: daySalesProfit,
          netProfit: daySalesProfit - dayExpense
        };
      });
  }, [transactions, expenses]);

  const monthlyRecapData = useMemo(() => {
    const months = new Set([
      ...transactions.map(t => t.date.substring(0, 7)),
      ...expenses.map(e => e.date.substring(0, 7))
    ]);

    return Array.from(months)
      .sort((a, b) => b.localeCompare(a))
      .map(month => {
        const monthTransactions = transactions.filter(t => t.date.startsWith(month));
        const monthIncome = monthTransactions.reduce((sum, t) => sum + t.total, 0);
        const monthExpense = expenses
          .filter(e => e.date.startsWith(month))
          .reduce((sum, e) => sum + e.amount, 0);
        
        const monthSalesProfit = monthTransactions.reduce((sum, t) => {
          const transProfit = t.items.reduce((pSum, item) => pSum + (item.price - item.buyPrice) * item.quantity, 0);
          return sum + transProfit;
        }, 0);
        
        return {
          month,
          income: monthIncome,
          expense: monthExpense,
          salesProfit: monthSalesProfit,
          netProfit: monthSalesProfit - monthExpense
        };
      });
  }, [transactions, expenses]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => t.date.startsWith(selectedReportDate));
  }, [transactions, selectedReportDate]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(e => e.date.startsWith(selectedReportDate));
  }, [expenses, selectedReportDate]);

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setIsProductModalOpen(false);
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        const pieData = [
          { name: 'Listrik', value: expenses.filter(e => e.category === 'listrik').reduce((a, b) => a + b.amount, 0), color: '#3b82f6' },
          { name: 'Air', value: expenses.filter(e => e.category === 'air').reduce((a, b) => a + b.amount, 0), color: '#0ea5e9' },
          { name: 'Gaji', value: expenses.filter(e => e.category === 'gaji').reduce((a, b) => a + b.amount, 0), color: '#8b5cf6' },
          { name: 'Stok', value: expenses.filter(e => e.category === 'stok').reduce((a, b) => a + b.amount, 0), color: '#10b981' },
          { name: 'Lainnya', value: expenses.filter(e => e.category === 'lainnya').reduce((a, b) => a + b.amount, 0), color: '#94a3b8' },
        ].filter(d => d.value > 0);

        const chartData = [...recapData].reverse().slice(-7); // Last 7 days

        return (
          <div className="flex-1 p-8 overflow-y-auto bg-slate-50">
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Dashboard Utama</h1>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Pantau Performa Warung Secara Real-time</p>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Aset (Stok)</div>
                  <div className="text-2xl font-black text-slate-900">{formatCurrency(products.reduce((acc, p) => acc + (p.buyPrice * p.stock), 0))}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Omzet Minggu Ini</span>
                  <div className="text-2xl font-black text-slate-900">{formatCurrency(chartData.reduce((a, b) => a + b.income, 0))}</div>
                </div>
                <div className="bg-emerald-500 p-8 rounded-[2.5rem] text-white shadow-xl shadow-emerald-500/20">
                  <span className="text-[10px] font-black uppercase tracking-widest block mb-1 opacity-70">Laba Bersih Mingguan</span>
                  <div className="text-2xl font-black">{formatCurrency(chartData.reduce((a, b) => a + b.netProfit, 0))}</div>
                </div>
                <div className="bg-rose-500 p-8 rounded-[2.5rem] text-white shadow-xl shadow-rose-500/20">
                  <span className="text-[10px] font-black uppercase tracking-widest block mb-1 opacity-70">Pengeluaran Mingguan</span>
                  <div className="text-2xl font-black">{formatCurrency(chartData.reduce((a, b) => a + b.expense, 0))}</div>
                </div>
                <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl">
                  <span className="text-[10px] font-black uppercase tracking-widest block mb-1 opacity-50">Item Stok Rendah</span>
                  <div className="text-2xl font-black text-rose-400">{products.filter(p => p.stock < 10).length} Barang</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm">
                  <div className="flex justify-between items-center mb-8">
                    <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-900 flex items-center gap-2">
                       <TrendingUp size={14} /> Tren Penjualan 7 Hari Terakhir
                    </h3>
                  </div>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="date" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}}
                          tickFormatter={(str) => new Date(str).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                        />
                        <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                        <Tooltip 
                          contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                          itemStyle={{fontWeight: 900, fontSize: '12px'}}
                        />
                        <Line type="monotone" dataKey="income" stroke="#0f172a" strokeWidth={4} dot={{r: 4, strokeWidth: 2, fill: '#fff'}} activeDot={{r: 6}} name="Omzet" />
                        <Line type="monotone" dataKey="netProfit" stroke="#10b981" strokeWidth={4} dot={{r: 4, strokeWidth: 2, fill: '#fff'}} activeDot={{r: 6}} name="Laba Bersih" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-900 flex items-center gap-2 mb-8">
                       <PieChartIcon size={14} /> Komposisi Biaya
                    </h3>
                    <div className="h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="space-y-3 mt-4">
                    {pieData.map(item => (
                      <div key={item.name} className="flex justify-between items-center text-[10px]">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{backgroundColor: item.color}}></div>
                          <span className="font-bold text-slate-400 uppercase tracking-widest">{item.name}</span>
                        </div>
                        <span className="font-black text-slate-900">{formatCurrency(item.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'pos':
        return (
          <div className="flex h-full overflow-hidden">
            <ProductGrid products={products} onAddToCart={handleAddToCart} onQuickAdd={(b) => { setPrefilledBarcode(b); setIsProductModalOpen(true); }} />
            <CartPanel 
              cart={cart} 
              onUpdateQuantity={(id, d) => setCart(p => p.map(i => i.id === id ? {...i, quantity: Math.max(1, i.quantity + d)} : i))}
              onRemove={(id) => setCart(p => p.filter(i => i.id !== id))}
              onClear={() => setCart([])}
              onCheckout={() => setIsPaymentModalOpen(true)}
              members={members}
              selectedMemberId={selectedMemberId}
              onSelectMember={setSelectedMemberId}
            />
          </div>
        );
      case 'inventory':
        return (
          <div className="flex-1 p-8 overflow-y-auto bg-slate-50">
            <div className="max-w-6xl mx-auto">
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight">Stok Barang</h1>
                  <p className="text-slate-500 font-black uppercase tracking-widest text-[10px] mt-1">Kelola Harga Beli & Harga Jual</p>
                </div>
                <button onClick={() => { setEditingProduct(null); setIsProductModalOpen(true); }} className="px-8 py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all flex items-center gap-2 shadow-lg shadow-slate-200">
                  <Plus size={20} /> Tambah Barang
                </button>
              </div>
              <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-8 py-5 font-bold text-slate-400 uppercase text-[10px] tracking-widest">Nama Barang</th>
                      <th className="px-8 py-5 font-bold text-slate-400 uppercase text-[10px] tracking-widest text-center">Stok</th>
                      <th className="px-8 py-5 font-bold text-slate-400 uppercase text-[10px] tracking-widest text-right">Harga Beli</th>
                      <th className="px-8 py-5 font-bold text-slate-400 uppercase text-[10px] tracking-widest text-right">Harga Jual</th>
                      <th className="px-8 py-5 font-bold text-slate-400 uppercase text-[10px] tracking-widest text-right">Laba/Item</th>
                      <th className="px-8 py-5 font-bold text-slate-400 uppercase text-[10px] tracking-widest text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50 group">
                        <td className="px-8 py-4">
                          <span className="font-bold text-slate-800 block uppercase text-sm tracking-tight">{p.name}</span>
                          <span className="text-[10px] text-slate-400 font-mono tracking-wider">{p.barcode}</span>
                        </td>
                        <td className="px-8 py-4 text-center">
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest ${p.stock < 10 ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'}`}>
                            {p.stock} UNIT
                          </span>
                        </td>
                        <td className="px-8 py-4 text-right font-bold text-slate-400">{formatCurrency(p.buyPrice)}</td>
                        <td className="px-8 py-4 text-right font-black text-slate-900">{formatCurrency(p.price)}</td>
                        <td className="px-8 py-4 text-right">
                          <span className="font-black text-emerald-600 text-sm">+{formatCurrency(p.price - p.buyPrice)}</span>
                        </td>
                        <td className="px-8 py-4 text-right">
                          <button onClick={() => { setEditingProduct(p); setIsProductModalOpen(true); }} className="p-3 text-slate-300 hover:text-slate-900 hover:bg-white rounded-xl transition-all shadow-sm"><Edit2 size={18} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case 'reports':
        const totalIncome = filteredTransactions.reduce((acc, t) => acc + t.total, 0);
        const totalExp = filteredExpenses.reduce((acc, e) => acc + e.amount, 0);
        const totalSalesProfit = filteredTransactions.reduce((acc, t) => {
          return acc + t.items.reduce((pAcc, item) => pAcc + (item.price - item.buyPrice) * item.quantity, 0);
        }, 0);
        
        return (
          <div className="flex-1 p-8 overflow-y-auto bg-slate-50">
            <div className="max-w-6xl mx-auto">
              <div className="mb-8 flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                <div>
                  <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                    <BarChart3 className="text-slate-900" /> Laporan Hari Ini
                  </h1>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Analisis Omzet & Keuntungan</p>
                </div>
                <div className="flex items-center gap-4">
                  <input 
                    type="date" 
                    value={selectedReportDate} 
                    onChange={(e) => setSelectedReportDate(e.target.value)} 
                    className="px-6 py-4 rounded-2xl border-2 border-slate-100 focus:border-slate-900 outline-none font-bold bg-slate-50 shadow-inner"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm group hover:border-slate-900 transition-all">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-slate-100 rounded-xl text-slate-900"><Banknote size={16}/></div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Pemasukan</span>
                  </div>
                  <div className="text-2xl font-black tracking-tighter text-slate-900">{formatCurrency(totalIncome)}</div>
                </div>
                
                <div className="bg-emerald-500 p-8 rounded-[2.5rem] text-white shadow-xl shadow-emerald-500/20">
                  <div className="flex items-center gap-3 mb-2 opacity-70">
                    <TrendingUp size={16}/>
                    <span className="text-[10px] font-black uppercase tracking-widest">Untung Barang</span>
                  </div>
                  <div className="text-2xl font-black tracking-tighter">{formatCurrency(totalSalesProfit)}</div>
                </div>

                <div className="bg-rose-500 p-8 rounded-[2.5rem] text-white shadow-xl shadow-rose-500/20">
                  <div className="flex justify-between items-start mb-2 opacity-70">
                    <div className="flex items-center gap-3">
                      <ArrowDownCircle size={16}/>
                      <span className="text-[10px] font-black uppercase tracking-widest">Pengeluaran</span>
                    </div>
                    <button onClick={() => { setEditingExpense(null); setNewExpense({description:'', amount:0}); setIsExpenseModalOpen(true); }} className="p-1 bg-white/20 rounded-lg hover:bg-white/40 transition-all shadow-lg"><Plus size={14} /></button>
                  </div>
                  <div className="text-2xl font-black tracking-tighter">{formatCurrency(totalExp)}</div>
                </div>

                <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl">
                  <div className="flex items-center gap-3 mb-2 opacity-50">
                    <ReceiptText size={16}/>
                    <span className="text-[10px] font-black uppercase tracking-widest">Laba Bersih</span>
                  </div>
                  <div className={`text-2xl font-black tracking-tighter ${totalSalesProfit - totalExp >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {formatCurrency(totalSalesProfit - totalExp)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-900 flex items-center gap-2"><ShoppingCart size={14} /> Riwayat Penjualan</h3>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto">
                    {filteredTransactions.length > 0 ? filteredTransactions.map(t => {
                      const tProfit = t.items.reduce((acc, item) => acc + (item.price - item.buyPrice) * item.quantity, 0);
                      return (
                        <div key={t.id} className="p-6 border-b border-slate-50 flex justify-between items-center hover:bg-slate-50 transition-colors">
                          <div>
                            <div className="text-sm font-black text-slate-800 uppercase tracking-tight">#{t.id} <span className="text-slate-300 mx-2">•</span> {new Date(t.date).toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'})}</div>
                            <div className="flex items-center gap-3 mt-1">
                               <span className="text-[10px] text-slate-400 font-bold uppercase">Masuk: {formatCurrency(t.total)}</span>
                               <span className="text-[10px] text-emerald-600 font-bold uppercase">Untung: {formatCurrency(tProfit)}</span>
                            </div>
                          </div>
                          <div className="text-lg font-black text-slate-900">{formatCurrency(t.total)}</div>
                        </div>
                      )
                    }) : <div className="p-20 text-center text-slate-300 font-black uppercase text-[10px] tracking-widest">Belum ada penjualan</div>}
                  </div>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h3 className="font-black text-[10px] uppercase tracking-widest text-slate-900 flex items-center gap-2"><Wallet size={14} /> Riwayat Pengeluaran</h3>
                    <button 
                      onClick={() => { 
                        setEditingExpense(null); 
                        setNewExpense({description: '', amount: 0, category: 'lainnya'}); 
                        setIsExpenseModalOpen(true); 
                      }} 
                      className="px-4 py-2 bg-rose-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-rose-600 transition-all flex items-center gap-2 shadow-lg shadow-rose-500/20"
                    >
                      <Plus size={14} /> Tulis Pengeluaran
                    </button>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto">
                    {filteredExpenses.length > 0 ? filteredExpenses.map(e => (
                      <div key={e.id} className="p-6 border-b border-slate-50 flex justify-between items-center hover:bg-slate-50 group">
                        <div>
                          <div className="text-sm font-black text-slate-800 uppercase tracking-tight">{e.description}</div>
                          <div className="flex gap-2 mt-0.5">
                            <span className="text-[10px] text-slate-400 font-bold uppercase">{new Date(e.date).toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'})}</span>
                            <span className="text-[10px] bg-slate-100 px-2 rounded-full font-black text-slate-500 uppercase tracking-widest">{e.category}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-lg font-black text-rose-600 mr-2">-{formatCurrency(e.amount)}</div>
                          <button 
                            onClick={() => handleEditExpense(e)} 
                            className="p-2 text-slate-400 hover:text-slate-900 transition-all hover:bg-slate-100 rounded-xl"
                            title="Edit"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => deleteExpense(e.id)} 
                            className="p-2 text-rose-300 hover:text-rose-600 transition-all hover:bg-rose-50 rounded-xl"
                            title="Hapus"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    )) : <div className="p-20 text-center text-slate-300 font-black uppercase text-[10px] tracking-widest">Belum ada pengeluaran</div>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'members':
        return (
          <div className="flex-1 p-8 overflow-y-auto bg-slate-50">
            <div className="max-w-6xl mx-auto">
              <div className="flex justify-between items-center mb-10">
                <div>
                  <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Manajemen Member</h1>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Sistem CRM & Loyalty Poin</p>
                </div>
                <button 
                  onClick={() => {
                    setNewMemberData({ name: '', phone: '' });
                    setEditingMember(null);
                    setIsMemberModalOpen(true);
                  }} 
                  className="px-8 py-4 bg-slate-900 text-white font-bold rounded-2xl shadow-xl hover:bg-black transition-all flex items-center gap-3 uppercase tracking-widest text-xs"
                >
                  <Plus size={20} /> Tambah Member Baru
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {members.map(m => (
                  <div key={m.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:border-slate-900 transition-all group">
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all">
                        <User size={28} />
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Loyalty Points</span>
                        <div className="text-2xl font-black text-emerald-600">{m.points} pts</div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-black text-xl text-slate-900 uppercase tracking-tight">{m.name}</h3>
                      <p className="text-slate-400 font-mono text-sm">{m.phone}</p>
                    </div>
                    <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center">
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Sejak {new Date(m.joinDate).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })}</span>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => {
                            setNewMemberData({ name: m.name, phone: m.phone });
                            setEditingMember(m);
                            setIsMemberModalOpen(true);
                          }}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
                          title="Edit"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => {
                            setMembers(prev => prev.filter(x => x.id !== m.id));
                          }}
                          className="p-2 text-rose-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                          title="Hapus"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'recap':
        const displayData = recapMode === 'daily' ? recapData : monthlyRecapData.map(m => ({ ...m, date: m.month }));
        return (
          <div className="flex-1 p-8 overflow-y-auto bg-slate-50">
            <div className="max-w-6xl mx-auto">
              <div className="mb-10 flex flex-col md:flex-row justify-between items-end gap-6">
                <div>
                  <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Rekap Laporan Kas</h1>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Perbandingan Omzet & Laba Bersih</p>
                  <div className="flex gap-2 mt-4 bg-white p-1 rounded-xl border border-slate-200 w-fit">
                    <button 
                      onClick={() => setRecapMode('daily')}
                      className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${recapMode === 'daily' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:bg-slate-50'}`}
                    >
                      Harian
                    </button>
                    <button 
                      onClick={() => setRecapMode('monthly')}
                      className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${recapMode === 'monthly' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:bg-slate-50'}`}
                    >
                      Bulanan
                    </button>
                  </div>
                </div>
                <div className="flex gap-4">
                    <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Total Omzet</span>
                      <div className="text-xl font-black text-slate-900">{formatCurrency(displayData.reduce((acc, d) => acc + d.income, 0))}</div>
                    </div>
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                      <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest block mb-1">Total Laba Bersih</span>
                      <div className="text-xl font-black text-emerald-700">{formatCurrency(displayData.reduce((acc, d) => acc + d.netProfit, 0))}</div>
                    </div>
                </div>
              </div>

              <div className="bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="px-10 py-7 font-black uppercase text-[10px] tracking-widest">{recapMode === 'daily' ? 'Tanggal' : 'Bulan'}</th>
                      <th className="px-10 py-7 font-black uppercase text-[10px] tracking-widest">Pemasukan (Omzet)</th>
                      <th className="px-10 py-7 font-black uppercase text-[10px] tracking-widest text-emerald-400">Untung Barang</th>
                      <th className="px-10 py-7 font-black uppercase text-[10px] tracking-widest text-rose-400">Pengeluaran</th>
                      <th className="px-10 py-7 font-black uppercase text-[10px] tracking-widest text-right">Laba Bersih</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayData.length > 0 ? displayData.map(day => (
                      <tr key={day.date} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                        <td className="px-10 py-7">
                          <span className="font-black text-slate-800 uppercase text-sm tracking-tight">
                            {recapMode === 'daily' 
                              ? new Date(day.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
                              : new Date(day.date + '-01').toLocaleDateString('id-ID', { year: 'numeric', month: 'long' })
                            }
                          </span>
                        </td>
                        <td className="px-10 py-7 font-bold text-slate-900">{formatCurrency(day.income)}</td>
                        <td className="px-10 py-7 font-black text-emerald-600">+{formatCurrency(day.salesProfit)}</td>
                        <td className="px-10 py-7 font-bold text-rose-400">-{formatCurrency(day.expense)}</td>
                        <td className="px-10 py-7 text-right">
                          <div className={`text-2xl font-black tracking-tighter ${day.netProfit >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                            {formatCurrency(day.netProfit)}
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={5} className="p-24 text-center text-slate-300 uppercase font-black tracking-[0.2em] text-xs">Data laporan masih kosong</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden text-slate-900 bg-slate-50 select-none">
      <Sidebar 
        currentView={currentView} 
        setView={setView} 
        onLogout={handleLogout} 
        username={currentUser.username} 
        role={currentUser.role}
      />
      
      <div className="fixed bottom-6 left-6 z-[120] pointer-events-none hidden lg:block">
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full border shadow-lg transition-all duration-500 ${
          saveStatus === 'saved' ? 'bg-white border-slate-100 text-emerald-600' : 'bg-slate-900 border-slate-800 text-white animate-pulse'
        }`}>
          {saveStatus === 'saved' ? <CheckCircle2 size={14} /> : <Save size={14} />}
          <span className="text-[10px] font-black uppercase tracking-widest">
            {saveStatus === 'saved' ? 'Sistem Tersimpan' : 'Sedang Menyimpan...'}
          </span>
        </div>
      </div>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="lg:hidden p-2 bg-slate-900 rounded-lg text-white">
              <Store size={20} />
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Level: {currentUser.role.replace('_', ' ')}</span>
              <span className="font-bold text-slate-900">{currentUser.username}</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all font-bold text-xs uppercase tracking-wider border border-rose-100"
          >
            <LogOut size={16} />
            Keluar
          </button>
        </header>
        <div className="flex-1 overflow-hidden">{renderView()}</div>
      </main>
      
      {isPaymentModalOpen && (
        <PaymentModal 
          total={cart.reduce((sum, item) => sum + item.price * item.quantity, 0)} 
          items={cart} 
          onClose={() => setIsPaymentModalOpen(false)} 
          onConfirm={finalizeTransaction} 
          selectedMember={members.find(m => m.id === selectedMemberId)}
        />
      )}
      
      {isProductModalOpen && (
        <ProductModal 
          product={editingProduct} 
          initialBarcode={prefilledBarcode} 
          onClose={() => { setIsProductModalOpen(false); setPrefilledBarcode(''); }} 
          onSave={(p) => { 
            setProducts(prev => prev.find(x => x.id === p.id) ? prev.map(x => x.id === p.id ? p : x) : [p, ...prev]); 
            setIsProductModalOpen(false); 
          }} 
          onDelete={deleteProduct}
        />
      )}

      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200">
            <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h2 className="text-xl font-black uppercase tracking-tight">{editingExpense ? 'Edit Biaya' : 'Catat Biaya'}</h2>
                <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest mt-1">Input pengeluaran operasional</p>
              </div>
              <button onClick={() => { setIsExpenseModalOpen(false); setEditingExpense(null); }} className="p-2 hover:bg-white/10 rounded-xl transition-all"><X size={24} /></button>
            </div>
            <form onSubmit={handleAddExpense} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kategori</label>
                <select 
                  value={newExpense.category} 
                  onChange={e => setNewExpense({...newExpense, category: e.target.value as ExpenseRecord['category']})}
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 outline-none font-bold appearance-none"
                >
                  <option value="lainnya">Lain-lain</option>
                  <option value="listrik">Listrik</option>
                  <option value="air">Air</option>
                  <option value="gaji">Gaji Karyawan</option>
                  <option value="stok">Pembelian Stok</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Keterangan Pengeluaran</label>
                <input required autoFocus value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 outline-none font-bold" placeholder="Misal: Bayar Listrik, Stok Galon..." />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Jumlah Biaya (Rp)</label>
                <input type="number" required value={newExpense.amount || ''} onChange={e => setNewExpense({...newExpense, amount: parseInt(e.target.value) || 0})} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 outline-none font-bold text-2xl" placeholder="0" />
              </div>
              <button type="submit" className="w-full py-5 bg-rose-500 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-rose-500/20 hover:bg-rose-600 transition-all active:scale-95">
                {editingExpense ? 'Update Pengeluaran' : 'Simpan Pengeluaran'}
              </button>
            </form>
          </div>
        </div>
      )}

      {isMemberModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/70 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-200">
            <div className="p-8 bg-slate-900 text-white flex justify-between items-center">
              <div>
                <h2 className="text-xl font-black uppercase tracking-tight">{editingMember ? 'Edit Data Member' : 'Tambah Member Baru'}</h2>
                <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest mt-1">Registrasi Customer Loyalty</p>
              </div>
              <button onClick={() => setIsMemberModalOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-all"><X size={24} /></button>
            </div>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (editingMember) {
                  setMembers(prev => prev.map(m => 
                    m.id === editingMember.id 
                      ? { ...m, name: newMemberData.name, phone: newMemberData.phone } 
                      : m
                  ));
                } else {
                  const newMember: Member = {
                    id: `MBR-${Date.now()}`,
                    name: newMemberData.name,
                    phone: newMemberData.phone,
                    points: 0,
                    joinDate: new Date().toISOString()
                  };
                  setMembers(prev => [newMember, ...prev]);
                }
                setIsMemberModalOpen(false);
                setEditingMember(null);
              }} 
              className="p-8 space-y-6"
            >
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nama Lengkap</label>
                <input required autoFocus value={newMemberData.name} onChange={e => setNewMemberData({...newMemberData, name: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 outline-none font-bold" placeholder="Misal: Budi Santoso" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nomor Telepon / WhatsApp</label>
                <input required value={newMemberData.phone} onChange={e => setNewMemberData({...newMemberData, phone: e.target.value})} className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-slate-900 outline-none font-bold" placeholder="0812..." />
              </div>
              <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl hover:bg-black transition-all active:scale-95">
                {editingMember ? 'Simpan Perubahan' : 'Registrasi Member'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
