import React, { useState, useEffect } from 'react';
import { Save, Link, AlertCircle } from 'lucide-react';

interface SettingsViewProps {
  currentUrl: string;
  onSave: (url: string) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ currentUrl, onSave }) => {
  const [url, setUrl] = useState(currentUrl);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setUrl(currentUrl);
  }, [currentUrl]);

  const handleSave = () => {
    if (!url.startsWith('https://script.google.com/')) {
      setMessage({ type: 'error', text: 'URL không hợp lệ. Phải bắt đầu bằng https://script.google.com/...' });
      return;
    }
    onSave(url);
    setMessage({ type: 'success', text: 'Đã lưu cấu hình kết nối thành công!' });
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Cấu hình kết nối</h2>
        <p className="text-slate-500 mt-1">Liên kết ứng dụng với Google Sheets thông qua Apps Script URL.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-start space-x-4 mb-6">
          <div className="bg-blue-50 p-3 rounded-full">
            <Link className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-slate-800">Apps Script Web App URL</h3>
            <p className="text-sm text-slate-500 mb-4">
              Nhập URL triển khai (Deployment URL) từ dự án Google Apps Script của bạn. Đảm bảo quyền truy cập được đặt là "Anyone" (Bất kỳ ai).
            </p>
            
            <div className="flex gap-2">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/..."
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <button
                onClick={handleSave}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
              >
                <Save className="w-4 h-4" />
                Lưu
              </button>
            </div>
            
            {message && (
              <div className={`mt-4 p-3 rounded-lg flex items-center gap-2 text-sm ${
                message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
              }`}>
                {message.type === 'error' && <AlertCircle className="w-4 h-4" />}
                {message.text}
              </div>
            )}
          </div>
        </div>

        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
          <h4 className="font-semibold text-slate-700 mb-2 text-sm">Hướng dẫn nhanh:</h4>
          <ol className="list-decimal list-inside text-sm text-slate-600 space-y-1">
            <li>Mở dự án Google Apps Script của bạn.</li>
            <li>Chọn <strong>Deploy</strong> (Triển khai) &gt; <strong>New deployment</strong> (Triển khai mới).</li>
            <li>Chọn loại <strong>Web app</strong>.</li>
            <li>Mục <strong>Who has access</strong> (Ai có quyền truy cập), chọn <strong>Anyone</strong> (Bất kỳ ai).</li>
            <li>Copy URL được cung cấp và dán vào ô bên trên.</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;