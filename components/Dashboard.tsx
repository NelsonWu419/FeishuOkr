

import React, { useMemo, useState, useEffect } from 'react';
import { Objective, KeyResult, OKRPeriod } from '../types';
import { OKRCard } from './OKRCard';
import { getOKRPeriods } from '../services/feishuService';
import { Plus, RefreshCw, Layers, Calendar, ChevronRight } from 'lucide-react';

interface DashboardProps {
  objectives: Objective[];
  onUpdateProgress: (kr: KeyResult) => void;
  onNavigateCreate: () => void;
  onSync: (periodId?: string) => Promise<void>;
}

export const Dashboard: React.FC<DashboardProps> = ({ objectives, onUpdateProgress, onNavigateCreate, onSync }) => {
  const [syncing, setSyncing] = useState(false);
  const [periods, setPeriods] = useState<OKRPeriod[]>([]);
  const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(null);

  // Fetch Periods on Mount
  useEffect(() => {
    const fetchPeriods = async () => {
        try {
            const data = await getOKRPeriods("mock_token");
            // Sort periods by start time descending (newest first)
            const sorted = data.sort((a, b) => 
                new Date(b.period_start_time).getTime() - new Date(a.period_start_time).getTime()
            );
            setPeriods(sorted);
            
            // Default to first (newest) period if available
            if (sorted.length > 0) {
                // Try to find a period that matches existing objectives by ID, else default to first
                // If we have an OKR that points to a specific period, maybe default to that?
                // For now, consistent default to newest cycle is standard behavior.
                setSelectedPeriodId(sorted[0].id);
            }
        } catch (e) {
            console.error("Failed to load periods", e);
        }
    };
    fetchPeriods();
  }, []);

  const selectedPeriod = useMemo(() => 
    periods.find(p => p.id === selectedPeriodId), 
  [periods, selectedPeriodId]);

  // Calculate OKR counts for each period for the sidebar
  const okrCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    periods.forEach(p => {
        counts[p.id] = objectives.filter(o => o.periodId === p.id).length;
    });
    return counts;
  }, [objectives, periods]);

  // Filter OKRs by selected period
  const displayedObjectives = useMemo(() => {
    if (!selectedPeriod) return objectives;
    
    // Strict filtering by periodId
    return objectives.filter(obj => {
        // If the object has a periodId, it MUST match
        if (obj.periodId) {
            return obj.periodId === selectedPeriod.id;
        }
        
        // Fallback for legacy/generated items without periodId:
        // Try to match by name or show if "Current Cycle" matches "Current" context
        // This keeps the demo functional for AI generated drafts that don't have real IDs yet.
        return obj.cycle === "Current Cycle" || obj.cycle === selectedPeriod.zh_name;
    });
  }, [objectives, selectedPeriod]);

  const overallProgress = useMemo(() => {
    if (displayedObjectives.length === 0) return 0;
    const sum = displayedObjectives.reduce((acc, obj) => acc + obj.progressRate, 0);
    return Math.round(sum / displayedObjectives.length);
  }, [displayedObjectives]);

  const handleSyncClick = async () => {
      setSyncing(true);
      await onSync(selectedPeriodId || undefined);
      setSyncing(false);
  };

  return (
    <div className="max-w-6xl mx-auto flex items-start gap-6">
      
      {/* Sidebar: OKR List / Period Selector */}
      <div className="w-64 shrink-0 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden sticky top-24">
        <div className="p-4 border-b border-gray-100 bg-gray-50">
            <h3 className="font-semibold text-gray-700 flex items-center">
                <Calendar size={18} className="mr-2 text-blue-600" />
                OKR Periods
            </h3>
        </div>
        <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
            {periods.length === 0 ? (
                <div className="p-4 text-sm text-gray-400 text-center">Loading cycles...</div>
            ) : (
                <ul className="py-2">
                    {periods.map(period => (
                        <li key={period.id}>
                            <button
                                onClick={() => setSelectedPeriodId(period.id)}
                                className={`w-full text-left px-4 py-3 flex items-center justify-between group transition-colors ${
                                    selectedPeriodId === period.id 
                                    ? 'bg-blue-50 border-r-4 border-blue-600' 
                                    : 'hover:bg-gray-50'
                                }`}
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex justify-between items-center mb-0.5">
                                        <div className={`text-sm font-medium truncate ${selectedPeriodId === period.id ? 'text-blue-700' : 'text-gray-700'}`}>
                                            {period.zh_name}
                                        </div>
                                        {/* Count Badge */}
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                            okrCounts[period.id] > 0 
                                                ? (selectedPeriodId === period.id ? 'bg-blue-200 text-blue-800' : 'bg-gray-200 text-gray-600')
                                                : 'text-gray-300'
                                        }`}>
                                            {okrCounts[period.id] || 0}
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-400">
                                        {period.period_start_time} - {period.period_end_time}
                                    </div>
                                </div>
                                {selectedPeriodId === period.id && <ChevronRight size={16} className="text-blue-500 ml-2 shrink-0" />}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Header Summary */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-6 flex justify-between items-center relative overflow-hidden">
            <div className="absolute right-0 top-0 h-full w-2 bg-blue-600"></div>
            <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1 flex items-center">
                <Layers className="mr-3 text-blue-600" />
                {selectedPeriod ? selectedPeriod.zh_name : 'All OKRs'}
            </h2>
            <p className="text-gray-500 text-sm">Track your progress towards your goals.</p>
            </div>
            <div className="flex items-center space-x-8 pr-4">
            <div className="text-center">
                <span className="block text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Total OKRs</span>
                <span className="text-3xl font-bold text-gray-900">{displayedObjectives.length}</span>
            </div>
            <div className="w-px h-12 bg-gray-200"></div>
            <div className="text-center">
                <span className="block text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1">Avg. Progress</span>
                <span className={`text-3xl font-bold ${overallProgress >= 70 ? 'text-green-600' : 'text-blue-600'}`}>
                {overallProgress}%
                </span>
            </div>
            </div>
        </div>

        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-800">Your Objectives</h3>
            <div className="flex space-x-3">
                <button 
                onClick={handleSyncClick}
                disabled={syncing}
                className="flex items-center px-4 py-2 text-sm bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-colors shadow-sm disabled:opacity-70"
                title={selectedPeriod ? `Sync OKRs for ${selectedPeriod.zh_name}` : 'Sync All'}
                >
                <RefreshCw size={16} className={`mr-2 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Syncing...' : 'Sync'}
                </button>
                <button 
                onClick={onNavigateCreate}
                className="flex items-center px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors shadow-sm"
                >
                <Plus size={16} className="mr-2" />
                Add Objective
                </button>
            </div>
        </div>

        {displayedObjectives.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 text-blue-500 mb-4">
                <Plus size={32} />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No OKRs for this cycle</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">Start your journey by defining clear Objectives and Key Results for {selectedPeriod?.zh_name || 'this cycle'}.</p>
            <button 
                onClick={onNavigateCreate}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
                Create with AI
            </button>
            </div>
        ) : (
            <div className="space-y-4">
            {displayedObjectives.map((obj) => (
                <OKRCard 
                key={obj.id} 
                objective={obj} 
                onUpdateProgress={onUpdateProgress} 
                />
            ))}
            </div>
        )}
      </div>
    </div>
  );
};
