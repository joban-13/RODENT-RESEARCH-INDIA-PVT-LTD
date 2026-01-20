
import React, { useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Database, 
  TrendingUp, 
  Users as UsersIcon,
  LogOut,
  Activity,
  Share2,
  Upload,
  Cloud,
  Menu
} from 'lucide-react';
import { User, GlobalState } from '../types';

interface SidebarProps {
  user: User;
  onLogout: () => void;
  globalState: GlobalState;
  onImport: (data: GlobalState) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout, globalState, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const navItems = [
    { name: 'Home', icon: LayoutDashboard, path: '/' },
    { name: 'Stock', icon: Database, path: '/inventory' },
    { name: 'Logs', icon: ClipboardList, path: '/logs' },
    { name: 'Stats', icon: TrendingUp, path: '/analytics' },
    { name: 'Cloud', icon: Cloud, path: '/sync' },
  ];

  if (user.role === 'admin') {
    navItems.push({ name: 'Users', icon: UsersIcon, path: '/users' });
  }

  const handleExport = () => {
    const dataStr = JSON.stringify(globalState, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rodent_Research_Database_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    alert("Database file downloaded. Send this file to your manager!");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target?.result as string);
          onImport(json);
        } catch (err) {
          alert("Invalid file format.");
        }
      };
      reader.readAsText(file);
    }
  };

  const isSynced = !!globalState.syncSettings?.gistId;

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col h-full shadow-sm">
        <div className="p-6 flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg text-white">
            <Activity size={24} />
          </div>
          <span className="font-bold text-lg text-slate-800 leading-tight">
            Rodent Research<br/>
            <span className="text-sm font-medium text-slate-500">Facility Manager</span>
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-4 px-3 py-3 rounded-xl transition-all
                ${isActive 
                  ? 'bg-indigo-50 text-indigo-700 shadow-sm' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}
              `}
            >
              <item.icon size={22} />
              <span className="font-medium">{item.name}</span>
            </NavLink>
          ))}
          
          <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
            <div className={`px-4 py-2 mb-2 rounded-lg text-[10px] font-bold flex items-center gap-2 ${isSynced ? 'text-emerald-600 bg-emerald-50' : 'text-amber-600 bg-amber-50'}`}>
              <div className={`w-2 h-2 rounded-full ${isSynced ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              {isSynced ? 'CLOUD CONNECTED' : 'LOCAL ONLY'}
            </div>
             <button 
              onClick={handleExport}
              className="w-full flex items-center gap-4 px-3 py-3 rounded-xl text-indigo-600 hover:bg-indigo-50 transition-all font-medium"
            >
              <Share2 size={22} />
              <span>Offline Export</span>
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-4 px-3 py-3 rounded-xl text-slate-600 hover:bg-slate-50 transition-all font-medium"
            >
              <Upload size={22} />
              <span>Import Local File</span>
            </button>
            <input type="file" ref={fileInputRef} onChange={handleImport} className="hidden" accept=".json" />
          </div>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-4 mb-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Operator</p>
            <p className="text-sm font-bold text-slate-700 truncate">{user.username}</p>
            <p className="text-[10px] text-slate-500">{user.role.toUpperCase()} • {user.assignedSpecies}</p>
          </div>
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-semibold text-sm"
          >
            <LogOut size={18} />
            Sign Out
          </button>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 flex items-center justify-between px-2 pb-safe pt-2 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex flex-col items-center gap-1 flex-1 py-1 transition-colors
              ${isActive ? 'text-indigo-600' : 'text-slate-400'}
            `}
          >
            <item.icon size={22} />
            <span className="text-[10px] font-bold">{item.name}</span>
          </NavLink>
        ))}
        <button 
          onClick={() => {
            if(confirm("Logout from " + user.username + "?")) onLogout();
          }}
          className="flex flex-col items-center gap-1 flex-1 py-1 text-red-400"
        >
          <LogOut size={22} />
          <span className="text-[10px] font-bold">Exit</span>
        </button>
      </div>

      {/* Mobile Header (Top) */}
      <div className="md:hidden sticky top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-slate-200 z-40 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
            <Activity size={18} />
          </div>
          <span className="font-black text-slate-900 tracking-tight">RRI FACILITY</span>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isSynced ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          <span className="text-[10px] font-bold text-slate-500 uppercase">{isSynced ? 'Online' : 'Local'}</span>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
