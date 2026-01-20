
import React, { useMemo, useState } from 'react';
import { LogEntry, AnimalInventory, FeedInventory } from '../types';
import { 
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Brain, Sparkles, Send, Loader2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface AnalyticsProps {
  logs: LogEntry[];
  inventory: AnimalInventory[];
  feedInventory: FeedInventory[];
}

const Analytics: React.FC<AnalyticsProps> = ({ logs, inventory, feedInventory }) => {
  const [query, setQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);

  const trendData = useMemo(() => {
    const last14Days = Array.from({ length: 14 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      return d.toISOString().split('T')[0];
    });

    return last14Days.map(date => {
      const dayLogs = logs.filter(l => l.date === date);
      return {
        dateString: date,
        date: new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        production: dayLogs.filter(l => l.type === 'Production').reduce((a, b) => a + b.maleValue + b.femaleValue, 0),
        mortality: dayLogs.filter(l => l.type === 'Mortality').reduce((a, b) => a + b.maleValue + b.femaleValue, 0),
        feed: dayLogs.filter(l => l.type === 'Feed Usage').reduce((a, b) => a + b.maleValue, 0),
      };
    });
  }, [logs]);

  const handleAskAI = async () => {
    if (!query.trim()) return;
    setIsThinking(true);
    setAiResponse(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const promptText = `
        You are an expert animal facility data scientist for "Rodent Research India Pvt. Ltd.".
        
        DATA CONTEXT:
        - Current Animal Stock: ${JSON.stringify(inventory.map(i => ({ strain: i.strain, species: i.species, male: i.maleCount, female: i.femaleCount })))}
        - Current Feed Stock (kg): ${JSON.stringify(feedInventory.map(f => ({ species: f.species, kg: f.stockKg })))}
        - Recent Operation History (Logs): ${JSON.stringify(logs.slice(0, 20))}
        
        USER QUESTION: "${query}"
        
        Please provide a professional, data-driven analysis. If mortality is high, mention possible environmental factors. If feed is low, recommend reorder amounts.
      `;

      // Corrected call to match @google/genai guidelines
      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{ parts: [{ text: promptText }] }],
      });
      
      // Corrected extraction of text
      setAiResponse(result.text || "I was able to analyze the data but could not generate a written report. Please check your stock levels manually.");
    } catch (error) {
      console.error("AI Analytics Error:", error);
      setAiResponse("I'm sorry, I encountered an error connecting to the analysis engine. Please ensure your data is properly logged and try again.");
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Facility Insights</h1>
        <p className="text-slate-500">AI-driven analysis and trend monitoring.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 text-lg mb-6">Production vs Mortality</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" fontSize={10} axisLine={false} />
                <YAxis fontSize={10} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="production" stroke="#10b981" strokeWidth={3} dot={false} name="Births" />
                <Line type="monotone" dataKey="mortality" stroke="#ef4444" strokeWidth={3} dot={false} name="Deaths" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-800 text-lg mb-6">Daily Feed Usage (kg)</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorFeed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" fontSize={10} />
                <YAxis fontSize={10} />
                <Tooltip />
                <Area type="monotone" dataKey="feed" stroke="#f59e0b" fill="url(#colorFeed)" strokeWidth={3} name="Feed (kg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10"><Brain size={180} /></div>
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="text-indigo-200" />
            <h2 className="text-2xl font-bold">Smart Analyst</h2>
          </div>
          <p className="text-indigo-100 mb-6 italic opacity-80">
            "How is the mortality rate this week?" or "Give me a summary of current feed stock."
          </p>
          <div className="flex gap-2">
            <input 
              type="text" 
              className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-white/30 placeholder:text-white/40"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
              placeholder="Ask anything about facility health..."
            />
            <button 
              onClick={handleAskAI} 
              disabled={isThinking} 
              className="bg-white text-indigo-700 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
            >
              {isThinking ? <Loader2 className="animate-spin" /> : <Send size={18} />}
              Analyze
            </button>
          </div>
          {aiResponse && (
            <div className="mt-8 bg-white/10 border border-white/10 rounded-xl p-6 text-sm leading-relaxed prose prose-invert animate-in fade-in duration-500">
              <p className="font-bold text-indigo-200 mb-2 uppercase text-[10px] tracking-widest">Report Result</p>
              {aiResponse.split('\n').map((line, i) => <p key={i} className="mb-2 last:mb-0">{line}</p>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
