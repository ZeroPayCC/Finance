import React, { useState } from 'react';
import { triggerAutomation } from '../services/gasService';
import { Presentation, Mail, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface AutomationCenterProps {
  webAppUrl: string;
}

const AutomationCenter: React.FC<AutomationCenterProps> = ({ webAppUrl }) => {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  const handleAction = async (action: 'syncSlides' | 'sendEmail', label: string) => {
    setLoadingAction(action);
    setStatus(null);
    try {
      const result = await triggerAutomation(webAppUrl, action);
      // Use message from backend if available, otherwise default
      const msg = result.message || `${label} đã hoàn tất.`;
      setStatus({ type: 'success', msg: `Thành công: ${msg}` });
    } catch (error: any) {
      setStatus({ type: 'error', msg: `Thất bại: ${error.message || 'Có lỗi xảy ra.'}` });
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Automation Center</h2>
      <p className="text-slate-500 mb-8">Quản lý và thực thi các tác vụ tự động hóa với Google Workspace.</p>

      {status && (
        <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
            status.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
            {status.type === 'success' ? <CheckCircle2 className="w-5 h-5"/> : <AlertCircle className="w-5 h-5"/>}
            <span>{status.msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sync to Slides Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-200 transition-colors group">
          <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Presentation className="w-6 h-6 text-amber-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Đồng bộ sang Google Slides</h3>
          <p className="text-slate-500 text-sm mb-6 h-12">
            Tự động cập nhật biểu đồ và số liệu mới nhất vào bài thuyết trình báo cáo tài chính hàng tuần.
          </p>
          <button
            onClick={() => handleAction('syncSlides', 'Đồng bộ Slides')}
            disabled={!!loadingAction}
            className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 transition-all ${
                loadingAction === 'syncSlides' 
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-amber-500 hover:bg-amber-600 text-white shadow-lg hover:shadow-amber-500/30'
            }`}
          >
            {loadingAction === 'syncSlides' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Presentation className="w-5 h-5" />}
            <span>{loadingAction === 'syncSlides' ? 'Đang xử lý...' : 'Chạy tác vụ ExportFromAI'}</span>
          </button>
        </div>

        {/* Send Email Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-200 transition-colors group">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Mail className="w-6 h-6 text-blue-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Gửi Tóm Tắt Qua Email</h3>
          <p className="text-slate-500 text-sm mb-6 h-12">
            Soạn thảo và gửi email tóm tắt chỉ số KPI quan trọng đến danh sách các bên liên quan.
          </p>
          <button
            onClick={() => handleAction('sendEmail', 'Gửi Email')}
            disabled={!!loadingAction}
            className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 transition-all ${
                loadingAction === 'sendEmail'
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-blue-600/30'
            }`}
          >
             {loadingAction === 'sendEmail' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />}
             <span>{loadingAction === 'sendEmail' ? 'Đang xử lý...' : 'Gửi báo cáo ngay'}</span>
          </button>
        </div>
      </div>
      
      {!webAppUrl && (
          <div className="mt-8 p-4 bg-yellow-50 text-yellow-800 rounded-lg text-sm text-center">
              Lưu ý: Bạn chưa cấu hình URL kết nối. Vui lòng vào mục "Cấu hình kết nối" để nhập Web App URL.
          </div>
      )}
    </div>
  );
};

export default AutomationCenter;