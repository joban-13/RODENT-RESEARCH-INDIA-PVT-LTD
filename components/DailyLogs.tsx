
import React, { useState } from 'react';
import { LogEntry, Species, Strain, LogType } from '../types';
import { SPECIES_STRAINS } from '../constants';
import { Plus, X, Trash2, Edit2, Download, PackageOpen, ShoppingCart, Banknote } from 'lucide-react';

interface DailyLogsProps {
  logs: LogEntry[];
  addLog: (log: Omit<LogEntry, 'id'>) => void;
  deleteLog: (id: string) => void;
  editLog: (id: string, log: Omit<LogEntry, 'id'>) => void;
}

const DailyLogs: React.FC<DailyLogsProps> = ({ logs, addLog, deleteLog, editLog }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<LogEntry>>({
    type: 'Production',
    species: Species.MICE,
    strain: 'Swiss Albino' as Strain,
    maleValue: 0,
    femaleValue: 0,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.type) {
      if (editingId) {
        editLog(editingId, formData as Omit<LogEntry, 'id'>);
      } else {
        addLog(formData as Omit<LogEntry, 'id'>);
      }
      closeModal();
    }
  };

  const closeModal = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      type: 'Production',
      species: Species.MICE,
      strain: 'Swiss Albino' as Strain,
      maleValue: 0,
      femaleValue: 0,
      date: new Date().toISOString().split('T')[0],
      notes: '',
    });
  };

  const handleEditClick = (log: LogEntry) => {
    setEditingId(log.id);
    setFormData(log);
    setShowForm(true);
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Type', 'Species', 'Strain/Category', 'Male/Qty', 'Female', 'Notes'];
    const rows = logs.map(l => [
      l.date,
      l.type,
      l.species || 'N/A',
      l.strain || (l.type.includes('Feed') ? 'Animal Feed' : 'N/A'),
      l.maleValue,
      l.femaleValue,
      l.notes || ''
    ]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Rodent_Research_Logs_${new Date().toLocaleDateString()}.csv`;
    link.click();
  };

  const isFeedLog = formData.type?.includes('Feed');

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <header>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Activity Logs</h1>
          <p className="text-slate-500 text-sm">Operation & Feed history.</p>
        </header>
        <div className="flex gap-2 w-full md:w-auto">
          <button onClick={exportToCSV} className="flex-1 md:flex-none bg-white border border-slate-200 text-slate-600 px-4 py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 active:scale-95 transition-all text-sm">
            <Download size={18} /> Export
          </button>
          <button onClick={() => setShowForm(true)} className="flex-[2] md:flex-none bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all text-sm">
            <Plus size={18} /> New Entry
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left min-w-[600px] md:min-w-[850px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-4 md:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Date</th>
                <th className="px-4 md:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Type</th>
                <th className="px-4 md:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Animal / Facility</th>
                <th className="px-4 md:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Quantity</th>
                <th className="px-4 md:px-6 py-4 text-[10px] font-bold text-slate-400 uppercase text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 md:px-6 py-4 text-slate-500 text-[10px] md:text-xs font-medium whitespace-nowrap">{log.date}</td>
                  <td className="px-4 md:px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[9px] font-black uppercase flex items-center gap-1 w-fit ${
                      log.type === 'Production' ? 'bg-emerald-100 text-emerald-700' :
                      log.type === 'Mortality' ? 'bg-red-100 text-red-700' :
                      log.type.includes('Feed') ? 'bg-amber-100 text-amber-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {log.type}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    <div className="text-xs md:text-sm font-bold text-slate-800 truncate max-w-[120px] md:max-w-none">{log.strain || `${log.species} Feed`}</div>
                    <div className="text-[9px] text-slate-400 uppercase">{log.species}</div>
                  </td>
                  <td className="px-4 md:px-6 py-4">
                    {log.type.includes('Feed') ? (
                      <div className="text-xs md:text-sm font-bold text-indigo-600">{log.maleValue}kg</div>
                    ) : (
                      <div className="flex gap-2">
                        <span className="text-[10px] font-bold"><span className="text-blue-500">M</span>{log.maleValue}</span>
                        <span className="text-[10px] font-bold"><span className="text-pink-500">F</span>{log.femaleValue}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-4 md:px-6 py-4 text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => handleEditClick(log)} className="text-slate-400 hover:text-indigo-600 p-2"><Edit2 size={16} /></button>
                      <button onClick={() => { if(confirm("Delete entry?")) deleteLog(log.id) }} className="text-slate-400 hover:text-red-500 p-2"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="bg-white rounded-t-3xl md:rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto no-scrollbar animate-in slide-in-from-bottom duration-300">
            <div className="sticky top-0 p-5 md:p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-600 text-white z-10">
              <h2 className="text-lg md:text-xl font-bold">{editingId ? 'Update Record' : 'Record Activity'}</h2>
              <button onClick={closeModal} className="p-1 hover:bg-white/20 rounded-lg transition-colors"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 md:p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Log Category</label>
                  <select className="w-full p-3 md:p-4 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}>
                    <option value="Production">Birth (Production)</option>
                    <option value="Mortality">Death (Mortality)</option>
                    <option value="Feed Purchase">Feed Buy</option>
                    <option value="Feed Usage">Feed Use</option>
                    <option value="Purchase">Animal Buy</option>
                    <option value="Sale">Animal Sale</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Event Date</label>
                  <input type="date" className="w-full p-3 md:p-4 text-sm rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Animal Group</label>
                <select className="w-full p-3 md:p-4 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.species} onChange={e => {
                  const s = e.target.value as Species;
                  setFormData({...formData, species: s, strain: SPECIES_STRAINS[s][0]});
                }}>
                  {Object.values(Species).map(s => <option key={s} value={s}>{s} Facility</option>)}
                </select>
              </div>

              {!isFeedLog ? (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Strain Variant</label>
                    <select className="w-full p-3 md:p-4 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.strain} onChange={e => setFormData({...formData, strain: e.target.value as Strain})}>
                      {formData.species && SPECIES_STRAINS[formData.species as Species].map(st => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Males</label>
                      <input type="number" className="w-full p-3 md:p-4 text-sm rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.maleValue} onChange={e => setFormData({...formData, maleValue: Number(e.target.value)})} required min="0" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Females</label>
                      <input type="number" className="w-full p-3 md:p-4 text-sm rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.femaleValue} onChange={e => setFormData({...formData, femaleValue: Number(e.target.value)})} required min="0" />
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Weight (KG)</label>
                  <input type="number" className="w-full p-3 md:p-4 text-sm rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500" value={formData.maleValue} onChange={e => setFormData({...formData, maleValue: Number(e.target.value)})} required min="1" placeholder="e.g. 10" />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Notes</label>
                <textarea className="w-full p-3 md:p-4 text-sm rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500" rows={2} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Any details..." />
              </div>

              <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-indigo-100 active:scale-95 transition-all mt-4">
                {editingId ? 'Confirm Changes' : 'Submit Record'}
              </button>
              <div className="h-6 md:hidden"></div> {/* Extra space for mobile keyboard */}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyLogs;
