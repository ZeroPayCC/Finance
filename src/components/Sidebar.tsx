import React from 'react';
import { ViewState } from '../types';
import { 
  LayoutDashboard, 
  LineChart, 
  Bot, 
  BarChart4, 
  Settings, 
  LogOut, 
  Wallet,
  Database
} from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, onLogout }) => {
  const menuItems = [
    { id: ViewState.EXECUTIVE_SUMMARY, label: 'Tổng quan', icon: LayoutDashboard },
    { id: ViewState.TABLE, label: 'Quản lý dữ liệu', icon: Database },
    { id: ViewState.ANALYTICS, label: 'Phân tích xu hướng', icon: LineChart },
    { id: ViewState.AUTOMATION, label: 'Automation Center', icon: Bot },
    { id: ViewState.ADVANCED_CHARTS, label: 'Biểu đồ nâng cao', icon: BarChart4 },
    { id: ViewState.SETTINGS, label: 'Cấu hình kết nối', icon: Settings },
  ];

  return (
    <div className="flex flex-col h-full w-64 bg-slate-900 text-white shadow-xl">
      <div className="p-6 flex items-center space-x-3 border-b border-slate-700">
        <Wallet className="w-8 h-8 text-emerald-400" />
        <span className="text-xl font-bold tracking-tight">FinMaster</span>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                isActive 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;