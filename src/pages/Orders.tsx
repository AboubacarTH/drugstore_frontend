import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Order, PaginatedResponse } from '../types';
import { Search, ChevronLeft, ChevronRight, Eye, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import OrderDetailModal from '../components/OrderDetailModal';

function NewOrderButton() {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate('/pos')}
      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-lg transition"
    >
      <Plus className="w-4 h-4" /> New Order
    </button>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState<PaginatedResponse<Order> | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Order | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params: any = { page, per_page: 15 };
      if (search) params.search = search;
      if (status) params.status = status;
      const { data } = await api.get('/orders', { params });
      setOrders(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [page, search, status]);

  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
  const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const fetchOrder = async (id: number) => {
    setDetailLoading(true);
    try {
      const { data } = await api.get<Order>(`/orders/${id}`);
      setSelected(data);
    } catch (err: any) {
      // show error
    } finally {
      setDetailLoading(false);
    }
  };

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      const { data } = await api.patch(`/orders/${id}/status`, { status: newStatus });
      setSelected(data);
      toast.success('Order status updated');
      fetchOrders();
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Failed to update status');
    }
  };

  const printReceipt = async (id: number) => {
    try {
      const { data } = await api.get(`/orders/${id}/receipt`);
      const w = window.open('', '_blank');
      if (!w) return;
      const html = `<!doctype html><html><head><meta charset="utf-8"><title>Receipt ${data.order_number}</title><style>body{font-family:Arial,Helvetica,sans-serif;padding:20px;color:#111}h1{font-size:18px}table{width:100%;border-collapse:collapse}td,th{padding:6px;border-bottom:1px solid #ddd}</style></head><body><h1>Receipt — ${data.order_number}</h1><p>${new Date(data.created_at).toLocaleString()}</p><div><strong>Customer:</strong> ${data.customer_name ?? 'Walk-in'}</div><br/><table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead><tbody>${(data.items||[]).map((it:any)=>`<tr><td>${it.product?.name}</td><td>${it.quantity}</td><td>${fmt(it.unit_price)}</td><td>${fmt(it.subtotal)}</td></tr>`).join('')}</tbody></table><div style="margin-top:10px"><div>Subtotal: ${fmt(data.subtotal)}</div><div>Tax: ${fmt(data.tax)}</div><div><strong>Total: ${fmt(data.total)}</strong></div></div><script>window.print()</script></body></html>`;
      w.document.write(html);
      w.document.close();
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Failed to fetch receipt');
    }
  };

  const statusColor = (s: string) => ({
    completed: 'bg-emerald-900/40 text-emerald-400',
    pending:   'bg-amber-900/40 text-amber-400',
    cancelled: 'bg-red-900/40 text-red-400',
    refunded:  'bg-slate-700 text-slate-300',
  }[s] ?? 'bg-slate-700 text-slate-300');

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Orders</h1>
          <p className="text-slate-400 text-sm mt-0.5">{orders?.total ?? 0} total orders</p>
        </div>
        <NewOrderButton />
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search order number..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>
        <select
          value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}
          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              {['Order', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date', ''].map(h => (
                <th key={h} className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr><td colSpan={8} className="text-center py-12 text-slate-500">Loading...</td></tr>
            ) : orders?.data.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-12 text-slate-500">No orders found</td></tr>
            ) : orders?.data.map(o => (
              <tr key={o.id} className="hover:bg-slate-800/40 transition">
                <td className="px-5 py-3.5">
                  <span className="text-sm font-medium text-blue-400">{o.order_number}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-sm text-slate-300">{o.customer_name ?? 'Walk-in'}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-sm text-slate-400">{o.items?.length ?? '—'}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-sm font-semibold text-white">{fmt(o.total)}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-sm text-slate-300 capitalize">{o.payment_method}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={clsx('text-xs px-2 py-1 rounded-full', statusColor(o.status))}>
                    {o.status}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-xs text-slate-400">{fmtDate(o.created_at)}</span>
                </td>
                <td className="px-5 py-3.5">
                  <button onClick={() => fetchOrder(o.id)} className="text-slate-400 hover:text-white transition p-1.5 rounded hover:bg-slate-700">
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders && orders.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-slate-800">
            <p className="text-sm text-slate-400">Page {orders.current_page} of {orders.last_page}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-1.5 rounded text-slate-400 hover:text-white disabled:opacity-30 hover:bg-slate-800 transition">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={() => setPage(p => Math.min(orders.last_page, p + 1))} disabled={page === orders.last_page} className="p-1.5 rounded text-slate-400 hover:text-white disabled:opacity-30 hover:bg-slate-800 transition">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <OrderDetailModal
          order={selected}
          onClose={() => setSelected(null)}
          onUpdateStatus={(id, s) => updateStatus(id, s)}
          onPrint={(id) => printReceipt(id)}
          loading={detailLoading}
        />
      )}
    </div>
  );
}
