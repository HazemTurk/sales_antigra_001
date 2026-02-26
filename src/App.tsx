import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  FileText, 
  Plus, 
  TrendingUp, 
  Search, 
  Download, 
  Trash2, 
  Edit, 
  CheckCircle, 
  XCircle, 
  Send, 
  ArrowLeft,
  ChevronRight,
  ShoppingCart
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { DesalinationService } from "./services/desalinationService";
import { Customer, Product, Quotation, QuotationDetail, DashboardStats } from "./types";
import { format } from "date-fns";
import { jsPDF } from "jspdf";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type View = "dashboard" | "customers" | "products" | "quotations" | "create-quotation" | "view-quotation" | "store";

export default function App() {
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [selectedQuotationId, setSelectedQuotationId] = useState<number | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [s, c, p, q] = await Promise.all([
        DesalinationService.getStats(),
        DesalinationService.getCustomers(),
        DesalinationService.getProducts(),
        DesalinationService.getQuotations()
      ]);
      setStats(s);
      setCustomers(c);
      setProducts(p);
      setQuotations(q);
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  };

  const navigateTo = (view: View, id: number | null = null) => {
    setCurrentView(view);
    setSelectedQuotationId(id);
  };

  return (
    <div className="flex h-screen bg-[#E4E3E0] text-[#141414] font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#141414] flex flex-col shrink-0">
        <div className="p-6 border-bottom border-[#141414]">
          <h1 className="text-2xl font-serif italic font-bold tracking-tight">AquaFlow</h1>
          <p className="text-[10px] uppercase tracking-widest opacity-50 mt-1">Sales Pro v1.0</p>
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <NavItem 
            icon={<LayoutDashboard size={18} />} 
            label="Dashboard" 
            active={currentView === "dashboard"} 
            onClick={() => navigateTo("dashboard")} 
          />
          <NavItem 
            icon={<ShoppingCart size={18} />} 
            label="Store / POS" 
            active={currentView === "store"} 
            onClick={() => navigateTo("store")} 
          />
          <NavItem 
            icon={<Users size={18} />} 
            label="Customers" 
            active={currentView === "customers"} 
            onClick={() => navigateTo("customers")} 
          />
          <NavItem 
            icon={<Package size={18} />} 
            label="Products" 
            active={currentView === "products"} 
            onClick={() => navigateTo("products")} 
          />
          <NavItem 
            icon={<FileText size={18} />} 
            label="Quotations" 
            active={currentView === "quotations" || currentView === "create-quotation" || currentView === "view-quotation"} 
            onClick={() => navigateTo("quotations")} 
          />
        </nav>

        <div className="p-6 border-t border-[#141414]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#141414] flex items-center justify-center text-[#E4E3E0] text-xs font-bold">
              HT
            </div>
            <div>
              <p className="text-xs font-bold">Hazem Turk</p>
              <p className="text-[10px] opacity-50">Sales Manager</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-[#F8F7F4]">
        <header className="h-16 border-b border-[#141414] flex items-center justify-between px-8 bg-[#E4E3E0]/80 backdrop-blur sticky top-0 z-10">
          <h2 className="text-sm font-serif italic uppercase tracking-widest opacity-70">
            {currentView.replace("-", " ")}
          </h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 opacity-30" size={14} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-transparent border border-[#141414]/20 rounded-full py-1.5 pl-9 pr-4 text-xs focus:outline-none focus:border-[#141414] transition-colors w-64"
              />
            </div>
          </div>
        </header>

        <div className={cn("p-8", currentView === "store" && "p-0 h-[calc(100vh-64px)]")}>
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center h-64"
              >
                <div className="w-8 h-8 border-2 border-[#141414] border-t-transparent rounded-full animate-spin"></div>
              </motion.div>
            ) : (
              <motion.div
                key={currentView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className={cn(currentView === "store" && "h-full")}
              >
                {currentView === "dashboard" && <DashboardView stats={stats} />}
                {currentView === "customers" && <CustomersView customers={customers} onRefresh={loadData} />}
                {currentView === "products" && <ProductsView products={products} onRefresh={loadData} />}
                {currentView === "quotations" && <QuotationsView quotations={quotations} onNavigate={navigateTo} onRefresh={loadData} />}
                {currentView === "create-quotation" && <CreateQuotationView customers={customers} products={products} onNavigate={navigateTo} onRefresh={loadData} />}
                {currentView === "view-quotation" && selectedQuotationId && <ViewQuotationView id={selectedQuotationId} onNavigate={navigateTo} onRefresh={loadData} />}
                {currentView === "store" && <StoreView products={products} customers={customers} onRefresh={loadData} />}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all duration-200",
        active 
          ? "bg-[#141414] text-[#E4E3E0] shadow-lg" 
          : "hover:bg-[#141414]/5 text-[#141414]/70 hover:text-[#141414]"
      )}
    >
      {icon}
      <span className="font-medium">{label}</span>
      {active && <ChevronRight size={14} className="ml-auto opacity-50" />}
    </button>
  );
}

