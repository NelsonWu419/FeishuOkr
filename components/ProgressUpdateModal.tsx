
import React, { useState } from 'react';
import { KeyResult, OKRProgressRecord } from '../types';
import { STATUS_LABELS, STATUS_COLORS } from '../constants';
import { X, Save, Clock, AlertCircle, CheckCircle } from 'lucide-react';

interface ProgressUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  keyResult: KeyResult;
  onSave: (targetId: string, content: string, percent: number, status: 0 | 1 | 2) => Promise<void>;
}

export const ProgressUpdateModal: React.FC<ProgressUpdateModalProps> = ({ isOpen, onClose, keyResult, onSave }) => {
  const [percent, setPercent] = useState(keyResult.progressRate);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<0 | 1 | 2>(0); // 0=Normal, 1=Risk, 2=Delay
  const [isSaving, setIsSaving] = useState(false);

  // Reset state when modal opens/keyResult changes
  React.useEffect(() => {
    if (isOpen) {
      setPercent(keyResult.progressRate);
      setContent('');
      setStatus(0);
    }
  }, [isOpen, keyResult]);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!content.trim()) {
        alert("Please enter a progress note.");
        return;
    }
    setIsSaving(true);
    await onSave(keyResult.id, content, percent, status);
    setIsSaving(false);
    onClose();
  };

  const records = keyResult.progressRecords || [];
  const sortedRecords = [...records].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <div>
                <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-0.5 rounded uppercase tracking-wider">Key Result Update</span>
                <h3 className="text-lg font-bold text-gray-900 mt-1 line-clamp-1" title={keyResult.content}>
                    {keyResult.content}
                </h3>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
                <X size={20} />
            </button>
        </div>

        <div className="flex-1 overflow-auto p-6">
            <div className="flex gap-8">
                {/* Left: Input Form */}
                <div className="flex-1 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Update Progress (%)</label>
                        <div className="flex items-center space-x-4">
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={percent}
                                onChange={(e) => setPercent(parseInt(e.target.value))}
                                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                            <span className="w-16 text-right font-mono font-bold text-xl text-blue-600">{percent}%</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Current Status</label>
                        <div className="flex space-x-2">
                            {[0, 1, 2].map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setStatus(s as 0|1|2)}
                                    className={`flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                                        status === s 
                                        ? STATUS_COLORS[s as 0|1|2] + " border-transparent ring-2 ring-offset-1 ring-blue-500" 
                                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                                    }`}
                                >
                                    {STATUS_LABELS[s as 0|1|2]}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Progress Note</label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="What have you achieved today? e.g., 'Completed the database migration script.'"
                            className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none text-sm"
                        />
                    </div>
                </div>

                {/* Right: History Timeline */}
                <div className="w-72 border-l border-gray-100 pl-8 hidden md:block">
                    <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center">
                        <Clock size={14} className="mr-2 text-gray-500" />
                        Update History
                    </h4>
                    <div className="space-y-6 relative">
                        <div className="absolute left-[5px] top-2 bottom-0 w-px bg-gray-200"></div>
                        
                        {sortedRecords.length === 0 && (
                            <p className="text-xs text-gray-400 italic pl-4">No records yet.</p>
                        )}

                        {sortedRecords.map((rec) => (
                            <div key={rec.id} className="relative pl-4 group">
                                <div className={`absolute left-0 top-1.5 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm z-10 ${
                                    rec.status === 0 ? 'bg-green-500' : rec.status === 1 ? 'bg-orange-500' : 'bg-red-500'
                                }`}></div>
                                <div className="text-xs text-gray-400 mb-1">
                                    {new Date(rec.timestamp).toLocaleDateString()}
                                </div>
                                <div className="text-sm font-medium text-gray-800 mb-1">
                                    Progress to {rec.percent}%
                                </div>
                                <p className="text-xs text-gray-600 bg-gray-50 p-2 rounded leading-relaxed">
                                    {rec.content}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end space-x-3">
            <button 
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
            >
                Cancel
            </button>
            <button 
                onClick={handleSubmit}
                disabled={isSaving}
                className="flex items-center px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-all disabled:opacity-70"
            >
                <Save size={16} className="mr-2" />
                {isSaving ? 'Saving...' : 'Save Record'}
            </button>
        </div>
      </div>
    </div>
  );
};
