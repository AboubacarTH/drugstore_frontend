import { useEffect, useState } from 'react';
import api from '../lib/api';
import { User } from '../types';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../contexts/AuthContext';

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [modal, setModal] = useState<{ open: boolean; user?: User } | null>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '', role: 'cashier', phone: '', is_active: true });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user: me } = useAuth();

  const fetchUsers = async () => {
    if (me?.role !== 'admin') {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get<User[]>('/users');
      setUsers(data);
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [me]);

  const roleColor = (r: string) => ({
    admin: 'bg-red-900/40 text-red-400',
    pharmacist: 'bg-blue-900/40 text-blue-400',
    cashier: 'bg-slate-700 text-slate-300',
  }[r] ?? 'bg-slate-700 text-slate-300');

  const input = "w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

  const handleRegister = async () => {
    if (!form.name || !form.email || (!modal?.user && !form.password)) { toast.error('Fill required fields'); return; }
    setSaving(true);
    try {
      if (modal?.user) {
        // Update existing user
        const payload: any = { name: form.name, email: form.email, role: form.role, phone: form.phone, is_active: form.is_active };
        if (form.password) payload.password = form.password;
        await api.put(`/users/${modal.user.id}`, payload);
        toast.success('User updated!');
      } else {
        await api.post('/auth/register', form);
        toast.success('User created!');
      }
      setModal(null);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Failed');
    } finally { setSaving(false); }
  };

  const handleEdit = (u: User) => {
    setForm({ name: u.name, email: u.email, password: '', password_confirmation: '', role: u.role, phone: u.phone ?? '', is_active: u.is_active });
  setModal({ open: true, user: u });
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? 'Failed to delete');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-slate-400 text-sm">Manage staff accounts</p>
        </div>
        <button onClick={() => { setForm({ name: '', email: '', password: '', password_confirmation: '', role: 'cashier', phone: '', is_active: true }); setModal({ open: true }); }} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-medium px-4 py-2 rounded-lg transition">
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {me?.role !== 'admin' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400">
          <p className="text-sm">Admin access required to view users. Contact an administrator.</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          {loading ? (
            <div className="text-center py-8 text-slate-400">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-slate-400">No users found</div>
          ) : (
            <div className="grid gap-3">
              {users.map(u => (
                <div key={u.id} className="p-3 bg-slate-800 rounded-lg flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">{u.name}</p>
                    <p className="text-xs text-slate-400">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={clsx('text-xs px-2 py-0.5 rounded-full', {
                      'bg-red-900/40 text-red-400': u.role === 'admin',
                      'bg-blue-900/40 text-blue-400': u.role === 'pharmacist',
                      'bg-slate-700 text-slate-300': u.role === 'cashier',
                    })}>{u.role}</span>
                    <button onClick={() => handleEdit(u)} className="text-slate-400 hover:text-blue-400 p-1.5 rounded"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(u.id)} className="text-slate-400 hover:text-red-400 p-1.5 rounded"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {modal?.open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-slate-800">
              <h2 className="font-semibold text-white">New User</h2>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={input} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Email *</label>
                <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className={input} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Password *</label>
                <input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className={input} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Confirm Password *</label>
                <input type="password" value={form.password_confirmation} onChange={e => setForm(f => ({ ...f, password_confirmation: e.target.value }))} className={input} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Role</label>
                <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className={input}>
                  <option value="cashier">Cashier</option>
                  <option value="pharmacist">Pharmacist</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Phone</label>
                <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className={input} />
              </div>
              <div className="flex gap-3 pt-1">
                <button onClick={() => setModal(null)} className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-2.5 rounded-lg text-sm font-medium transition">Cancel</button>
                <button onClick={handleRegister} disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition">
                  {saving ? 'Creating...' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
