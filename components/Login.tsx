

import React, { useState } from 'react';
import { simulateLoginFlow } from '../services/feishuService';
import { UserSettings } from '../types';
import { Loader2 } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (settings: UserSettings) => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFeishuLogin = async () => {
    setLoading(true);
    setError(null);
    
    try {
        // In a real app, this would redirect to Feishu OAuth.
        // Here we simulate the token acquisition and user_info fetch.
        const userSettings = await simulateLoginFlow();
        onLoginSuccess(userSettings);
    } catch (err: any) {
        setError("Login failed. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5f6f7] to-[#e6e8eb] flex flex-col items-center justify-center p-6 font-sans">
      <div className="bg-white rounded-2xl shadow-xl border border-white/50 w-full max-w-md p-10 flex flex-col items-center">
        
        {/* Logo Area */}
        <div className="mb-8 relative">
           <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg rotate-3">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
           </div>
           <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full border-2 border-white"></div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-2">Welcome to OKR Master</h1>
        <p className="text-gray-500 text-center mb-10 text-sm">
            Seamlessly manage your Objectives & Key Results with Feishu integration.
        </p>

        {error && (
            <div className="mb-6 p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm w-full text-center">
                {error}
            </div>
        )}

        {/* Main Action */}
        <button
            onClick={handleFeishuLogin}
            disabled={loading}
            className="w-full py-3.5 bg-[#3370ff] hover:bg-[#285bce] text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-70 disabled:shadow-none flex items-center justify-center relative overflow-hidden group"
        >
             {loading ? (
                 <Loader2 className="animate-spin text-white" />
             ) : (
                 <>
                    <img 
                        src="https://lf3-static.bytednsdoc.com/obj/eden-cn/hnoj_0/ljhwZthlaukjlkulzlp/lark_logo_white.png" 
                        alt="" 
                        className="w-5 h-5 mr-3 object-contain opacity-90"
                        onError={(e) => { e.currentTarget.style.display = 'none' }}
                    />
                    <span className="relative z-10">Login with Feishu</span>
                 </>
             )}
        </button>

        <div className="mt-8 pt-6 border-t border-gray-100 w-full text-center">
            <p className="text-xs text-gray-400">
                By logging in, you agree to access your Feishu public profile (Avatar, Name, Open ID).
            </p>
        </div>
      </div>
      
      <div className="mt-8 text-center opacity-60">
        <p className="text-xs text-gray-500 font-medium">Powered by Feishu Open Platform</p>
      </div>
    </div>
  );
};