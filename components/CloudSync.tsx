
import React, { useState } from 'react';
import { GlobalState, SyncSettings } from '../types';
import { Cloud, Github, RefreshCw, Save, Download, Key, Info, CheckCircle, AlertCircle, Copy, ExternalLink, HelpCircle } from 'lucide-react';

interface CloudSyncProps {
  globalState: GlobalState;
  onImport: (data: GlobalState) => void;
  onUpdateSettings: (settings: SyncSettings) => void;
}

const CloudSync: React.FC<CloudSyncProps> = ({ globalState, onImport, onUpdateSettings }) => {
  const [token, setToken] = useState(globalState.syncSettings?.githubToken || '');
  const [gistId, setGistId] = useState(globalState.syncSettings?.gistId || '');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  const saveToCloud = async () => {
    if (!token) {
      setStatus({ type: 'error', msg: 'Please enter your Secret Key (Token) first.' });
      return;
    }
    setLoading(true);
    setStatus(null);

    const fileName = "rodent_research_data.json";
    const body = {
      description: "Rodent Research India - Facility Data Backup",
      public: false,
      files: {
        [fileName]: {
          content: JSON.stringify(globalState, null, 2)
        }
      }
    };

    try {
      const url = gistId ? `https://api.github.com/gists/${gistId}` : `https://api.github.com/gists`;
      const method = gistId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json',
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) throw new Error('Cloud communication failed. Check if your Token is correct.');

      const data = await response.json();
      const newSettings = {
        githubToken: token,
        gistId: data.id,
        lastSynced: new Date().toISOString()
      };
      onUpdateSettings(newSettings);
      setGistId(data.id);
      setStatus({ type: 'success', msg: 'Data saved to cloud! Now share the Gist ID with your manager.' });
    } catch (err: any) {
      setStatus({ type: 'error', msg: err.message || 'Sync failed.' });
    } finally {
      setLoading(false);
    }
  };

  const loadFromCloud = async () => {
    if (!token || !gistId) {
      setStatus({ type: 'error', msg: 'Token and Gist ID are required to pull data.' });
      return;
    }
    setLoading(true);
    setStatus(null);

    try {
      const response = await fetch(`https://api.github.com/gists/${gistId}`, {
        headers: {
          'Authorization': `token ${token}`,
          'Accept': 'application/vnd.github.v3+json',
        }
      });

      if (!response.ok) throw new Error('Gist not found. Check your ID.');

      const data = await response.json();
      const firstFile = Object.values(data.files)[0] as any;
      const cloudData = JSON.parse(firstFile.content) as GlobalState;
      
      onImport(cloudData);
      setStatus({ type: 'success', msg: 'Manager data loaded successfully!' });
    } catch (err: any) {
      setStatus({ type: 'error', msg: err.message || 'Failed to load cloud data.' });
    } finally {
      setLoading(false);
    }
  };

  const copyId = () => {
    navigator.clipboard.writeText(gistId);
    alert("Gist ID copied! Paste this in WhatsApp for your manager.");
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">Cloud Connection</h1>
        <p className="text-slate-500 text-sm">Save your work online so your Manager can see it.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Sync Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-5 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center gap-3 text-indigo-600 mb-2">
              <Cloud size={28} />
              <h2 className="text-lg font-bold">Cloud Settings</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-2 tracking-tight">
                  <Key size={14} /> 1. Personal Access Token (Secret Key)
                </label>
                <input 
                  type="password" 
                  className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs md:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="Paste your ghp_... token here"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                />
                <p className="text-[10px] text-slate-400 italic">This is like your digital key to save files.</p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-2 tracking-tight">
                  <Github size={14} /> 2. Gist ID (Cloud Address)
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    className="flex-1 p-4 rounded-xl border border-slate-200 bg-slate-50 font-mono text-xs md:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="Enter Gist ID to load, or sync to create new"
                    value={gistId}
                    onChange={(e) => setGistId(e.target.value)}
                  />
                  {gistId && (
                    <button onClick={copyId} className="bg-slate-100 p-4 rounded-xl text-slate-500 hover:bg-slate-200 transition-colors">
                      <Copy size={20} />
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-slate-400 italic">This is the unique number of your saved file.</p>
              </div>
            </div>

            {status && (
              <div className={`p-4 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {status.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                <span className="font-bold text-xs">{status.msg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <button 
                onClick={saveToCloud}
                disabled={loading}
                className="bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all disabled:opacity-50 text-sm"
              >
                {loading ? <RefreshCw className="animate-spin" size={18} /> : <Save size={18} />}
                SAVE TO CLOUD
              </button>
              <button 
                onClick={loadFromCloud}
                disabled={loading || !gistId}
                className="bg-white border border-slate-200 text-slate-700 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 active:scale-95 transition-all disabled:opacity-50 text-sm"
              >
                {loading ? <RefreshCw className="animate-spin" size={18} /> : <Download size={18} />}
                LOAD FROM CLOUD
              </button>
            </div>
          </div>

          {/* New Help Section */}
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
             <div className="flex items-center gap-3 text-slate-800">
              <HelpCircle size={24} className="text-indigo-500" />
              <h2 className="text-lg font-bold">What is a Token & Gist ID?</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="bg-indigo-50 w-10 h-10 rounded-full flex items-center justify-center text-indigo-600 font-bold">1</div>
                <h3 className="font-bold text-slate-800">The Token (Digital Key)</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  A <strong>Token</strong> is a secret code from GitHub that replaces your password. 
                  It allows this app to safely save your animal data in your own GitHub account.
                </p>
                <a 
                  href="https://github.com/settings/tokens/new" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 hover:underline"
                >
                  Create Token Now <ExternalLink size={12} />
                </a>
              </div>

              <div className="space-y-3">
                <div className="bg-emerald-50 w-10 h-10 rounded-full flex items-center justify-center text-emerald-600 font-bold">2</div>
                <h3 className="font-bold text-slate-800">The Gist ID (Address)</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  A <strong>Gist ID</strong> is the address of your file in the cloud. 
                  When you sync for the first time, this app automatically gets an ID for you. 
                  Share this ID with your manager so he can see your data!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Side Guide / Stats */}
        <div className="space-y-6">
          <div className="bg-indigo-600 p-6 rounded-3xl text-white shadow-xl shadow-indigo-100">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Info size={18} /> How to get a Token?
            </h3>
            <ul className="text-xs space-y-4 opacity-90 leading-relaxed">
              <li className="flex gap-3">
                <span className="font-bold">1.</span>
                <span>Log in to your <strong>GitHub.com</strong> account.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold">2.</span>
                <span>Go to <strong>Settings</strong> -> <strong>Developer Settings</strong>.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold">3.</span>
                <span>Click <strong>Tokens (classic)</strong> -> <strong>Generate new token</strong>.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold">4.</span>
                <span>Check the box that says <strong>"gist"</strong>. This is very important!</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold">5.</span>
                <span>Copy the code it gives you (starts with ghp_) and paste it here.</span>
              </li>
            </ul>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-400 mb-4 uppercase text-[10px] tracking-widest">Connection Status</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-xs text-slate-500">Cloud Link</span>
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${gistId ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {gistId ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                <span className="text-xs text-slate-500">Last Synced</span>
                <span className="text-[10px] font-bold text-slate-700">
                  {globalState.syncSettings?.lastSynced ? new Date(globalState.syncSettings.lastSynced).toLocaleString() : 'No Sync Yet'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight">
                Once synced, your manager can see every record you add today.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CloudSync;
