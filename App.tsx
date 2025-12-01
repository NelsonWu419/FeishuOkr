

import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { OKRGenerator } from './components/OKRGenerator';
import { Review } from './components/Review';
import { Settings } from './components/Settings';
import { Login } from './components/Login';
import { ProgressUpdateModal } from './components/ProgressUpdateModal';
import { AppView, Objective, UserSettings, KeyResult } from './types';
import { STORAGE_KEY, SETTINGS_KEY, MOCK_FEISHU_DATA } from './constants';
import { fetchFeishuOKRs, createOKRProgressRecord } from './services/feishuService';
import { RefreshCw } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('dashboard');
  const [objectives, setObjectives] = useState<Objective[]>([]);
  const [userSettings, setUserSettings] = useState<UserSettings | null>(null);
  
  // Modal State
  const [activeKR, setActiveKR] = useState<KeyResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load Settings & OKRs on Mount
  useEffect(() => {
    // Check for logged in user
    const savedSettings = localStorage.getItem(SETTINGS_KEY);
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      if (parsed.isVerified) {
          setUserSettings(parsed);
      }
    }

    // Load OKRs
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        setObjectives(JSON.parse(savedData));
      } catch (e) { console.error(e); }
    } else {
        setObjectives(MOCK_FEISHU_DATA);
    }
  }, []);

  // Persist OKRs
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(objectives));
  }, [objectives]);

  // Handle Login
  const handleLoginSuccess = (settings: UserSettings) => {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      setUserSettings(settings);
  };

  const openUpdateModal = (kr: KeyResult) => {
    setActiveKR(kr);
    setIsModalOpen(true);
  };

  const handleSaveProgressRecord = async (targetId: string, content: string, percent: number, status: 0 | 1 | 2) => {
    if (!userSettings) return;

    // 1. Call API (Simulated)
    const newRecord = await createOKRProgressRecord(
        userSettings.feishuAccessToken,
        targetId,
        3, // targetType KR
        content,
        percent,
        status,
        { name: userSettings.userName, avatar: userSettings.userAvatar }
    );

    // 2. Update Local State
    setObjectives(prev => prev.map(obj => {
      // Find if this KR belongs to this Objective
      const krExists = obj.krs.find(k => k.id === targetId);
      if (!krExists) return obj;

      const updatedKRs = obj.krs.map(kr => {
        if (kr.id !== targetId) return kr;
        
        // Update KR Value, Rate, and History
        // Derive approximate current value from percent for display consistency (optional)
        const totalRange = kr.targetValue - kr.startValue;
        const newVal = kr.startValue + (totalRange * (percent / 100));

        return { 
            ...kr, 
            currentValue: parseFloat(newVal.toFixed(1)), 
            progressRate: percent,
            progressRecords: [...(kr.progressRecords || []), newRecord]
        };
      });

      // Recalculate Objective Progress (Weighted Average)
      let totalWeight = 0;
      let weightedSum = 0;
      
      updatedKRs.forEach(kr => {
          const w = kr.weight || (100 / updatedKRs.length);
          totalWeight += w;
          weightedSum += (kr.progressRate * w);
      });

      const objProgress = totalWeight > 0 ? weightedSum / totalWeight : 0;

      return { ...obj, krs: updatedKRs, progressRate: objProgress };
    }));
  };

  const handleSaveDrafts = (newObjectives: Objective[]) => {
    setObjectives(prev => [...prev, ...newObjectives]);
    setCurrentView('dashboard');
  };

  const handleSync = async (periodId?: string) => {
      if(!userSettings?.feishuAccessToken) {
          alert("Session expired. Please check settings.");
          return;
      }
      
      setIsSyncing(true);
      try {
          const remoteData = await fetchFeishuOKRs(userSettings.feishuAccessToken, userSettings.feishuUserId, periodId);
          
          setObjectives(prev => {
              const currentMap = new Map<string, Objective>();
              prev.forEach(o => {
                  currentMap.set(o.feishuId || o.id, o);
              });
              
              // Upsert logic
              remoteData.forEach(remoteObj => {
                  // If we have a local version with same Feishu ID, update it, but maybe keep some local overrides if needed?
                  // For now, remote source of truth overrides local
                  if (remoteObj.feishuId) {
                      const existing = Array.from(currentMap.values()).find(o => o.feishuId === remoteObj.feishuId);
                      if (existing) {
                          // Update existing entry using its key
                          const key = existing.feishuId || existing.id;
                          currentMap.set(key, { ...existing, ...remoteObj, id: existing.id }); // Keep local App ID
                      } else {
                          currentMap.set(remoteObj.feishuId || remoteObj.id, remoteObj);
                      }
                  } else {
                       currentMap.set(remoteObj.id, remoteObj);
                  }
              });
              
              return Array.from(currentMap.values());
          });

          if (remoteData.length > 0) {
              const msg = periodId 
                ? `Synced ${remoteData.length} OKRs for the selected period.`
                : `Synced ${remoteData.length} OKRs from Feishu!`;
              // Small UX delay to show spinner
              await new Promise(r => setTimeout(r, 400));
              alert(msg);
          } else {
              alert("Sync complete. No OKRs found for this criteria.");
          }
      } catch (e) {
          console.error(e);
          alert("Sync failed.");
      } finally {
          setIsSyncing(false);
      }
  };

  const handleLogout = () => {
      localStorage.removeItem(SETTINGS_KEY);
      setUserSettings(null);
  };

  // If not authenticated, show Login
  if (!userSettings) {
      return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen bg-[#f5f6f7] overflow-hidden font-sans text-slate-800">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView}
        user={{
            name: userSettings.userName,
            avatar: userSettings.userAvatar,
            role: 'Product Manager'
        }}
      />
      
      <main className="flex-1 overflow-auto flex flex-col">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-10 shrink-0">
            <h1 className="text-xl font-bold text-gray-800">
              {currentView === 'dashboard' && 'My OKRs'}
              {currentView === 'create' && 'Draft New OKRs'}
              {currentView === 'review' && 'Performance Review'}
              {currentView === 'settings' && 'Account Settings'}
            </h1>
            <div className="flex items-center space-x-4">
                <button 
                  onClick={() => handleSync(undefined)}
                  disabled={isSyncing}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors flex items-center"
                  title="Sync All with Feishu"
                >
                  <RefreshCw size={20} className={isSyncing ? 'animate-spin text-blue-600' : ''} />
                  <span className="ml-2 text-sm font-medium hidden md:block">Sync All</span>
                </button>
                <div className="w-px h-4 bg-gray-300 mx-2"></div>
                <div className="text-sm text-gray-500">
                {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
            </div>
        </header>

        <div className="p-8 flex-1">
          {currentView === 'dashboard' && (
            <Dashboard 
              objectives={objectives} 
              onUpdateProgress={openUpdateModal}
              onNavigateCreate={() => setCurrentView('create')}
              onSync={handleSync}
            />
          )}
          
          {currentView === 'create' && (
            <OKRGenerator 
              onSave={handleSaveDrafts}
              onCancel={() => setCurrentView('dashboard')}
            />
          )}

          {currentView === 'review' && (
            <Review objectives={objectives} />
          )}

          {currentView === 'settings' && (
             <Settings onLogout={handleLogout} />
          )}
        </div>
      </main>

      {activeKR && (
        <ProgressUpdateModal 
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            keyResult={activeKR}
            onSave={handleSaveProgressRecord}
        />
      )}
    </div>
  );
};

export default App;
