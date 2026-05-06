import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Category } from '../types';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X, Tags } from 'lucide-react';

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [modal, setModal] = useState<{ open: boolean; cat?: Category } | null>(null);
  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1', icon: '' });
  const [saving, setSaving] = useState(false);

  const fetch = () => api.get('/categories').then(r => setCategories(r.data));
  useEffect(() => { fetch(); }, []);

  const openModal = (cat?: Category) => {
    setForm(cat ? { name: cat.name, description: cat.description ?? '', color: cat.color, icon: cat.icon ?? '' } : { name: '', description: '', color: '#6366f1', icon: '' });
    setModal({ open: true, cat });
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      if (modal?.cat) {
        await api.put(`/categories/${modal.cat.id}`, form);
        toast.success('Category updated!');
      } else {
        await api.post('/categories', form);
        toast.success('Category created!');
      }
      fetch();
      setModal(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Deleted');
      fetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Cannot delete');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Categories</h1>
          <p className="text-slate-400 text-sm mt-0.5">{categories.length} categories</p>
        </div>
        <button onClick={() => openModal()} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-lg transition">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map(c => (
          <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 group">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: c.color + '30', border: `1px solid ${c.color}50` }}>
                <span style={{ color: c.color }} className="text-lg">💊</span>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                <button onClick={() => openModal(c)} className="p-1.5 text-slate-400 hover:text-blue-400 rounded hover:bg-blue-900/20 transition">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => handleDelete(c.id)} className="p-1.5 text-slate-400 hover:text-red-400 rounded hover:bg-red-900/20 transition">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <h3 className="font-medium text-white text-sm">{c.name}</h3>
            {c.description && <p className="text-xs text-slate-400 mt-1 truncate">{c.description}</p>}
            <p className="text-xs text-slate-500 mt-2">{c.products_count ?? 0} products</p>
          </div>
        ))}
      </div>

      {modal?.open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <h2 className="font-semibold text-white">{modal.cat ? 'Edit' : 'New'} Category</h2>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Name *</label>
                <input
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
                <textarea
                  value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={2} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                    className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0"
                  />
                  <span className="text-sm text-slate-300">{form.color}</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setModal(null)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-lg text-sm font-medium transition">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