// --- Dashboard View ---
function DashboardView({ stats }: { stats: DashboardStats | null }) {
  if (!stats) return null;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total Sales" 
          value={`$${stats.totalSales.toLocaleString()}`} 
          icon={<TrendingUp size={20} />} 
          trend="+12.5%"
        />
        <StatCard 
          label="Quotations" 
          value={stats.totalQuotations.toString()} 
          icon={<FileText size={20} />} 
        />
        <StatCard 
          label="Top Product" 
          value={stats.topProducts[0]?.model || "N/A"} 
          icon={<Package size={20} />} 
          subValue={`${stats.topProducts[0]?.total_qty || 0} units sold`}
        />
        <StatCard 
          label="Active Customers" 
          value={stats.topCustomers.length.toString()} 
          icon={<Users size={20} />} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white/50 border border-[#141414]/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-serif italic text-lg">Sales Performance</h3>
            <div className="text-[10px] uppercase tracking-widest opacity-50">Last 12 Months</div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.salesByMonth}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#14141410" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#14141450' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#14141450' }} 
                />
                <Tooltip 
                  cursor={{ fill: '#14141405' }}
                  contentStyle={{ 
                    backgroundColor: '#141414', 
                    border: 'none', 
                    borderRadius: '8px',
                    color: '#E4E3E0',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="total" fill="#141414" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white/50 border border-[#141414]/10 rounded-2xl p-6">
          <h3 className="font-serif italic text-lg mb-6">Top Customers</h3>
          <div className="space-y-4">
            {stats.topCustomers.map((c, i) => (
              <div key={i} className="flex items-center justify-between group">
                <div>
                  <p className="text-sm font-bold group-hover:underline cursor-pointer">{c.name}</p>
                  <p className="text-[10px] opacity-50 uppercase tracking-widest">Revenue</p>
                </div>
                <p className="text-sm font-mono">${c.total.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, trend, subValue }: { label: string, value: string, icon: React.ReactNode, trend?: string, subValue?: string }) {
  return (
    <div className="bg-white/50 border border-[#141414]/10 rounded-2xl p-6 hover:border-[#141414]/30 transition-colors">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-[#141414] text-[#E4E3E0] rounded-lg">
          {icon}
        </div>
        {trend && (
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <p className="text-[10px] uppercase tracking-widest opacity-50 mb-1">{label}</p>
      <h4 className="text-2xl font-bold tracking-tight">{value}</h4>
      {subValue && <p className="text-[10px] opacity-50 mt-1">{subValue}</p>}
    </div>
  );
}

// --- Customers View ---
function CustomersView({ customers, onRefresh }: { customers: Customer[], onRefresh: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    contact_person: "",
    phone: "",
    email: "",
    city: "",
    country: ""
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await DesalinationService.createCustomer(newCustomer);
    setIsAdding(false);
    setNewCustomer({ name: "", contact_person: "", phone: "", email: "", city: "", country: "" });
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this customer?")) {
      await DesalinationService.deleteCustomer(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-serif italic text-2xl">Client Directory</h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-[#141414] text-[#E4E3E0] px-4 py-2 rounded-lg text-sm font-bold hover:scale-105 transition-transform"
        >
          <Plus size={16} /> Add Customer
        </button>
      </div>

      <div className="bg-white/50 border border-[#141414]/10 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#141414]/10">
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Company</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Contact</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Location</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.id} className="border-b border-[#141414]/5 hover:bg-[#141414]/5 transition-colors group">
                <td className="p-4">
                  <p className="font-bold text-sm">{c.name}</p>
                  <p className="text-xs opacity-50">{c.email}</p>
                </td>
                <td className="p-4">
                  <p className="text-sm">{c.contact_person}</p>
                  <p className="text-[10px] opacity-50">{c.phone}</p>
                </td>
                <td className="p-4">
                  <p className="text-sm">{c.city}, {c.country}</p>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 hover:bg-[#141414] hover:text-[#E4E3E0] rounded transition-colors"><Edit size={14} /></button>
                    <button onClick={() => handleDelete(c.id)} className="p-1.5 hover:bg-red-600 hover:text-white rounded transition-colors"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-[#141414]/40 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#E4E3E0] border border-[#141414] p-8 rounded-2xl w-full max-w-md shadow-2xl"
          >
            <h3 className="font-serif italic text-xl mb-6">New Customer</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <Input label="Company Name" value={newCustomer.name} onChange={v => setNewCustomer({...newCustomer, name: v})} required />
              <Input label="Contact Person" value={newCustomer.contact_person} onChange={v => setNewCustomer({...newCustomer, contact_person: v})} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Email" type="email" value={newCustomer.email} onChange={v => setNewCustomer({...newCustomer, email: v})} />
                <Input label="Phone" value={newCustomer.phone} onChange={v => setNewCustomer({...newCustomer, phone: v})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="City" value={newCustomer.city} onChange={v => setNewCustomer({...newCustomer, city: v})} />
                <Input label="Country" value={newCustomer.country} onChange={v => setNewCustomer({...newCustomer, country: v})} />
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-2 border border-[#141414] rounded-lg text-sm font-bold hover:bg-[#141414]/5">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#141414] text-[#E4E3E0] rounded-lg text-sm font-bold hover:scale-105 transition-transform">Save Client</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// --- Store View (POS) ---
function StoreView({ products, customers, onRefresh }: { products: Product[], customers: Customer[], onRefresh: () => void }) {
  const [selectedCategory, setSelectedCategory] = useState("All Menu");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<{ product: Product, quantity: number }[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<number>(0);

  const categories = ["All Menu", ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === "All Menu" || p.category === selectedCategory;
    const matchesSearch = p.model.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) return;
      setCart(cart.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(cart.map(item => {
      if (item.product.id === productId) {
        const newQty = Math.max(1, Math.min(item.product.stock, item.quantity + delta));
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.product.selling_price * item.quantity, 0);
  const tax = subtotal * 0.1;
  const discount = 0;
  const total = subtotal + tax - discount;

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return;
    if (!selectedCustomer) return alert("Please select a customer first");
    
    try {
      await DesalinationService.createQuotation(selectedCustomer, cart.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity
      })));
      alert("Order placed successfully as a Quotation!");
      setCart([]);
      onRefresh();
    } catch (error) {
      alert("Failed to place order");
    }
  };

  return (
    <div className="flex h-full">
      {/* Left Side: Products */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Categories */}
        <div className="p-6 overflow-x-auto">
          <div className="flex gap-4">
            {categories.map(cat => (
              <button 
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "flex flex-col items-start p-4 rounded-2xl border transition-all min-w-[140px]",
                  selectedCategory === cat 
                    ? "bg-white border-[#141414] shadow-lg ring-2 ring-[#141414]/5" 
                    : "bg-white/50 border-transparent hover:border-[#141414]/20"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center mb-3",
                  selectedCategory === cat ? "bg-[#141414] text-white" : "bg-[#141414]/5 text-[#141414]"
                )}>
                  {cat === "All Menu" ? <LayoutDashboard size={20} /> : <Package size={20} />}
                </div>
                <p className="text-sm font-bold">{cat}</p>
                <p className="text-[10px] opacity-50">
                  {cat === "All Menu" ? products.length : products.filter(p => p.category === cat).length} Items
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="px-6 mb-6">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search something sweet on your mind..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border-none rounded-2xl py-4 pl-6 pr-14 text-sm shadow-sm focus:ring-2 focus:ring-[#141414]/5 outline-none"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#141414]/5 rounded-xl flex items-center justify-center">
              <Search size={18} className="opacity-50" />
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <motion.div 
                layout
                key={product.id}
                onClick={() => addToCart(product)}
                className={cn(
                  "bg-white rounded-3xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer group relative overflow-hidden",
                  product.stock <= 0 && "opacity-60 grayscale"
                )}
              >
                <div className="aspect-square rounded-2xl bg-[#141414]/5 mb-4 flex items-center justify-center overflow-hidden">
                  <img 
                    src={`https://picsum.photos/seed/${product.id}/400/400`} 
                    alt={product.model}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <h4 className="font-bold text-sm mb-1">{product.model}</h4>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-widest bg-[#141414]/5 px-2 py-1 rounded-full opacity-60">
                    {product.category}
                  </span>
                  <p className="font-bold text-sm">${product.selling_price.toLocaleString()}</p>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <p className={cn(
                    "text-[10px] font-bold",
                    product.stock < 10 ? "text-red-500" : "opacity-40"
                  )}>
                    Stock: {product.stock}
                  </p>
                  {product.stock <= 0 && (
                    <span className="text-[10px] font-bold text-red-500 uppercase">Out of Stock</span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side: Cart */}
      <div className="w-96 border-l border-[#141414]/10 bg-white flex flex-col shadow-2xl z-20">
        <div className="p-6 border-b border-[#141414]/5">
          <div className="flex items-center justify-between mb-6">
            <div className="flex gap-2">
              <select 
                className="bg-[#141414]/5 border-none rounded-xl py-2 px-4 text-xs font-bold outline-none"
                value={selectedCustomer}
                onChange={e => setSelectedCustomer(parseInt(e.target.value))}
              >
                <option value="0">Select Customer</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {cart.map(item => (
              <div key={item.product.id} className="flex gap-4 group">
                <div className="w-16 h-16 rounded-xl bg-[#141414]/5 overflow-hidden shrink-0">
                  <img src={`https://picsum.photos/seed/${item.product.id}/100/100`} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{item.product.model}</p>
                  <p className="text-xs opacity-50 mb-2">${item.product.selling_price.toLocaleString()}</p>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => updateQuantity(item.product.id, -1)}
                      className="w-6 h-6 rounded-lg border border-[#141414]/10 flex items-center justify-center hover:bg-[#141414] hover:text-white transition-colors"
                    >
                      -
                    </button>
                    <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.product.id, 1)}
                      className="w-6 h-6 rounded-lg border border-[#141414]/10 flex items-center justify-center hover:bg-[#141414] hover:text-white transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="text-right flex flex-col justify-between">
                  <button onClick={() => removeFromCart(item.product.id)} className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={14} />
                  </button>
                  <p className="text-sm font-bold">${(item.product.selling_price * item.quantity).toLocaleString()}</p>
                </div>
              </div>
            ))}
            {cart.length === 0 && (
              <div className="text-center py-12 opacity-30">
                <ShoppingCart size={48} className="mx-auto mb-4" />
                <p className="text-sm">Your cart is empty</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 mt-auto space-y-4 bg-[#F8F7F4]/50">
          <div className="flex justify-between text-sm opacity-50">
            <span>Subtotal</span>
            <span>${subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm opacity-50">
            <span>Tax (10%)</span>
            <span>${tax.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm text-emerald-600">
            <span>Discount</span>
            <span>-${discount.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-xl font-bold pt-4 border-t border-[#141414]/10">
            <span>TOTAL</span>
            <span>${total.toLocaleString()}</span>
          </div>
          
          <div className="flex gap-3 pt-4">
            <button className="flex-1 bg-emerald-100 text-emerald-600 py-4 rounded-2xl text-sm font-bold flex items-center justify-center gap-2">
              <CheckCircle size={18} /> Promo Applied
            </button>
            <button className="flex-1 bg-blue-100 text-blue-600 py-4 rounded-2xl text-sm font-bold">
              QRIS
            </button>
          </div>
          
          <button 
            onClick={handlePlaceOrder}
            disabled={cart.length === 0}
            className="w-full bg-[#141414] text-white py-5 rounded-2xl text-lg font-bold hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:hover:scale-100"
          >
            Place Order
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Products View ---
function ProductsView({ products, onRefresh }: { products: Product[], onRefresh: () => void }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newProduct, setNewProduct] = useState({
    category: "",
    model: "",
    cost_price: 0,
    selling_price: 0,
    stock: 0,
    specifications: ""
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await DesalinationService.createProduct(newProduct);
    setIsAdding(false);
    setNewProduct({ category: "", model: "", cost_price: 0, selling_price: 0, stock: 0, specifications: "" });
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this product?")) {
      await DesalinationService.deleteProduct(id);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-serif italic text-2xl">Inventory Catalog</h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-[#141414] text-[#E4E3E0] px-4 py-2 rounded-lg text-sm font-bold hover:scale-105 transition-transform"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="bg-white/50 border border-[#141414]/10 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#141414]/10">
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Category</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Model</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50 text-right">Stock</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50 text-right">Cost</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50 text-right">Price</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50 text-right">Profit</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} className="border-b border-[#141414]/5 hover:bg-[#141414]/5 transition-colors group">
                <td className="p-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest bg-[#141414]/10 px-2 py-1 rounded">
                    {p.category}
                  </span>
                </td>
                <td className="p-4">
                  <p className="font-bold text-sm">{p.model}</p>
                  <p className="text-[10px] opacity-50 line-clamp-1">{p.specifications}</p>
                </td>
                <td className="p-4 text-right">
                  <span className={cn(
                    "font-mono text-sm font-bold",
                    p.stock < 10 ? "text-red-500" : "text-[#141414]"
                  )}>
                    {p.stock}
                  </span>
                </td>
                <td className="p-4 text-right font-mono text-xs opacity-50">${p.cost_price.toLocaleString()}</td>
                <td className="p-4 text-right font-mono text-sm font-bold">${p.selling_price.toLocaleString()}</td>
                <td className="p-4 text-right font-mono text-xs text-emerald-600 font-bold">
                  +${(p.selling_price - p.cost_price).toLocaleString()}
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 hover:bg-[#141414] hover:text-[#E4E3E0] rounded transition-colors"><Edit size={14} /></button>
                    <button onClick={() => handleDelete(p.id)} className="p-1.5 hover:bg-red-600 hover:text-white rounded transition-colors"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-[#141414]/40 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#E4E3E0] border border-[#141414] p-8 rounded-2xl w-full max-w-md shadow-2xl"
          >
            <h3 className="font-serif italic text-xl mb-6">New Product</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <Input label="Category" value={newProduct.category} onChange={v => setNewProduct({...newProduct, category: v})} required placeholder="e.g. RO Membrane" />
              <Input label="Model Name" value={newProduct.model} onChange={v => setNewProduct({...newProduct, model: v})} required />
              <div className="grid grid-cols-3 gap-4">
                <Input label="Cost ($)" type="number" value={newProduct.cost_price.toString()} onChange={v => setNewProduct({...newProduct, cost_price: parseFloat(v) || 0})} />
                <Input label="Price ($)" type="number" value={newProduct.selling_price.toString()} onChange={v => setNewProduct({...newProduct, selling_price: parseFloat(v) || 0})} />
                <Input label="Stock" type="number" value={newProduct.stock.toString()} onChange={v => setNewProduct({...newProduct, stock: parseInt(v) || 0})} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest opacity-50 font-bold">Specifications</label>
                <textarea 
                  value={newProduct.specifications}
                  onChange={e => setNewProduct({...newProduct, specifications: e.target.value})}
                  className="w-full bg-transparent border border-[#141414]/20 rounded-lg p-3 text-sm focus:outline-none focus:border-[#141414] min-h-[100px]"
                />
              </div>
              <div className="flex gap-3 mt-8">
                <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-2 border border-[#141414] rounded-lg text-sm font-bold hover:bg-[#141414]/5">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-[#141414] text-[#E4E3E0] rounded-lg text-sm font-bold hover:scale-105 transition-transform">Add to Catalog</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

// --- Quotations View ---
function QuotationsView({ quotations, onNavigate, onRefresh }: { quotations: Quotation[], onNavigate: (v: View, id?: number) => void, onRefresh: () => void }) {
  const getStatusColor = (status: Quotation["status"]) => {
    switch (status) {
      case "Draft": return "bg-gray-100 text-gray-600";
      case "Sent": return "bg-blue-100 text-blue-600";
      case "Approved": return "bg-emerald-100 text-emerald-600";
      case "Rejected": return "bg-red-100 text-red-600";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-serif italic text-2xl">Sales Quotations</h3>
        <button 
          onClick={() => onNavigate("create-quotation")}
          className="flex items-center gap-2 bg-[#141414] text-[#E4E3E0] px-4 py-2 rounded-lg text-sm font-bold hover:scale-105 transition-transform"
        >
          <Plus size={16} /> New Quotation
        </button>
      </div>

      <div className="bg-white/50 border border-[#141414]/10 rounded-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#141414]/10">
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Ref #</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Customer</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Date</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Status</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50 text-right">Total</th>
              <th className="p-4 text-[10px] uppercase tracking-widest opacity-50">Actions</th>
            </tr>
          </thead>
          <tbody>
            {quotations.map(q => (
              <tr key={q.id} className="border-b border-[#141414]/5 hover:bg-[#141414]/5 transition-colors group">
                <td className="p-4 font-mono text-xs">QTN-{q.id.toString().padStart(4, '0')}</td>
                <td className="p-4 font-bold text-sm">{q.customer_name}</td>
                <td className="p-4 text-xs opacity-50">{format(new Date(q.created_at), 'MMM dd, yyyy')}</td>
                <td className="p-4">
                  <span className={cn("text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded", getStatusColor(q.status))}>
                    {q.status}
                  </span>
                </td>
                <td className="p-4 text-right font-mono text-sm font-bold">${q.total_amount.toLocaleString()}</td>
                <td className="p-4">
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => onNavigate("view-quotation", q.id)} className="p-1.5 hover:bg-[#141414] hover:text-[#E4E3E0] rounded transition-colors"><ChevronRight size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- Create Quotation View ---
function CreateQuotationView({ customers, products, onNavigate, onRefresh }: { customers: Customer[], products: Product[], onNavigate: (v: View) => void, onRefresh: () => void }) {
  const [customerId, setCustomerId] = useState<number>(0);
  const [items, setItems] = useState<{ product_id: number; quantity: number }[]>([]);

  const addItem = () => {
    setItems([...items, { product_id: products[0]?.id || 0, quantity: 1 }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: "product_id" | "quantity", value: number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || items.length === 0) return alert("Please select a customer and add items");
    
    await DesalinationService.createQuotation(customerId, items);
    onRefresh();
    onNavigate("quotations");
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => {
      const product = products.find(p => p.id === item.product_id);
      return sum + (product ? product.selling_price * item.quantity : 0);
    }, 0);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={() => onNavigate("quotations")} className="p-2 hover:bg-[#141414]/5 rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h3 className="font-serif italic text-2xl">Create Quotation</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white/50 border border-[#141414]/10 rounded-2xl p-6">
          <label className="text-[10px] uppercase tracking-widest opacity-50 font-bold block mb-2">Select Customer</label>
          <select 
            value={customerId}
            onChange={e => setCustomerId(parseInt(e.target.value))}
            className="w-full bg-transparent border border-[#141414]/20 rounded-lg p-3 text-sm focus:outline-none focus:border-[#141414]"
            required
          >
            <option value="">Choose a client...</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="bg-white/50 border border-[#141414]/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-bold uppercase tracking-widest opacity-50">Line Items</h4>
            <button type="button" onClick={addItem} className="text-xs font-bold flex items-center gap-1 hover:underline">
              <Plus size={14} /> Add Product
            </button>
          </div>

          {items.map((item, index) => (
            <div key={index} className="flex gap-4 items-end animate-in fade-in slide-in-from-top-2">
              <div className="flex-1 space-y-1">
                <label className="text-[10px] uppercase tracking-widest opacity-50 font-bold">Product</label>
                <select 
                  value={item.product_id}
                  onChange={e => updateItem(index, "product_id", parseInt(e.target.value))}
                  className="w-full bg-transparent border border-[#141414]/20 rounded-lg p-2 text-sm focus:outline-none focus:border-[#141414]"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.model} (${p.selling_price})</option>
                  ))}
                </select>
              </div>
              <div className="w-24 space-y-1">
                <label className="text-[10px] uppercase tracking-widest opacity-50 font-bold">Qty</label>
                <input 
                  type="number" 
                  min="1"
                  value={item.quantity}
                  onChange={e => updateItem(index, "quantity", parseInt(e.target.value) || 1)}
                  className="w-full bg-transparent border border-[#141414]/20 rounded-lg p-2 text-sm focus:outline-none focus:border-[#141414]"
                />
              </div>
              <div className="w-32 space-y-1">
                <label className="text-[10px] uppercase tracking-widest opacity-50 font-bold">Subtotal</label>
                <div className="p-2 text-sm font-mono opacity-50">
                  ${((products.find(p => p.id === item.product_id)?.selling_price || 0) * item.quantity).toLocaleString()}
                </div>
              </div>
              <button type="button" onClick={() => removeItem(index)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          ))}

          {items.length === 0 && (
            <div className="text-center py-12 border-2 border-dashed border-[#141414]/10 rounded-xl">
              <p className="text-sm opacity-50">No items added yet. Click "Add Product" to start.</p>
            </div>
          )}

          <div className="border-t border-[#141414]/10 pt-6 flex justify-between items-center">
            <div>
              <p className="text-[10px] uppercase tracking-widest opacity-50">Estimated Total</p>
              <h4 className="text-3xl font-bold tracking-tight">${calculateTotal().toLocaleString()}</h4>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => onNavigate("quotations")} className="px-6 py-2 border border-[#141414] rounded-lg text-sm font-bold hover:bg-[#141414]/5">Discard</button>
              <button type="submit" className="px-8 py-2 bg-[#141414] text-[#E4E3E0] rounded-lg text-sm font-bold hover:scale-105 transition-transform">Create Draft</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

// --- View Quotation View ---
function ViewQuotationView({ id, onNavigate, onRefresh }: { id: number, onNavigate: (v: View) => void, onRefresh: () => void }) {
  const [quotation, setQuotation] = useState<QuotationDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuotation();
  }, [id]);

  const loadQuotation = async () => {
    setLoading(true);
    const q = await DesalinationService.getQuotation(id);
    setQuotation(q);
    setLoading(false);
  };

  const updateStatus = async (status: Quotation["status"]) => {
    await DesalinationService.updateQuotationStatus(id, status);
    loadQuotation();
    onRefresh();
  };

  const exportPDF = () => {
    if (!quotation) return;
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.text("AQUAFLOW SALES PRO", 20, 20);
    doc.setFontSize(10);
    doc.text("Water Desalination Equipment Specialists", 20, 28);
    
    doc.line(20, 35, 190, 35);
    
    // Info
    doc.setFontSize(12);
    doc.text(`QUOTATION: QTN-${quotation.id.toString().padStart(4, '0')}`, 20, 45);
    doc.text(`DATE: ${format(new Date(quotation.created_at), 'MMM dd, yyyy')}`, 20, 52);
    
    doc.text("BILL TO:", 120, 45);
    doc.setFontSize(10);
    doc.text(quotation.customer_name, 120, 52);
    doc.text(quotation.customer_email, 120, 57);
    doc.text(`${quotation.customer_city}, ${quotation.customer_country}`, 120, 62);
    
    // Table
    let y = 80;
    doc.setFontSize(10);
    doc.text("Description", 20, y);
    doc.text("Qty", 120, y);
    doc.text("Unit Price", 140, y);
    doc.text("Total", 170, y);
    doc.line(20, y + 2, 190, y + 2);
    
    y += 10;
    quotation.items.forEach(item => {
      doc.text(`${item.product_category}: ${item.product_model}`, 20, y);
      doc.text(item.quantity.toString(), 120, y);
      doc.text(`$${item.unit_price.toLocaleString()}`, 140, y);
      doc.text(`$${item.subtotal.toLocaleString()}`, 170, y);
      y += 8;
    });
    
    doc.line(20, y, 190, y);
    y += 10;
    doc.setFontSize(14);
    doc.text(`GRAND TOTAL: $${quotation.total_amount.toLocaleString()}`, 130, y);
    
    doc.save(`Quotation_QTN_${quotation.id}.pdf`);
  };

  if (loading || !quotation) return <div className="flex justify-center p-12"><div className="w-8 h-8 border-2 border-[#141414] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => onNavigate("quotations")} className="p-2 hover:bg-[#141414]/5 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h3 className="font-serif italic text-2xl">Quotation QTN-{quotation.id.toString().padStart(4, '0')}</h3>
            <p className="text-xs opacity-50">Created on {format(new Date(quotation.created_at), 'MMMM dd, yyyy')}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={exportPDF} className="flex items-center gap-2 px-4 py-2 border border-[#141414] rounded-lg text-sm font-bold hover:bg-[#141414]/5">
            <Download size={16} /> Export PDF
          </button>
          {quotation.status === "Draft" && (
            <button onClick={() => updateStatus("Sent")} className="flex items-center gap-2 px-4 py-2 bg-[#141414] text-[#E4E3E0] rounded-lg text-sm font-bold hover:scale-105 transition-transform">
              <Send size={16} /> Mark as Sent
            </button>
          )}
          {quotation.status === "Sent" && (
            <>
              <button onClick={() => updateStatus("Rejected")} className="flex items-center gap-2 px-4 py-2 border border-red-600 text-red-600 rounded-lg text-sm font-bold hover:bg-red-50">
                <XCircle size={16} /> Reject
              </button>
              <button onClick={() => updateStatus("Approved")} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-bold hover:scale-105 transition-transform">
                <CheckCircle size={16} /> Approve
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white border border-[#141414]/10 rounded-2xl p-8 shadow-sm">
            <div className="flex justify-between mb-12">
              <div>
                <h1 className="text-3xl font-serif italic font-bold">AquaFlow</h1>
                <p className="text-xs opacity-50">Water Desalination Equipment Specialists</p>
              </div>
              <div className="text-right">
                <span className={cn("text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full", 
                  quotation.status === "Approved" ? "bg-emerald-100 text-emerald-600" : "bg-gray-100 text-gray-600"
                )}>
                  {quotation.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-12 mb-12">
              <div>
                <h4 className="text-[10px] uppercase tracking-widest opacity-50 font-bold mb-2">Customer Info</h4>
                <p className="font-bold">{quotation.customer_name}</p>
                <p className="text-sm opacity-70">{quotation.customer_email}</p>
                <p className="text-sm opacity-70">{quotation.customer_phone}</p>
                <p className="text-sm opacity-70">{quotation.customer_city}, {quotation.customer_country}</p>
              </div>
              <div className="text-right">
                <h4 className="text-[10px] uppercase tracking-widest opacity-50 font-bold mb-2">Quotation Details</h4>
                <p className="text-sm">Reference: <span className="font-mono">QTN-{quotation.id.toString().padStart(4, '0')}</span></p>
                <p className="text-sm">Date: {format(new Date(quotation.created_at), 'MMM dd, yyyy')}</p>
                <p className="text-sm">Currency: USD</p>
              </div>
            </div>

            <table className="w-full text-left border-collapse mb-12">
              <thead>
                <tr className="border-b border-[#141414]/10">
                  <th className="py-4 text-[10px] uppercase tracking-widest opacity-50">Description</th>
                  <th className="py-4 text-[10px] uppercase tracking-widest opacity-50 text-center">Qty</th>
                  <th className="py-4 text-[10px] uppercase tracking-widest opacity-50 text-right">Unit Price</th>
                  <th className="py-4 text-[10px] uppercase tracking-widest opacity-50 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {quotation.items.map(item => (
                  <tr key={item.id} className="border-b border-[#141414]/5">
                    <td className="py-4">
                      <p className="font-bold text-sm">{item.product_model}</p>
                      <p className="text-[10px] opacity-50 uppercase tracking-widest">{item.product_category}</p>
                    </td>
                    <td className="py-4 text-center text-sm">{item.quantity}</td>
                    <td className="py-4 text-right font-mono text-sm">${item.unit_price.toLocaleString()}</td>
                    <td className="py-4 text-right font-mono text-sm font-bold">${item.subtotal.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between text-sm opacity-50">
                  <span>Subtotal</span>
                  <span>${quotation.total_amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm opacity-50">
                  <span>Tax (0%)</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between text-lg font-bold border-t border-[#141414] pt-2 mt-2">
                  <span>Grand Total</span>
                  <span>${quotation.total_amount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white/50 border border-[#141414]/10 rounded-2xl p-6">
            <h4 className="text-[10px] uppercase tracking-widest opacity-50 font-bold mb-4">Internal Profit Analysis</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm opacity-70">Total Cost</span>
                <span className="font-mono text-sm">${(quotation.total_amount - quotation.total_profit).toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm opacity-70">Gross Profit</span>
                <span className="font-mono text-sm text-emerald-600 font-bold">+${quotation.total_profit.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm opacity-70">Margin</span>
                <span className="font-mono text-sm font-bold">{((quotation.total_profit / quotation.total_amount) * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="bg-white/50 border border-[#141414]/10 rounded-2xl p-6">
            <h4 className="text-[10px] uppercase tracking-widest opacity-50 font-bold mb-4">Timeline</h4>
            <div className="space-y-6 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-[#141414]/10">
              <TimelineItem icon={<Plus size={10} />} label="Quotation Created" date={format(new Date(quotation.created_at), 'MMM dd, HH:mm')} />
              {quotation.status !== "Draft" && <TimelineItem icon={<Send size={10} />} label="Sent to Customer" date="Automated" />}
              {quotation.status === "Approved" && <TimelineItem icon={<CheckCircle size={10} />} label="Approved" date="Just now" active />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TimelineItem({ icon, label, date, active }: { icon: React.ReactNode, label: string, date: string, active?: boolean }) {
  return (
    <div className="flex items-start gap-4 relative z-10">
      <div className={cn("w-4 h-4 rounded-full flex items-center justify-center border border-[#141414] bg-[#E4E3E0]", active && "bg-[#141414] text-[#E4E3E0]")}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-bold">{label}</p>
        <p className="text-[10px] opacity-50">{date}</p>
      </div>
    </div>
  );
}

function Input({ label, type = "text", value, onChange, required, placeholder }: { label: string, type?: string, value: string, onChange: (v: string) => void, required?: boolean, placeholder?: string }) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] uppercase tracking-widest opacity-50 font-bold">{label}</label>
      <input 
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="w-full bg-transparent border border-[#141414]/20 rounded-lg p-2 text-sm focus:outline-none focus:border-[#141414] transition-colors"
      />
    </div>
  );
}
