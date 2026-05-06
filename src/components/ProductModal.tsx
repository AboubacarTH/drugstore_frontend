import { useState, FormEvent } from 'react';
import api from '../lib/api';
import { Product, Category, Supplier } from '../types';
import toast from 'react-hot-toast';
import { X } from 'lucide-react';

interface Props {
  product?: Product;
  categories: Category[];
  suppliers: Supplier[];
  onClose: () => void;
  onSaved: () => void;
}

export default function ProductModal({ product, categories, suppliers, onClose, onSaved }: Props) {
  const [form, setForm] = useState({
    name: product?.name ?? '',
    generic_name: product?.generic_name ?? '',
    barcode: product?.barcode ?? '',
    description: product?.description ?? '',
    category_id: product?.category_id?.toString() ?? '',
    supplier_id: product?.supplier_id?.toString() ?? '',
    price: product?.price?.toString() ?? '',
    cost_price: product?.cost_price?.toString() ?? '',
    stock_quantity: product?.stock_quantity?.toString() ?? '0',
    reorder_level: product?.reorder_level?.toString() ?? '10',
    unit: product?.unit ?? 'pcs',
    requires_prescription: product?.requires_prescription ?? false,
    expiry_date: product?.expiry_date ?? '',
    is_active: product?.is_active ?? true,
  });
  const [saving, setSaving] = useState(false);

  const set = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        category_id: Number(form.category_id),
        supplier_id: form.supplier_id ? Number(form.supplier_id) : null,
        price: parseFloat(form.price),
        cost_price: form.cost_price ? parseFloat(form.cost_price) : null,
        stock_quantity: parseInt(form.stock_quantity),
        reorder_level: parseInt(form.reorder_level),
      };

      if (product) {
        await api.put(`/products/${product.id}`, payload);
        toast.success('Product updated!');
      } else {
        await api.post('/products', payload);
        toast.success('Product created!');
      }
      onSaved();
    } catch (err: any) {
      const msg = err.response?.data?.message ?? 'Failed to save';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm";
  const labelClass = "block text-xs font-medium text-slate-400 mb-1";

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">
            {product ? 'Edit Product' : 'Add Product'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className={labelClass}>Name *</label>
              <input className={inputClass} value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div>
              <label className={labelClass}>Generic Name</label>
              <input className={inputClass} value={form.generic_name} onChange={e => set('generic_name', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Barcode</label>
              <input className={inputClass} value={form.barcode} onChange={e => set('barcode', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Category *</label>
              <select className={inputClass} value={form.category_id} onChange={e => set('category_id', e.target.value)} required>
                <option value="">Select...</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Supplier</label>
              <select className={inputClass} value={form.supplier_id} onChange={e => set('supplier_id', e.target.value)}>
                <option value="">None</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Selling Price *</label>
              <input type="number" step="0.01" min="0" className={inputClass} value={form.price} onChange={e => set('price', e.target.value)} required />
            </div>
            <div>
              <label className={labelClass}>Cost Price</label>
              <input type="number" step="0.01" min="0" className={inputClass} value={form.cost_price} onChange={e => set('cost_price', e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Stock Quantity *</label>
              <input type="number" min="0" className={inputClass} value={form.stock_quantity} onChange={e => set('stock_quantity', e.target.value)} required />
            </div>
            <div>
              <label className={labelClass}>Reorder Level *</label>
              <input type="number" min="0" className={inputClass} value={form.reorder_level} onChange={e => set('reorder_level', e.target.value)} required />
            </div>
            <div>
              <label className={labelClass}>Unit *</label>
              <select className={inputClass} value={form.unit} onChange={e => set('unit', e.target.value)}>
                {['pcs', 'tabs', 'caps', 'ml', 'mg', 'g', 'bottle', 'box', 'inhaler', 'vial'].map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Expiry Date</label>
              <input type="date" className={inputClass} value={form.expiry_date} onChange={e => set('expiry_date', e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>Description</label>
              <textarea className={inputClass} rows={2} value={form.description} onChange={e => set('description', e.target.value)} />
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="rx" checked={form.requires_prescription} onChange={e => set('requires_prescription', e.target.checked)} className="w-4 h-4 accent-blue-600" />
              <label htmlFor="rx" className="text-sm text-slate-300">Requires Prescription</label>
            </div>
            <div className="flex items-center gap-3">
              <input type="checkbox" id="active" checked={form.is_active} onChange={e => set('is_active', e.target.checked)} className="w-4 h-4 accent-blue-600" />
              <label htmlFor="active" className="text-sm text-slate-300">Active</label>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-lg text-sm font-medium transition">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition">
              {saving ? 'Saving...' : product ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
