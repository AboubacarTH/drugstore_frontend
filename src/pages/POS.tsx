import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Product, Category } from '../types';
import toast from 'react-hot-toast';
import { Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Banknote, Shield } from 'lucide-react';
import clsx from 'clsx';

interface CartItem { product: Product; qty: number }

export default function POS() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [payment, setPayment] = useState<'cash' | 'card' | 'insurance'>('cash');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<any>(null);

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data));
  }, []);

  useEffect(() => {
    const params: any = { per_page: 50 };
    if (search) params.search = search;
    if (catFilter) params.category_id = catFilter;
    api.get('/products', { params }).then(r => setProducts(r.data.data));
  }, [search, catFilter]);

  const addToCart = (product: Product) => {
    if (product.stock_quantity === 0) { toast.error('Out of stock'); return; }
    setCart(c => {
      const existing = c.find(i => i.product.id === product.id);
      if (existing) {
        if (existing.qty >= product.stock_quantity) { toast.error('Max stock reached'); return c; }
        return c.map(i => i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...c, { product, qty: 1 }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart(c => c.map(i => {
      if (i.product.id !== id) return i;
      const newQty = i.qty + delta;
      if (newQty <= 0) return null!;
      if (newQty > i.product.stock_quantity) { toast.error('Insufficient stock'); return i; }
      return { ...i, qty: newQty };
    }).filter(Boolean));
  };

  const subtotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  const tax = (subtotal - discount) * 0.09;
  const total = subtotal - discount + tax;
  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  const placeOrder = async () => {
    if (cart.length === 0) { toast.error('Cart is empty'); return; }
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        items: cart.map(i => ({ product_id: i.product.id, quantity: i.qty })),
        payment_method: payment,
        discount,
        customer_name: customerName || undefined,
        customer_phone: customerPhone || undefined,
        notes: notes || undefined,
      });
      setReceiptOrder(data);
      setCart([]);
      setDiscount(0);
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
      toast.success('Order placed!');
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (receiptOrder) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-600/20 border border-emerald-600/30 rounded-full flex items-center justify-center mx-auto">
            <span className="text-3xl">✓</span>
          </div>
          <h2 className="text-xl font-bold text-white">Order Complete!</h2>
          <p className="text-slate-400">{receiptOrder.order_number}</p>

          <div className="bg-slate-800 rounded-xl p-4 text-left space-y-2">
            {receiptOrder.items?.map((item: any) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-slate-300">{item.product?.name} ×{item.quantity}</span>
                <span className="text-white">{fmt(item.subtotal)}</span>
              </div>
            ))}
            <div className="border-t border-slate-700 pt-2 mt-2 space-y-1">
              <div className="flex justify-between text-sm text-slate-400"><span>Subtotal</span><span>{fmt(receiptOrder.subtotal)}</span></div>
              <div className="flex justify-between text-sm text-slate-400"><span>Tax (9%)</span><span>{fmt(receiptOrder.tax)}</span></div>
              <div className="flex justify-between font-bold text-white"><span>Total</span><span>{fmt(receiptOrder.total)}</span></div>
            </div>
          </div>

          <button
            onClick={() => setReceiptOrder(null)}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-medium transition"
          >
            New Sale
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-5">
      {/* Products */}
      <div className="flex-1 flex flex-col min-w-0 space-y-4">
        <h1 className="text-xl font-bold text-white">Point of Sale</h1>

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search or scan barcode..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <select
            value={catFilter} onChange={e => setCatFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>

        <div className="overflow-y-auto flex-1 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 content-start">
          {products.map(p => (
            <button
              key={p.id}
              onClick={() => addToCart(p)}
              disabled={p.stock_quantity === 0 || !p.is_active}
              className={clsx(
                'bg-slate-900 border rounded-xl p-4 text-left transition hover:border-blue-500 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed',
                'border-slate-800 flex flex-col items-start min-h-[7rem]'
              )}
            >
              <div className="w-12 h-12 bg-blue-900/40 rounded-lg flex items-center justify-center mb-3">
                <span className="text-xl">💊</span>
              </div>
              <p className="text-base font-medium text-white truncate">{p.name}</p>
              <p className="text-sm text-slate-400 mt-1">{p.unit} · {fmt(p.price)}</p>
              <p className={clsx('text-sm mt-2', p.stock_quantity <= p.reorder_level ? 'text-red-400' : 'text-slate-500')}>
                {p.stock_quantity} left
              </p>
              {p.requires_prescription && (
                <span className="text-sm text-purple-400 mt-1">Rx</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Cart */}
      <div className="w-80 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl flex-shrink-0">
        <div className="p-4 border-b border-slate-800 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-blue-400" />
          <h2 className="font-semibold text-white">Cart</h2>
          <span className="ml-auto text-sm text-slate-400">{cart.length} items</span>
        </div>

        <div className="overflow-y-auto p-3 space-y-2 min-h-32">
          {cart.length === 0 && (
            <p className="text-slate-500 text-sm text-center py-8">Add products from the left</p>
          )}
          {cart.map(({ product: p, qty }) => (
            <div key={p.id} className="flex items-center gap-3 bg-slate-800/50 rounded-lg p-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{p.name}</p>
                <p className="text-xs text-slate-400">{fmt(p.price)} each</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateQty(p.id, -1)} className="w-8 h-8 bg-slate-700 hover:bg-slate-600 rounded text-white flex items-center justify-center transition">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-medium text-white w-8 text-center">{qty}</span>
                <button onClick={() => updateQty(p.id, 1)} className="w-8 h-8 bg-slate-700 hover:bg-slate-600 rounded text-white flex items-center justify-center transition">
                  <Plus className="w-4 h-4" />
                </button>
                <button onClick={() => setCart(c => c.filter(i => i.product.id !== p.id))} className="w-8 h-8 text-slate-500 hover:text-red-400 flex items-center justify-center transition ml-2">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 space-y-3 border-t border-slate-800">
          <input
            value={customerName} onChange={e => setCustomerName(e.target.value)}
            placeholder="Customer name (optional)"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
          <input
            value={customerPhone} onChange={e => setCustomerPhone(e.target.value)}
            placeholder="Customer phone (optional)"
            className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
          <textarea
            value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Notes (optional)"
            rows={2}
            className="w-full mt-2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
          />
          <div className="flex gap-2">
            <input
              type="number" min="0" value={discount} onChange={e => setDiscount(Number(e.target.value))}
              placeholder="Discount"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Payment method */}
          <div className="grid grid-cols-3 gap-1">
            {([['cash', Banknote], ['card', CreditCard], ['insurance', Shield]] as const).map(([val, Icon]) => (
              <button
                key={val}
                onClick={() => setPayment(val)}
                className={clsx(
                  'flex flex-col items-center gap-1 py-2 rounded-lg text-xs font-medium transition border',
                  payment === val
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500'
                )}
              >
                <Icon className="w-4 h-4" />
                {val}
              </button>
            ))}
          </div>

          {/* Summary */}
          <div className="space-y-1 text-sm">
            <div className="flex justify-between text-slate-400"><span>Subtotal</span><span>{fmt(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-400"><span>Discount</span><span>-{fmt(discount)}</span></div>}
            <div className="flex justify-between text-slate-400"><span>Tax (9%)</span><span>{fmt(tax)}</span></div>
            <div className="flex justify-between font-bold text-white text-base pt-1 border-t border-slate-800 mt-1">
              <span>Total</span><span>{fmt(total)}</span>
            </div>
          </div>

          <button
            onClick={placeOrder}
            disabled={placing || cart.length === 0}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition text-sm"
          >
            {placing ? 'Processing...' : `Charge ${fmt(total)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
