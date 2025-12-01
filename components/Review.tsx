import React, { useState } from 'react';
import { Objective, AIReviewResult } from '../types';
import { generateOKRReview } from '../services/geminiService';
import { Loader2, BrainCircuit, ThumbsUp, ThumbsDown, Lightbulb, TrendingUp, Sparkles } from 'lucide-react';

interface ReviewProps {
  objectives: Objective[];
}

export const Review: React.FC<ReviewProps> = ({ objectives }) => {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIReviewResult | null>(null);

  const handleReview = async () => {
    if (objectives.length === 0) {
        alert("No OKRs to review!");
        return;
    }
    setLoading(true);
    try {
      const reviewData = await generateOKRReview(objectives, notes);
      setResult(reviewData);
    } catch (e) {
      alert("Review generation failed.");
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Cycle Retrospective</h2>
                <p className="text-gray-500">AI Analysis Complete</p>
            </div>
            <div className="flex items-center">
                <div className="text-right mr-4">
                    <div className="text-sm text-gray-500 uppercase font-semibold">Performance Score</div>
                </div>
                <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold border-4 ${result.score >= 80 ? 'border-green-500 text-green-600' : 'border-blue-500 text-blue-600'}`}>
                    {result.score}
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center mb-4 text-green-600">
                    <ThumbsUp className="mr-2" />
                    <h3 className="font-bold text-lg">Strengths</h3>
                </div>
                <ul className="space-y-2">
                    {result.strengths.map((s, i) => (
                        <li key={i} className="flex items-start text-gray-700 text-sm">
                            <span className="mr-2">•</span>
                            {s}
                        </li>
                    ))}
                </ul>
            </div>

            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex items-center mb-4 text-orange-600">
                    <ThumbsDown className="mr-2" />
                    <h3 className="font-bold text-lg">Areas for Improvement</h3>
                </div>
                <ul className="space-y-2">
                    {result.weaknesses.map((s, i) => (
                        <li key={i} className="flex items-start text-gray-700 text-sm">
                            <span className="mr-2">•</span>
                            {s}
                        </li>
                    ))}
                </ul>
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm bg-gradient-to-r from-blue-50 to-white">
            <div className="flex items-center mb-4 text-blue-700">
                <Lightbulb className="mr-2" />
                <h3 className="font-bold text-lg">Suggestions for Next Cycle</h3>
            </div>
             <ul className="space-y-3">
                {result.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start text-gray-800">
                        <TrendingUp size={18} className="mr-3 mt-1 text-blue-500 shrink-0" />
                        {s}
                    </li>
                ))}
            </ul>
        </div>
        
        <div className="text-center pt-8">
            <button 
                onClick={() => setResult(null)}
                className="px-6 py-2 text-gray-600 hover:text-gray-900"
            >
                Start Over
            </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex items-center mb-6">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 mr-4">
                <BrainCircuit size={24} />
            </div>
            <div>
                <h2 className="text-2xl font-bold text-gray-900">Self-Reflection & AI Review</h2>
                <p className="text-gray-500 text-sm">Review your progress and get intelligent feedback.</p>
            </div>
        </div>

        <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3">Data to be analyzed:</h4>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 text-sm text-gray-600">
                <p>Analyzing {objectives.length} Objectives.</p>
                <p>Overall completion status will be calculated based on your tracking inputs.</p>
            </div>
        </div>

        <div className="mb-8">
            <label className="block text-sm font-medium text-gray-700 mb-2">
                Personal Reflection Notes (Optional)
            </label>
            <p className="text-xs text-gray-500 mb-2">What went well? What were the blockers?</p>
            <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                placeholder="I struggled with resource allocation in Q1, but the technical debt cleanup was a huge success..."
            />
        </div>

        <button
            onClick={handleReview}
            disabled={loading}
            className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center"
        >
            {loading ? (
                <>
                    <Loader2 className="animate-spin mr-2" />
                    Analyzing Performance...
                </>
            ) : (
                <>
                    <Sparkles className="mr-2" />
                    Generate AI Retrospective
                </>
            )}
        </button>
      </div>
    </div>
  );
};