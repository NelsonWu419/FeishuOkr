
import React from 'react';
import { Objective, KeyResult } from '../types';
import { ChevronDown, ChevronRight, Target, ExternalLink, Edit3, Activity } from 'lucide-react';
import { COLORS, STATUS_LABELS, STATUS_COLORS } from '../constants';

interface OKRCardProps {
  objective: Objective;
  onUpdateProgress: (kr: KeyResult) => void;
}

export const OKRCard: React.FC<OKRCardProps> = ({ objective, onUpdateProgress }) => {
  const [expanded, setExpanded] = React.useState(true);

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm mb-4 overflow-hidden hover:shadow-md transition-shadow group">
      {/* Objective Header */}
      <div className="p-4">
        <div className="flex items-start">
            <button 
                className="mt-1 mr-2 text-gray-400 hover:text-gray-600"
                onClick={() => setExpanded(!expanded)}
            >
                {expanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
            </button>
            
            <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                        <span className="bg-blue-100 text-blue-700 text-xs font-bold px-1.5 py-0.5 rounded">O</span>
                        {objective.feishuId && (
                             <span className="flex items-center text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>
                                Synced
                             </span>
                        )}
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="text-2xl font-bold text-gray-900 font-mono">
                            {Math.round(objective.progressRate)}%
                        </span>
                    </div>
                </div>
                
                <h3 className="text-gray-900 font-medium text-lg leading-snug mb-3">
                    {objective.content}
                </h3>
                
                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                        className="h-full rounded-full transition-all duration-500 ease-out"
                        style={{ 
                            width: `${objective.progressRate}%`,
                            backgroundColor: objective.progressRate === 100 ? COLORS.success : COLORS.primary 
                        }}
                    />
                </div>
            </div>
        </div>
      </div>

      {/* Key Results List */}
      {expanded && (
        <div className="bg-[#fcfcfd] border-t border-gray-100">
          {objective.krs.map((kr) => {
             // Get latest status from records or default to 0
             const lastRecord = kr.progressRecords && kr.progressRecords.length > 0 
                ? kr.progressRecords[kr.progressRecords.length - 1] 
                : null;
             const status = lastRecord ? lastRecord.status : 0;
             
             return (
                <div key={kr.id} className="p-4 pl-12 border-b border-gray-100 last:border-0 hover:bg-white transition-colors relative">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-start flex-1 mr-4">
                        <span className="bg-green-100 text-green-700 text-xs font-bold px-1.5 py-0.5 rounded mt-0.5 mr-2 shrink-0">KR</span>
                        <div>
                            <div className="flex items-center flex-wrap gap-2">
                                <p className="text-gray-800 text-sm font-medium leading-relaxed">{kr.content}</p>
                                <span className={`text-[10px] px-1.5 py-0.5 rounded border ${STATUS_COLORS[status]}`}>
                                    {STATUS_LABELS[status]}
                                </span>
                            </div>
                            <div className="flex items-center text-xs text-gray-400 mt-1 space-x-3">
                                {kr.feishuId && <span className="flex items-center"><ExternalLink size={10} className="mr-1"/> Linked</span>}
                                <span className="flex items-center"><Target size={10} className="mr-1"/> {kr.metric}</span>
                                {lastRecord && (
                                    <span className="flex items-center text-gray-500 truncate max-w-[200px]" title={lastRecord.content}>
                                        <Activity size={10} className="mr-1"/> Last: {lastRecord.content}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    <div className="text-right shrink-0">
                        <span className="text-sm font-semibold text-gray-700">{Math.round(kr.progressRate)}%</span>
                    </div>
                  </div>

                  {/* KR Tracking Bar & Action */}
                  <div className="flex items-center space-x-4 mt-3">
                     <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden relative">
                        <div 
                            className={`h-full rounded-full absolute top-0 left-0 ${status === 2 ? 'bg-red-500' : status === 1 ? 'bg-orange-500' : 'bg-green-500'}`}
                            style={{ width: `${kr.progressRate}%` }}
                        />
                     </div>
                     <div className="text-xs text-gray-500 font-mono min-w-[60px] text-right">
                        {kr.currentValue} / {kr.targetValue}
                     </div>
                     
                     <button
                        onClick={() => onUpdateProgress(kr)}
                        className="flex items-center px-3 py-1.5 bg-white border border-gray-200 shadow-sm hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 rounded text-xs font-medium transition-all text-gray-600"
                     >
                        <Edit3 size={12} className="mr-1.5" />
                        Update
                     </button>
                  </div>
                </div>
             );
          })}
        </div>
      )}
    </div>
  );
};
