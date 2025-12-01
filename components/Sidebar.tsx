import React from 'react';
import { LayoutDashboard, PlusCircle, PieChart, CheckCircle2, Settings } from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  user: { name: string; avatar: string; role?: string };
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, user }) => {
  const menuItems = [
    { id: 'dashboard', label: 'My OKRs', icon: LayoutDashboard },
    { id: 'create', label: 'Draft New', icon: PlusCircle },
    { id: 'review', label: 'Retrospective', icon: PieChart },
  ];

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col shrink-0">
      <div className="p-6 flex items-center space-x-3">
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
          <CheckCircle2 size={20} />
        </div>
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Lark OKR</h1>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id as AppView)}
              className={`w-full flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Icon size={18} className={`mr-3 ${isActive ? 'text-blue-600' : 'text-gray-500'}`} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="px-3 pb-2">
         <button
            onClick={() => onChangeView('settings')}
            className={`w-full flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                currentView === 'settings'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
          >
            <Settings size={18} className={`mr-3 ${currentView === 'settings' ? 'text-blue-600' : 'text-gray-500'}`} />
            Settings
          </button>
      </div>

      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <img 
            src={user.avatar} 
            alt="User" 
            className="w-9 h-9 rounded-full bg-gray-200 object-cover"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
            <p className="text-xs text-gray-500 truncate">{user.role || 'User'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};