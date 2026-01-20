
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import DailyLogs from './components/DailyLogs';
import Analytics from './components/Analytics';
import UserManagement from './components/UserManagement';
import Login from './components/Login';
import CloudSync from './components/CloudSync';
import { LogEntry, AnimalInventory, FeedInventory, User, Species, Strain, GlobalState, SyncSettings } from './types';
import { INITIAL_INVENTORY } from './constants';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('animal_session');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('animal_users');
    return saved ? JSON.parse(saved) : [
      { id: 'admin-id', username: 'RODENT', password: 'RODENT@123', role: 'admin', assignedSpecies: 'All' }
    ];
  });

  const [logs, setLogs] = useState<LogEntry[]>(() => {
    const saved = localStorage.getItem('animal_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [inventory, setInventory] = useState<AnimalInventory[]>(() => {
    const saved = localStorage.getItem('animal_inventory');
    return saved ? JSON.parse(saved) : INITIAL_INVENTORY;
  });

  const [feedInventory, setFeedInventory] = useState<FeedInventory[]>(() => {
    const saved = localStorage.getItem('animal_feed');
    if (saved) return JSON.parse(saved);
    return Object.values(Species).map(s => ({ species: s, stockKg: 100, lastUpdated: new Date().toISOString() }));
  });

  const [syncSettings, setSyncSettings] = useState<SyncSettings>(() => {
    const saved = localStorage.getItem('animal_sync');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('animal_users', JSON.stringify(users));
    if (currentUser) {
      localStorage.setItem('animal_session', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('animal_session');
    }
    localStorage.setItem('animal_logs', JSON.stringify(logs));
    localStorage.setItem('animal_inventory', JSON.stringify(inventory));
    localStorage.setItem('animal_feed', JSON.stringify(feedInventory));
    localStorage.setItem('animal_sync', JSON.stringify(syncSettings));
  }, [users, currentUser, logs, inventory, feedInventory, syncSettings]);

  const updateInventoryFromLog = (log: Omit<LogEntry, 'id'>, multiplier: 1 | -1) => {
    if (log.type.startsWith('Feed')) {
      if (!log.species) return;
      setFeedInventory(prev => prev.map(f => {
        if (f.species === log.species) {
          let change = log.maleValue * multiplier;
          if (log.type === 'Feed Usage' || log.type === 'Feed Sale') change *= -1;
          return { ...f, stockKg: Math.max(0, f.stockKg + change), lastUpdated: new Date().toISOString() };
        }
        return f;
      }));
      return;
    }

    if (!log.species || !log.strain) return;
    setInventory(prev => {
      const existingIndex = prev.findIndex(item => item.species === log.species && item.strain === log.strain);
      let maleChange = log.maleValue * multiplier;
      let femaleChange = log.femaleValue * multiplier;

      if (log.type === 'Mortality' || log.type === 'Sale') {
        maleChange *= -1;
        femaleChange *= -1;
      }

      if (existingIndex > -1) {
        const newInventory = [...prev];
        newInventory[existingIndex] = {
          ...newInventory[existingIndex],
          maleCount: Math.max(0, newInventory[existingIndex].maleCount + maleChange),
          femaleCount: Math.max(0, newInventory[existingIndex].femaleCount + femaleChange),
          lastUpdated: new Date().toISOString()
        };
        return newInventory;
      } else if (multiplier === 1) {
        return [...prev, {
          id: crypto.randomUUID(),
          species: log.species as Species,
          strain: log.strain as Strain,
          maleCount: Math.max(0, maleChange),
          femaleCount: Math.max(0, femaleChange),
          lastUpdated: new Date().toISOString()
        }];
      }
      return prev;
    });
  };

  const addLog = (newLog: Omit<LogEntry, 'id'>) => {
    const log = { ...newLog, id: crypto.randomUUID() };
    setLogs(prev => [log, ...prev]);
    updateInventoryFromLog(log, 1);
  };

  const editLog = (id: string, updatedLog: Omit<LogEntry, 'id'>) => {
    const oldLog = logs.find(l => l.id === id);
    if (oldLog) {
      updateInventoryFromLog(oldLog, -1);
      updateInventoryFromLog(updatedLog, 1);
      setLogs(prev => prev.map(l => l.id === id ? { ...updatedLog, id } : l));
    }
  };

  const deleteLog = (id: string) => {
    const logToDelete = logs.find(l => l.id === id);
    if (logToDelete) {
      updateInventoryFromLog(logToDelete, -1);
      setLogs(prev => prev.filter(l => l.id !== id));
    }
  };

  const importDatabase = useCallback((data: GlobalState) => {
    setUsers(data.users || users);
    setLogs(data.logs || []);
    setInventory(data.inventory || INITIAL_INVENTORY);
    setFeedInventory(data.feedInventory || []);
    if (data.syncSettings) setSyncSettings(data.syncSettings);
  }, [users]);

  const handleLogout = () => setCurrentUser(null);

  if (!currentUser) {
    return <Login users={users} onLogin={setCurrentUser} />;
  }

  const globalState: GlobalState = { users, logs, inventory, feedInventory, syncSettings };

  return (
    <Router>
      <div className="flex h-safe-screen bg-slate-50 overflow-hidden flex-col md:flex-row">
        <Sidebar 
          user={currentUser} 
          onLogout={handleLogout} 
          globalState={globalState}
          onImport={importDatabase}
        />
        <main className="flex-1 overflow-y-auto px-4 pt-6 pb-28 md:p-8 no-scrollbar scroll-smooth">
          <Routes>
            <Route path="/" element={<Dashboard logs={logs} inventory={inventory} feedInventory={feedInventory} />} />
            <Route path="/inventory" element={<Inventory inventory={inventory} setInventory={setInventory} feedInventory={feedInventory} user={currentUser} />} />
            <Route path="/logs" element={<DailyLogs logs={logs} addLog={addLog} deleteLog={deleteLog} editLog={editLog} />} />
            <Route path="/analytics" element={<Analytics logs={logs} inventory={inventory} feedInventory={feedInventory} />} />
            <Route path="/sync" element={<CloudSync globalState={globalState} onImport={importDatabase} onUpdateSettings={setSyncSettings} />} />
            {currentUser.role === 'admin' && (
              <Route path="/users" element={<UserManagement users={users} setUsers={setUsers} />} />
            )}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
