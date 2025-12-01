
import React, { useState, useEffect } from 'react';
import { UserSettings } from '../types';
import { SETTINGS_KEY } from '../constants';
import { Save, User, ShieldCheck, LogOut } from 'lucide-react';

interface SettingsProps {
    onLogout?: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onLogout }) => {
  const [settings, setSettings] = useState<UserSettings>({
    userName: '',
    userAvatar: '',
    feishuAccessToken: '',
    feishuUserId: ''
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedSettings = localStorage.getItem(SETTINGS_KEY);
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center justify-between">
            <span className="flex items-center"><User className="mr-3 text-blue-600" /> Account Settings</span>
            {settings.isVerified && (
                <span className="flex items-center text-sm font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100">
                    <ShieldCheck size={16} className="mr-1.5" />
                    Identity Verified
                </span>
            )}
        </h2>

        <div className="space-y-6">
            {/* Identity Info */}
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Verified Information</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs text-gray-500 mb-1">Real Name</label>
                        <div className="font-medium text-gray-900">{settings.identityName || settings.userName}</div>
                    </div>
                    <div>
                        <label className="block text-xs text-gray-500 mb-1">Feishu User ID</label>
                        <div className="font-mono text-sm text-gray-700 break-all">{settings.feishuUserId}</div>
                    </div>
                    {settings.verifyUid && (
                        <div className="col-span-2">
                            <label className="block text-xs text-gray-500 mb-1">Verification UID</label>
                            <div className="font-mono text-xs text-gray-400 break-all">{settings.verifyUid}</div>
                        </div>
                    )}
                </div>
            </div>
            
            {/* User Profile */}
            <div>
                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Display Profile</h3>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
                    <input 
                        type="text" 
                        value={settings.userName}
                        onChange={(e) => setSettings({...settings, userName: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                </div>
            </div>

            <div className="border-t border-gray-100 pt-6">
                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">API Configuration</h3>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Access Token</label>
                    <input 
                        type="password" 
                        value={settings.feishuAccessToken}
                        onChange={(e) => setSettings({...settings, feishuAccessToken: e.target.value})}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono text-sm bg-gray-50"
                        readOnly
                        title="Token is set during login verification"
                    />
                    <p className="mt-1 text-xs text-gray-500">Token captured during identity verification session.</p>
                </div>
            </div>

            <div className="pt-6 flex items-center justify-between border-t border-gray-100 mt-6">
                <button 
                    onClick={onLogout}
                    className="flex items-center px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                >
                    <LogOut size={16} className="mr-2" />
                    Log Out
                </button>

                <div className="flex items-center">
                    <span className={`mr-4 text-sm font-medium text-green-600 transition-opacity ${saved ? 'opacity-100' : 'opacity-0'}`}>
                        Settings Saved!
                    </span>
                    <button 
                        onClick={handleSave}
                        className="flex items-center px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                    >
                        <Save size={18} className="mr-2" />
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
