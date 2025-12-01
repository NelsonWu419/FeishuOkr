import React, { useState } from 'react';
import { generateOKRDrafts } from '../services/geminiService';
import { OKRContext, Objective } from '../types';
import { Sparkles, Loader2, ArrowLeft, Save } from 'lucide-react';

interface OKRGeneratorProps {
  onSave: (newObjectives: Objective[]) => void;
  onCancel: () => void;
}

export const OKRGenerator: React.FC<OKRGeneratorProps> = ({ onSave, onCancel }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState<OKRContext>({
    role: '',
    department: '',
    focusArea: '',
  });
  const [drafts, setDrafts] = useState<Partial<Objective>[]>([]);

  const handleGenerate = async () => {
    if (!context.role || !context.focusArea) return;
    setLoading(true);
    try {
      const generated = await generateOKRDrafts(context);
      setDrafts(generated);
      setStep(2);
    } catch (e) {
      alert("Failed to generate. Please check API key configuration.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    // Cast partials to full objectives as the generator ensures structure
    onSave(drafts as Objective[]);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6 flex items-center">
        <button onClick={onCancel} className="mr-4 p-2 hover:bg-gray-100 rounded-full text-gray-500">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-2xl font-bold text-gray-900">
          {step === 1 ? 'Define Context' : 'Review Drafts'}
        </h2>
      </div>

      {step === 1 && (
        <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Your Role</label>
              <input
                type="text"
                placeholder="e.g. Senior Frontend Engineer"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={context.role}
                onChange={(e) => setContext({ ...context, role: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Department / Team</label>
              <input
                type="text"
                placeholder="e.g. Platform Efficiency Team"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                value={context.department}
                onChange={(e) => setContext({ ...context, department: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Main Focus for this Cycle</label>
              <textarea
                rows={4}
                placeholder="e.g. Improve application performance and migrate legacy code to TypeScript."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                value={context.focusArea}
                onChange={(e) => setContext({ ...context, focusArea: e.target.value })}
              />
            </div>

            <div className="pt-4 flex justify-end">
              <button
                onClick={handleGenerate}
                disabled={loading || !context.role}
                className="flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin mr-2" />
                    Thinking...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} className="mr-2" />
                    Generate OKRs with AI
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg text-blue-800 text-sm mb-4">
             AI has generated the following based on your role. Review and click Save to add them to your dashboard.
          </div>
          
          {drafts.map((obj, i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <div className="flex items-start mb-4">
                <div className="w-8 h-8 rounded flex items-center justify-center bg-blue-100 text-blue-700 font-bold text-sm mr-4 shrink-0">
                  O
                </div>
                <h3 className="text-lg font-medium text-gray-900">{obj.content}</h3>
              </div>
              <div className="pl-12 space-y-3">
                {obj.krs?.map((kr, k) => (
                  <div key={k} className="flex items-start p-3 bg-gray-50 rounded border border-gray-100">
                    <div className="w-6 h-6 rounded flex items-center justify-center bg-green-100 text-green-700 font-bold text-xs mr-3 mt-0.5 shrink-0">
                      KR
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{kr.content}</p>
                      <p className="text-xs text-gray-500 mt-1">Target: {kr.targetValue} {kr.unit} (Start: {kr.startValue})</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="flex justify-end space-x-4 pt-4 pb-12">
             <button
                onClick={() => setStep(1)}
                className="px-6 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg"
              >
                Back to Edit
              </button>
             <button
                onClick={handleConfirm}
                className="flex items-center px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg"
              >
                <Save size={18} className="mr-2" />
                Save to Dashboard
              </button>
          </div>
        </div>
      )}
    </div>
  );
};