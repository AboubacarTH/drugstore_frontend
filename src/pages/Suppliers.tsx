import { useEffect, useState } from 'react';
import api from '../lib/api';
import { Supplier } from '../types';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X, Phone, Mail, User } from 'lucide-react';
import clsx from 'clsx';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [modal, setModal] = useState<{ open: boolean; supplier?: Supplier } | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', contact_person: '', is_active: true });
  const [saving, setSaving] = useState(false);

  const fetch = () => api.get('/suppliers').then(r => setSuppliers(r.data));
  useEffect(() => { fetch(); }, []);

  const openModal = (s?: Supplier) => {
    setForm(s ? { name: s.name, email: s.email ?? '', phone: s.phone ?? '', address: s.address ?? '', contact_person: s.contact_person ?? '', is_active: s.is_active } : { name: '', email: '', phone: '', address: '', contact_person: '', is_active: true });
    setModal({ open: true, supplier: s });
  };

  const handleSave = async () => {
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      if (modal?.supplier) {
        await api.put(`/suppliers/${modal.supplier.id}`, form);
        toast.success('Supplier updated!');
      } else {
        await api.post('/suppliers', form);
        toast.success('Supplier added!');
      }
      fetch(); setModal(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete supplier?')) return;
    try { await api.delete(`/suppliers/${id}`); toast.success('Deleted'); fetch(); }
    catch (err: any) { toast.error(err.response?.data?.message ?? 'Cannot delete'); }
  };

  const input = "w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Suppliers</h1>
          <p className="text-slate-400 text-sm">{suppliers.length} suppliers</p>
        </div>
        <button onClick={() => openModal()} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-lg transition">
          <Plus className="w-4 h-4" /> Add Supplier
        </button>
      </div>

      <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {suppliers.map(s => (
          <div key={s.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 group">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 bg-violet-900/40 rounded-lg flex items-center justify-center">
                <Truck className="w-5 h-5 text-violet-400" />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                <button onClick={() => openModal(s)} className="p-1.5 text-slate-400 hover:text-blue-400 rounded hover:bg-blue-900/20 transition"><Edit2 className="w-3.5 h-3.5" /></button>
                <button onClick={() => handleDelete(s.id)} className="p-1.5 text-slate-400 hover:text-red-400 rounded hover:bg-red-900/20 transition"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
            <h3 className="font-semibold text-white">{s.name}</h3>
            {s.contact_person && <div className="flex items-center gap-1.5 mt-2 text-sm text-slate-400"><User className="w-3.5 h-3.5" />{s.contact_person}</div>}
            {s.email && <div className="flex items-center gap-1.5 mt-1 text-sm text-slate-400"><Mail className="w-3.5 h-3.5" />{s.email}</div>}
            {s.phone && <div className="flex items-center gap-1.5 mt-1 text-sm text-slate-400"><Phone className="w-3.5 h-3.5" />{s.phone}</div>}
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">{s.products_count ?? 0} products</span>
              <span className={clsx('text-xs px-2 py-0.5 rounded-full', s.is_active ? 'bg-emerald-900/40 text-emerald-400' : 'bg-slate-800 text-slate-400')}>
                {s.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {modal?.open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <h2 className="font-semibold text-white">{modal.supplier ? 'Edit' : 'New'} Supplier</h2>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-3">
              {[
                ['Name *', 'name', 'text'],
                ['Email', 'email', 'email'],
                ['Phone', 'phone', 'text'],
                ['Contact Person', 'contact_person', 'text'],
                ['Address', 'address', 'text'],
              ].map(([label, key, type]) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-slate-400 mb-1">{label}</label>
                  <input type={type} value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className={input} />
                </div>
              ))}
              <div className="flex items-center gap-3">
                <input type="checkbox" id="active" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="w-4 h-4 accent-blue-600" />
                <label htmlFor="active" className="text-sm text-slate-300">Active</label>
              </div>
              <div className="flex gap-3 pt-1">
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

function Truck({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
    </svg>
  );
}
