
import React, { useState } from 'react';
import { AnimalInventory, FeedInventory, Species, Strain, User } from '../types';
import { SPECIES_STRAINS } from '../constants';
import { Search, Plus, Edit2, Trash2, X, Wheat } from 'lucide-react';

interface InventoryProps {
  inventory: AnimalInventory[];
  feedInventory: FeedInventory[];
  setInventory: React.Dispatch<React.SetStateAction<AnimalInventory[]>>;
  user: User;
}

const Inventory: React.FC<InventoryProps> = ({ inventory, feedInventory, setInventory, user }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpeciesFilter, setSelectedSpeciesFilter] = useState<Species | 'All'>('All');
  const [showModal, setShowModal] = useState<'add' | 'edit' | null>(null);
  const [editingItem, setEditingItem] = useState<AnimalInventory | null>(null);
  const [formData, setFormData] = useState<Partial<AnimalInventory>>({
    species: Species.MICE,
    strain: 'Swiss Albino' as Strain,
    maleCount: 0,
    femaleCount: 0
  });

  const filteredInventory = inventory.filter(item => {
    if (user.role !== 'admin' && user.assignedSpecies !== 'All' && item.species !== user.assignedSpecies) {
      return false;
    }
    const matchesSearch = item.strain.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         item.species.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecies = selectedSpeciesFilter === 'All' || item.species === selectedSpeciesFilter;
    return matchesSearch && matchesSpecies;
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (showModal === 'add') {
      const newItem: AnimalInventory = {
        id: crypto.randomUUID(),
        species: formData.species!,
        strain: formData.strain!,
        maleCount: Number(formData.maleCount),
        femaleCount: Number(formData.femaleCount),
        lastUpdated: new Date().toISOString()
      };
      setInventory(prev => [...prev, newItem]);
    } else if (showModal === 'edit' && editingItem) {
      setInventory(prev => prev.map(item => 
        item.id === editingItem.id ? { 
          ...item, 
          maleCount: Number(formData.maleCount),
          femaleCount: Number(formData.femaleCount), 
          strain: formData.strain!,
          lastUpdated: new Date().toISOString() 
        } : item
      ));
    }
    setShowModal(null);
  };

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <header>
          <h1 className="text-3xl font-bold text-slate-900">Inventory Management</h1>
          <p className="text-slate-500">Stock levels for animals and specialized feeds.</p>
        </header>
        {user.role === 'admin' && (
          <button onClick={() => setShowModal('add')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 shadow-lg">
            <Plus size={20} /> Add New Strain
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {feedInventory.map(f => (
          <div key={f.species} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-xl"><Wheat size={20} /></div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">{f.species} Feed</p>
              <p className={`text-lg font-bold ${f.stockKg < 20 ? 'text-red-500' : 'text-slate-800'}`}>{f.stockKg} kg</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <input type="text" placeholder="Search..." className="w-full pl-4 pr-4 py-2 rounded-xl border border-slate-200 outline-none" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="px-4 py-2 rounded-xl border border-slate-200 bg-white" value={selectedSpeciesFilter} onChange={(e) => setSelectedSpeciesFilter(e.target.value as any)}>
            <option value="All">All Species</option>
            {Object.values(Species).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-100 bg-white">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Strain Details</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Male Count</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Female Count</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Total Stock</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInventory.map(item => {
                const total = item.maleCount + item.femaleCount;
                return (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-xs font-bold text-indigo-500 uppercase">{item.species}</div>
                      <div className="font-semibold text-slate-800">{item.strain}</div>
                    </td>
                    <td className="px-6 py-4 text-blue-600 font-bold">{item.maleCount}</td>
                    <td className="px-6 py-4 text-pink-600 font-bold">{item.femaleCount}</td>
                    <td className="px-6 py-4 font-black text-slate-900">{total}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => { setEditingItem(item); setFormData(item); setShowModal('edit'); }} className="text-slate-400 hover:text-indigo-600 p-2"><Edit2 size={16} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-600 text-white">
              <h2 className="text-xl font-bold">{showModal === 'add' ? 'New Record' : 'Edit Stock'}</h2>
              <button onClick={() => setShowModal(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">SPECIES</label>
                  <select disabled={showModal === 'edit'} className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50" value={formData.species} onChange={e => setFormData({...formData, species: e.target.value as Species, strain: SPECIES_STRAINS[e.target.value as Species][0]})}>
                    {Object.values(Species).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">STRAIN</label>
                  <select disabled={showModal === 'edit'} className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50" value={formData.strain} onChange={e => setFormData({...formData, strain: e.target.value as Strain})}>
                    {formData.species && SPECIES_STRAINS[formData.species as Species].map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">MALE</label>
                  <input type="number" className="w-full p-3 rounded-xl border border-slate-200" value={formData.maleCount} onChange={e => setFormData({...formData, maleCount: Number(e.target.value)})} required />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400">FEMALE</label>
                  <input type="number" className="w-full p-3 rounded-xl border border-slate-200" value={formData.femaleCount} onChange={e => setFormData({...formData, femaleCount: Number(e.target.value)})} required />
                </div>
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg">Save Record</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
