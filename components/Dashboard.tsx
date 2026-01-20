
import React, { useMemo } from 'react';
import { LogEntry, AnimalInventory, FeedInventory } from '../types';
import { Users, Skull, Baby, Download, Wheat } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  logs: LogEntry[];
  inventory: AnimalInventory[];
  feedInventory: FeedInventory[];
}

const Dashboard: React.FC<DashboardProps> = ({ logs, inventory, feedInventory }) => {
  const stats = useMemo(() => {
    const totalAnimals = inventory.reduce((acc, curr) => acc + curr.maleCount + curr.femaleCount, 0);
    const totalFeed = feedInventory.reduce((acc, curr) => acc + curr.stockKg, 0);
    const thisMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlyLogs = logs.filter(log => {
      const d = new Date(log.date);
      return d.getMonth() === thisMonth && d.getFullYear() === currentYear;
    });

    return {
      totalAnimals,
      totalFeed,
      production: monthlyLogs.filter(l => l.type === 'Production').reduce((a, b) => a + b.maleValue + b.femaleValue, 0),
      mortality: monthlyLogs.filter(l => l.type === 'Mortality').reduce((a, b) => a + b.maleValue + b.femaleValue, 0),
    };
  }, [logs, inventory, feedInventory]);

  const chartData = useMemo(() => {
    return inventory.map(item => ({
      name: item.strain.length > 8 ? item.strain.substring(0, 8) + '...' : item.strain,
      count: item.maleCount + item.femaleCount,
    })).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [inventory]);

  const exportSummary = () => {
    const data = [
      ['Rodent Research India - Facility Summary'],
      ['Date', new Date().toLocaleDateString()],
      [''],
      ['Metric', 'Value'],
      ['Total Animal Stock', stats.totalAnimals],
      ['Total Feed Stock (kg)', stats.totalFeed],
      ['Monthly Births', stats.production],
      ['Monthly Deaths', stats.mortality],
      [''],
      ['Strain Breakdown', 'Total Count'],
      ...inventory.map(i => [i.strain, i.maleCount + i.femaleCount]),
      [''],
      ['Feed Stock Details', 'Quantity (kg)'],
      ...feedInventory.map(f => [f.species, f.stockKg])
    ];
    const csvContent = data.map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Facility_Report_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <header>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Overview</h1>
          <p className="text-slate-500 text-sm">Real-time facility status.</p>
        </header>
        <button onClick={exportSummary} className="w-full md:w-auto bg-white border border-slate-200 text-slate-600 px-4 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-slate-50 shadow-sm active:scale-95 transition-all">
          <Download size={18} /> Export Full Report
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <StatCard title="Total Animals" value={stats.totalAnimals.toLocaleString()} icon={Users} color="bg-blue-500" trend="Active" />
        <StatCard title="Feed Stock" value={`${stats.totalFeed}kg`} icon={Wheat} color="bg-amber-500" trend="Food" isAlert={stats.totalFeed < 100} />
        <StatCard title="Monthly Death" value={stats.mortality} icon={Skull} color="bg-red-500" trend="Loss" isAlert={stats.mortality > 20} />
        <StatCard title="Monthly Birth" value={stats.production} icon={Baby} color="bg-emerald-500" trend="New" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-4">
        <div className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 text-md mb-4 uppercase tracking-wider text-xs text-slate-400">Top Strains</h3>
          <div className="h-[200px] md:h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={9} tick={{ fill: '#64748b' }} />
                <YAxis fontSize={9} tick={{ fill: '#64748b' }} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{fontSize: '12px', borderRadius: '12px'}} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={20}>
                  {chartData.map((_, index) => <Cell key={index} fill={['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#10b981'][index % 5]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 text-md mb-4 uppercase tracking-wider text-xs text-slate-400">Recent Activity</h3>
          <div className="space-y-3">
            {logs.slice(0, 5).length === 0 ? (
              <p className="text-center py-8 text-slate-400 text-sm italic">No recent logs recorded.</p>
            ) : logs.slice(0, 5).map(log => (
              <div key={log.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                <div className={`p-2 rounded-lg shrink-0 ${log.type.includes('Production') ? 'text-emerald-600 bg-emerald-100' : 'text-indigo-600 bg-indigo-100'}`}>
                   {log.type.includes('Feed') ? <Wheat size={16} /> : <Baby size={16} />}
                </div>
                <div className="flex-1 overflow-hidden">
                  <div className="text-xs font-bold text-slate-800 truncate leading-tight">
                    {log.type}: {log.maleValue} {log.type.includes('Feed') ? 'kg' : (log.strain || log.species)}
                  </div>
                  <div className="text-[10px] text-slate-400">{log.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color, trend, isAlert }: any) => (
  <div className={`p-3 md:p-6 rounded-2xl border transition-all ${isAlert ? 'border-red-200 bg-red-50' : 'border-slate-200 bg-white shadow-sm'}`}>
    <div className="flex items-center justify-between mb-2 md:mb-4">
      <div className={`${color} p-1.5 md:p-2 rounded-lg md:rounded-xl text-white`}><Icon size={16} className="md:w-5 md:h-5" /></div>
      <span className="hidden md:inline-block text-[10px] font-bold px-2 py-1 rounded-full bg-slate-100 text-slate-500 uppercase">{trend}</span>
    </div>
    <h3 className="text-slate-500 text-[10px] md:text-sm font-medium truncate">{title}</h3>
    <p className="text-lg md:text-xl font-bold text-slate-900">{value}</p>
  </div>
);

export default Dashboard;
