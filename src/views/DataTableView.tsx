import React, { useState, useMemo } from 'react';
import { FinancialRecord } from '../types';
import { updateFinancialData } from '../services/gasService';
import { Edit2, Save, X, Search, Loader2 } from 'lucide-react';

interface DataTableViewProps {
  data: FinancialRecord[];
  webAppUrl: string;
  onDataUpdate: (updatedRecord: FinancialRecord) => void;
}

const DataTableView: React.FC<DataTableViewProps> = ({ data, webAppUrl, onDataUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FinancialRecord | null>(null);
  const [saving, setSaving] = useState(false);

  // Extract columns
  const columns = useMemo(() => {
    if (data.length === 0) return [];
    // Ensure Date is first
    const otherCols = Object.keys(data[0]).filter(k => k !== 'date' && k !== 'id');
    return ['date', ...otherCols];
  }, [data]);

  // Filter Data
  const filteredData = useMemo(() => {
    return data.filter(row => {
      // Safe check for date existence and convert to string to avoid "undefined" errors
      const dateVal = row.date ? String(row.date) : '';
      return dateVal.toLowerCase().includes(searchTerm.toLowerCase());
    }).sort((a, b) => {
        const dateA = a.date ? new Date(a.date).getTime() : 0;
        const dateB = b.date ? new Date(b.date).getTime() : 0;
        return dateB - dateA;
    }); // Sort DESC
  }, [data, searchTerm]);

  const handleEdit = (record: FinancialRecord) => {
    if (!record.date) return; // Cannot edit records without a date key
    setEditingDate(record.date);
    setEditForm({ ...record });
  };

  const handleCancel = () => {
    setEditingDate(null);
    setEditForm(null);
  };

  const handleInputChange = (col: string, value: string) => {
    if (editForm) {
      setEditForm({ ...editForm, [col]: value });
    }
  };

  const handleSave = async () => {
    if (!editForm || !webAppUrl) return;
    setSaving(true);
    try {
      // 1. Call API to update Google Sheet
      await updateFinancialData(webAppUrl, editForm);
      
      // 2. Update Local State (Optimistic or wait for response)
      onDataUpdate(editForm);
      
      // 3. Close Edit Mode
      setEditingDate(null);
      setEditForm(null);
      alert('Đã lưu thành công!');
    } catch (error: any) {
      alert('Lỗi khi lưu dữ liệu: ' + (error.message || error));
    } finally {
      setSaving(false);
    }
  };

  if (data.length === 0) {
    return <div className="p-8 text-center text-slate-500">Chưa có dữ liệu.</div>;
  }

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Quản Lý Dữ Liệu</h2>
          <p className="text-slate-500 text-sm">Chỉnh sửa trực tiếp dữ liệu tỷ giá (Đồng bộ với Google Sheets).</p>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Tìm kiếm theo ngày..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1 flex flex-col">
        <div className="overflow-auto flex-1 custom-scrollbar">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
              <tr>
                {columns.map(col => (
                  <th key={col} className="px-6 py-4 font-semibold text-slate-700 capitalize border-b border-slate-200">
                    {col}
                  </th>
                ))}
                <th className="px-6 py-4 font-semibold text-slate-700 border-b border-slate-200 text-right">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredData.map((row, idx) => {
                // Use index as fallback key if date is missing
                const rowKey = row.date || `row-${idx}`;
                const isEditing = editingDate === row.date && !!row.date;
                
                return (
                  <tr key={rowKey} className={`hover:bg-slate-50 transition-colors ${isEditing ? 'bg-amber-50 hover:bg-amber-50' : ''}`}>
                    {columns.map(col => (
                      <td key={`${rowKey}-${col}`} className="px-6 py-3 text-slate-600">
                        {isEditing && editForm ? (
                          col === 'date' ? (
                            <span className="font-medium text-slate-500 cursor-not-allowed" title="Không thể đổi ngày (Khóa chính)">{editForm[col]}</span>
                          ) : (
                            <input 
                              type="text" 
                              value={editForm[col] !== undefined ? editForm[col] : ''} 
                              onChange={(e) => handleInputChange(col, e.target.value)}
                              className="w-full bg-white border border-amber-300 rounded px-2 py-1 text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          )
                        ) : (
                          <span className={col === 'date' ? 'font-medium text-slate-800' : ''}>
                            {row[col] !== undefined && row[col] !== null ? row[col] : ''}
                          </span>
                        )}
                      </td>
                    ))}
                    <td className="px-6 py-3 text-right">
                      {isEditing ? (
                        <div className="flex items-center justify-end space-x-2">
                          <button 
                            onClick={handleSave} 
                            disabled={saving}
                            className="p-1.5 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                          </button>
                          <button 
                            onClick={handleCancel}
                            disabled={saving}
                            className="p-1.5 bg-slate-200 text-slate-600 rounded hover:bg-slate-300"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => row.date && handleEdit(row)}
                          disabled={!row.date}
                          className={`p-1.5 rounded transition-colors ${!row.date ? 'text-slate-300 cursor-not-allowed' : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
          Hiển thị {filteredData.length} bản ghi. Nhấn vào biểu tượng bút chì để chỉnh sửa.
        </div>
      </div>
    </div>
  );
};

export default DataTableView;