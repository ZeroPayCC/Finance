import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import LoginView from './views/LoginView';
import ExecutiveSummary from './views/ExecutiveSummary';
import InteractiveAnalytics from './views/InteractiveAnalytics';
import AutomationCenter from './views/AutomationCenter';
import AdvancedCharting from './views/AdvancedCharting';
import SettingsView from './views/SettingsView';
import DataTableView from './views/DataTableView';
import { ViewState, FinancialRecord } from './types';
import { fetchFinancialData } from './services/gasService';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.LOGIN);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [webAppUrl, setWebAppUrl] = useState('');
  const [data, setData] = useState<FinancialRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Load saved config on mount
  useEffect(() => {
    const savedUrl = localStorage.getItem('gas_webapp_url');
    if (savedUrl) setWebAppUrl(savedUrl);
    
    // Check if session exists (mock)
    const session = sessionStorage.getItem('auth_session');
    if (session) {
      setIsAuthenticated(true);
      setView(ViewState.EXECUTIVE_SUMMARY);
    }
  }, []);

  // Fetch data when URL is set and user is authenticated
  useEffect(() => {
    if (isAuthenticated && webAppUrl) {
      const loadData = async () => {
        setLoadingData(true);
        try {
          const result = await fetchFinancialData(webAppUrl);
          if (Array.isArray(result)) {
             setData(result);
          } else {
             console.error("Data format incorrect", result);
          }
        } catch (error) {
          console.error("Failed to load data", error);
        } finally {
          setLoadingData(false);
        }
      };
      loadData();
    }
  }, [isAuthenticated, webAppUrl]);

  const handleLogin = () => {
    setIsAuthenticated(true);
    sessionStorage.setItem('auth_session', 'true');
    setView(ViewState.EXECUTIVE_SUMMARY);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('auth_session');
    setView(ViewState.LOGIN);
  };

  const handleSaveSettings = (url: string) => {
    setWebAppUrl(url);
    localStorage.setItem('gas_webapp_url', url);
    // Trigger re-fetch logic via useEffect
  };

  // Callback to update local data after editing in TableView
  const handleLocalDataUpdate = (updatedRecord: FinancialRecord) => {
    setData(prevData => prevData.map(item => 
      item.date === updatedRecord.date ? updatedRecord : item
    ));
  };

  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (view) {
      case ViewState.EXECUTIVE_SUMMARY:
        return <ExecutiveSummary data={data} loading={loadingData} />;
      case ViewState.TABLE:
        return (
          <DataTableView 
            data={data} 
            webAppUrl={webAppUrl} 
            onDataUpdate={handleLocalDataUpdate} 
          />
        );
      case ViewState.ANALYTICS:
        return <InteractiveAnalytics data={data} />;
      case ViewState.AUTOMATION:
        return <AutomationCenter webAppUrl={webAppUrl} />;
      case ViewState.ADVANCED_CHARTS:
        return <AdvancedCharting data={data} />;
      case ViewState.SETTINGS:
        return <SettingsView currentUrl={webAppUrl} onSave={handleSaveSettings} />;
      default:
        return <ExecutiveSummary data={data} loading={loadingData} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        currentView={view} 
        onChangeView={setView} 
        onLogout={handleLogout} 
      />
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white shadow-sm border-b border-slate-200 h-16 flex items-center px-8 justify-between z-10">
           <h1 className="text-xl font-semibold text-slate-800">
             {view === ViewState.EXECUTIVE_SUMMARY && 'Tổng Quan'}
             {view === ViewState.TABLE && 'Quản Lý Dữ Liệu'}
             {view === ViewState.ANALYTICS && 'Phân Tích'}
             {view === ViewState.AUTOMATION && 'Tự Động Hóa'}
             {view === ViewState.ADVANCED_CHARTS && 'Biểu Đồ Nâng Cao'}
             {view === ViewState.SETTINGS && 'Cài Đặt'}
           </h1>
           {loadingData && (
             <div className="flex items-center text-emerald-600 text-sm animate-pulse">
               <Loader2 className="w-4 h-4 mr-2 animate-spin" />
               Đang đồng bộ dữ liệu...
             </div>
           )}
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-6 custom-scrollbar">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;