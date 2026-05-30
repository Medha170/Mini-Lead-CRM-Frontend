import { useState, useEffect } from 'react';
import LeadsTable from './components/LeadsTable';

export default function App() {
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');

  useEffect(() => {
    const checkServerStatus = async () => {
      try {
        // We do a lightweight fetch just to see if the server answers
        const response = await fetch('http://localhost:4000/leads?_limit=1');
        if (response.ok) {
          setApiStatus('connected');
        } else {
          setApiStatus('disconnected');
        }
      } catch (error) {
        // If the fetch fails completely (server is off), it throws an error
        setApiStatus('disconnected');
      }
    };

    // Check immediately on load
    checkServerStatus();

    // Check again every 5 seconds
    const intervalId = setInterval(checkServerStatus, 5000);
    
    // Cleanup interval on unmount
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="flex h-screen w-screen bg-gray-50 overflow-hidden font-sans text-gray-800">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col border-r border-slate-800">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">
            SL
          </div>
          <span className="font-semibold text-lg tracking-wide text-white">Superleap CRM</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium bg-blue-600 text-white">
            📋 Leads List
          </button>
        </nav>
        
        <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
          Level 1: Core CRUD
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8">
          <h1 className="text-xl font-bold text-gray-900">Leads Management</h1>
          
          {/* DYNAMIC API STATUS INDICATOR */}
          <div className="flex items-center gap-3 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
            <span className="text-sm font-medium text-gray-600">
              {apiStatus === 'checking' && 'Checking API...'}
              {apiStatus === 'connected' && 'API Connected'}
              {apiStatus === 'disconnected' && 'API Disconnected'}
            </span>
            <div className={`w-2.5 h-2.5 rounded-full ${
              apiStatus === 'connected' ? 'bg-green-500 animate-pulse' : 
              apiStatus === 'disconnected' ? 'bg-red-500' : 
              'bg-yellow-400 animate-bounce'
            }`}></div>
          </div>
        </header>

        {/* Dynamic Screen View */}
        <main className="flex-1 overflow-auto p-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            
            <LeadsTable />
            
          </div>
        </main>
      </div>
    </div>
  );
}