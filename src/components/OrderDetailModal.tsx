import { Order } from '../types';
import { X, Printer } from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';

interface Props {
  order: Order;
  onClose: () => void;
  onUpdateStatus?: (id: number, status: string) => void;
  onPrint?: (id: number) => void;
  loading?: boolean;
}

export default function OrderDetailModal({ order, onClose, onUpdateStatus, onPrint, loading }: Props) {
  const [newStatus, setNewStatus] = useState<Order['status']>(order.status);
  const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-white">{order.order_number}</h2>
            <p className="text-sm text-slate-400">{new Date(order.created_at).toLocaleString()}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-5 space-y-4">
          {order.customer_name && (
            <div className="bg-slate-800 rounded-lg p-3">
              <p className="text-xs text-slate-400">Customer</p>
              <p className="text-sm font-medium text-white">{order.customer_name}</p>
              {order.customer_phone && <p className="text-sm text-slate-400">{order.customer_phone}</p>}
            </div>
          )}

          <div>
            <h3 className="text-sm font-medium text-slate-400 mb-2">Items</h3>
            <div className="space-y-2">
              {order.items?.map(item => (
                <div key={item.id} className="flex justify-between items-center py-2 border-b border-slate-800 last:border-0">
                  <div>
                    <p className="text-sm text-white">{item.product?.name}</p>
                    <p className="text-xs text-slate-400">{fmt(item.unit_price)} × {item.quantity}</p>
                  </div>
                  <span className="text-sm font-medium text-white">{fmt(item.subtotal)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-800 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm text-slate-400"><span>Subtotal</span><span>{fmt(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-sm text-emerald-400"><span>Discount</span><span>-{fmt(order.discount)}</span></div>}
            <div className="flex justify-between text-sm text-slate-400"><span>Tax</span><span>{fmt(order.tax)}</span></div>
            <div className="flex justify-between font-bold text-white pt-2 border-t border-slate-700">
              <span>Total</span><span>{fmt(order.total)}</span>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-1 bg-slate-800 rounded-lg p-3">
              <p className="text-xs text-slate-400">Payment</p>
              <p className="text-sm font-medium text-white capitalize">{order.payment_method}</p>
            </div>
            <div className="flex-1 bg-slate-800 rounded-lg p-3">
              <p className="text-xs text-slate-400">Status</p>
              <div className="flex items-center gap-2">
                <p className={clsx('text-sm font-medium capitalize', {
                  'text-emerald-400': order.status === 'completed',
                  'text-amber-400':   order.status === 'pending',
                  'text-red-400':     order.status === 'cancelled',
                })}>{order.status}</p>
                <select value={newStatus} onChange={e => setNewStatus(e.target.value as Order['status'])} className="ml-auto bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm text-white">
                  <option value="pending">pending</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                  <option value="refunded">refunded</option>
                </select>
              </div>
            </div>
            <div className="flex-1 bg-slate-800 rounded-lg p-3">
              <p className="text-xs text-slate-400">Cashier</p>
              <p className="text-sm font-medium text-white">{order.user?.name ?? '—'}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => onPrint?.(order.id)}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-lg text-sm font-medium transition flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" /> Print
            </button>
            <button
              onClick={() => onUpdateStatus?.(order.id, newStatus)}
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition"
            >
              {loading ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
