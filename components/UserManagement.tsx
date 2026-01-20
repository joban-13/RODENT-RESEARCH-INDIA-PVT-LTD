
import React, { useState } from 'react';
import { User, Species, Role } from '../types';
import { UserPlus, Trash2, Shield, User as UserIcon } from 'lucide-react';

interface UserManagementProps {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

const UserManagement: React.FC<UserManagementProps> = ({ users, setUsers }) => {
  const [newUser, setNewUser] = useState<Partial<User>>({
    role: 'staff',
    assignedSpecies: Species.MICE
  });

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (users.length >= 10) {
      alert("Maximum limit of 10 users reached.");
      return;
    }
    if (newUser.username && newUser.password) {
      setUsers(prev => [...prev, { ...newUser as User, id: crypto.randomUUID() }]);
      setNewUser({ role: 'staff', assignedSpecies: Species.MICE });
    }
  };

  const deleteUser = (id: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      setUsers(prev => prev.filter(u => u.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
        <p className="text-slate-500">Manage up to 10 staff members and assign animal facilities.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <UserPlus size={20} className="text-indigo-600" />
            Add New User
          </h2>
          <form onSubmit={handleAddUser} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Username</label>
              <input 
                type="text" 
                className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={newUser.username || ''}
                onChange={e => setNewUser({...newUser, username: e.target.value})}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Password</label>
              <input 
                type="password" 
                className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={newUser.password || ''}
                onChange={e => setNewUser({...newUser, password: e.target.value})}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase">Assign Facility</label>
              <select 
                className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={newUser.assignedSpecies}
                onChange={e => setNewUser({...newUser, assignedSpecies: e.target.value as any})}
              >
                <option value="All">Full Facility (Admin Only)</option>
                {Object.values(Species).map(s => <option key={s} value={s}>{s} Facility</option>)}
              </select>
            </div>
            <button 
              type="submit" 
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
              disabled={users.length >= 10}
            >
              Create Account
            </button>
            <p className="text-[10px] text-center text-slate-400">{users.length} / 10 slots filled</p>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Access</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Assigned Species</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-slate-100 p-2 rounded-full text-slate-400">
                        <UserIcon size={16} />
                      </div>
                      <span className="font-semibold text-slate-800">{u.username}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {u.assignedSpecies}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {u.username !== 'admin' && (
                      <button 
                        onClick={() => deleteUser(u.id)}
                        className="text-red-400 hover:text-red-600 p-2 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
