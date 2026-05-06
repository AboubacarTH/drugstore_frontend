import { useEffect, useState } from 'react';
import api from '../lib/api';
import { DashboardStats, Order, Product } from '../types';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import {
  Package, TrendingUp, ShoppingBag, AlertTriangle,
  DollarSign, Clock, Users, Calendar
} from 'lucide-react';
import clsx from 'clsx';

const StatCard = ({
  label, value, icon: Icon, color, sub
}: { label: string; value: string | number; icon: any; color: string; sub?: string }) => (
  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-slate-400 text-sm">{label}</p>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
        {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
      </div>
      <div className={clsx('w-10 h-10 rounded-lg flex items-center justify-center', color)}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [lowStock, setLowStock] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/recent-orders'),
      api.get('/dashboard/low-stock'),
    ]).then(([statsRes, ordersRes, stockRes]) => {
      setStats(statsRes.data);
      setRecentOrders(ordersRes.data);
      setLowStock(stockRes.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Overview of your pharmacy operations</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Today's Sales"    value={fmt(stats?.today_sales ?? 0)}    icon={DollarSign}  color="bg-blue-600"   sub={`${stats?.today_orders} orders`} />
        <StatCard label="Monthly Revenue"  value={fmt(stats?.monthly_revenue ?? 0)} icon={TrendingUp}  color="bg-emerald-600" />
        <StatCard label="Total Products"   value={stats?.total_products ?? 0}        icon={Package}     color="bg-violet-600" />
        <StatCard label="Low Stock Alerts" value={stats?.low_stock_count ?? 0}       icon={AlertTriangle} color="bg-amber-600" sub="need reorder" />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Revenue — Last 7 Days</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={stats?.revenue_by_day ?? []}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#475569" tick={{ fontSize: 12 }} />
              <YAxis stroke="#475569" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                labelStyle={{ color: '#94a3b8' }}
                itemStyle={{ color: '#60a5fa' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="url(#rev)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top products */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Top Products</h2>
          <div className="space-y-3">
            {(stats?.top_products ?? []).map((p, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-slate-500 text-xs w-4">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.total_sold} sold</p>
                </div>
                <span className="text-sm font-medium text-emerald-400">{fmt(p.revenue)}</span>
              </div>
            ))}
            {(stats?.top_products ?? []).length === 0 && (
              <p className="text-slate-500 text-sm">No data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom panels */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4">Recent Orders</h2>
          <div className="space-y-3">
            {recentOrders.map(o => (
              <div key={o.id} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                <div>
                  <p className="text-sm font-medium text-white">{o.order_number}</p>
                  <p className="text-xs text-slate-400">{o.customer_name ?? 'Walk-in'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">{fmt(o.total)}</p>
                  <span className={clsx(
                    'text-xs px-2 py-0.5 rounded-full',
                    o.status === 'completed' ? 'bg-emerald-900/50 text-emerald-400' :
                    o.status === 'pending'   ? 'bg-amber-900/50 text-amber-400' :
                                              'bg-red-900/50 text-red-400'
                  )}>
                    {o.status}
                  </span>
                </div>
              </div>
            ))}
            {recentOrders.length === 0 && <p className="text-slate-500 text-sm">No orders yet</p>}
          </div>
        </div>

        {/* Low stock */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" /> Low Stock Items
          </h2>
          <div className="space-y-3">
            {lowStock.map(p => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
                <div>
                  <p className="text-sm font-medium text-white">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.category?.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-red-400">{p.stock_quantity} {p.unit}</p>
                  <p className="text-xs text-slate-500">min: {p.reorder_level}</p>
                </div>
              </div>
            ))}
            {lowStock.length === 0 && (
              <p className="text-slate-500 text-sm flex items-center gap-2">
                <span className="text-emerald-400">✓</span> All items sufficiently stocked
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
