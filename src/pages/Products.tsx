import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Product, Category, Supplier, PaginatedResponse } from '../types';
import toast from 'react-hot-toast';
import {
  Search, Plus, Edit2, Trash2, AlertTriangle, ChevronLeft,
  ChevronRight, Pill, Filter
} from 'lucide-react';
import clsx from 'clsx';
import ProductModal from '../components/ProductModal';

export default function Products() {
  const [products, setProducts] = useState<PaginatedResponse<Product> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; product?: Product }>({ open: false });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params: any = { page, per_page: 12 };
      if (search) params.search = search;
      if (categoryId) params.category_id = categoryId;
      const { data } = await api.get('/products', { params });
      setProducts(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data));
    api.get('/suppliers').then(r => setSuppliers(r.data));
  }, []);

  useEffect(() => { fetchProducts(); }, [page, search, categoryId]);

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      fetchProducts();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Products</h1>
          <p className="text-slate-400 text-sm mt-0.5">{products?.total ?? 0} items</p>
        </div>
        <button
          onClick={() => setModal({ open: true })}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-lg transition"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>
        <select
          value={categoryId}
          onChange={e => { setCategoryId(e.target.value); setPage(1); }}
          className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              {['Product', 'Category', 'Price', 'Stock', 'Status', ''].map(h => (
                <th key={h} className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-5 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-500">Loading...</td></tr>
            ) : products?.data.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-slate-500">No products found</td></tr>
            ) : (
              products?.data.map(p => (
                <tr key={p.id} className="hover:bg-slate-800/40 transition">
                  <td className="px-5 py-3.5">
                    <div>
                      <p className="text-sm font-medium text-white">{p.name}</p>
                      {p.generic_name && <p className="text-xs text-slate-400">{p.generic_name}</p>}
                      {p.requires_prescription && (
                        <span className="text-xs text-purple-400 bg-purple-900/30 px-1.5 py-0.5 rounded mt-1 inline-block">Rx</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-sm text-slate-300">{p.category?.name}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-sm font-medium text-white">{fmt(p.price)}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className={clsx(
                        'text-sm font-medium',
                        p.stock_quantity <= p.reorder_level ? 'text-red-400' :
                        p.stock_quantity <= p.reorder_level * 2 ? 'text-amber-400' : 'text-emerald-400'
                      )}>
                        {p.stock_quantity}
                      </span>
                      <span className="text-xs text-slate-500">{p.unit}</span>
                      {p.stock_quantity <= p.reorder_level && (
                        <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={clsx(
                      'text-xs px-2 py-1 rounded-full',
                      p.is_active ? 'bg-emerald-900/40 text-emerald-400' : 'bg-slate-800 text-slate-400'
                    )}>
                      {p.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => setModal({ open: true, product: p })}
                        className="text-slate-400 hover:text-blue-400 transition p-1.5 rounded hover:bg-blue-900/20"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-slate-400 hover:text-red-400 transition p-1.5 rounded hover:bg-red-900/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {products && products.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-slate-800">
            <p className="text-sm text-slate-400">
              Page {products.current_page} of {products.last_page}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded text-slate-400 hover:text-white disabled:opacity-30 hover:bg-slate-800 transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setPage(p => Math.min(products.last_page, p + 1))}
                disabled={page === products.last_page}
                className="p-1.5 rounded text-slate-400 hover:text-white disabled:opacity-30 hover:bg-slate-800 transition"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {modal.open && (
        <ProductModal
          product={modal.product}
          categories={categories}
          suppliers={suppliers}
          onClose={() => setModal({ open: false })}
          onSaved={() => { setModal({ open: false }); fetchProducts(); }}
        />
      )}
    </div>
  );
}
