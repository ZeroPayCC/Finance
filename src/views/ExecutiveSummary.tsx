import React, { useMemo } from 'react';
import { FinancialRecord, KPI } from '../types';
import { ArrowUpRight, ArrowDownRight, DollarSign, TrendingUp, Calendar } from 'lucide-react';

interface ExecutiveSummaryProps {
  data: FinancialRecord[];
  loading: boolean;
}

const ExecutiveSummary: React.FC<ExecutiveSummaryProps> = ({ data, loading }) => {
  const kpis = useMemo(() => {
    if (data.length < 2) return [];

    // Sort by date
    const sortedData = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    const latest = sortedData[sortedData.length - 1];
    const previous = sortedData[sortedData.length - 2];

    const kpiList: KPI[] = [];
    const keys = Object.keys(latest).filter(k => k !== 'date' && k !== 'id');

    keys.forEach(currency => {
      // Helper to safely parse numbers from strings that might contain commas
      const parseVal = (val: string | number) => {
          if (typeof val === 'number') return val;
          return parseFloat(String(val).replace(/,/g, '')) || 0;
      };

      const currentRate = parseVal(latest[currency]);
      const prevRate = parseVal(previous[currency]);
      const change = currentRate - prevRate;
      const percentChange = prevRate !== 0 ? (change / prevRate) * 100 : 0;

      kpiList.push({
        currency,
        currentRate,
        previousRate: prevRate,
        change,
        percentChange
      });
    });

    return kpiList;
  }, [data]);

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Đang tải dữ liệu báo cáo...</div>;
  }

  if (data.length === 0) {
    return <div className="p-8 text-center text-slate-500">Chưa có dữ liệu. Vui lòng kết nối nguồn dữ liệu ở mục Cấu hình.</div>;
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Báo Cáo Điều Hành</h2>
            <p className="text-slate-500 text-sm mt-1">Tình hình tỷ giá và biến động thị trường hôm nay.</p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-slate-500 bg-white px-3 py-1.5 rounded-full border shadow-sm">
             <Calendar className="w-4 h-4" />
             <span>Dữ liệu cập nhật: {data[data.length -1]?.date}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => (
          <div key={kpi.currency} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-slate-100 rounded-lg text-slate-600 font-bold max-w-[120px] truncate" title={kpi.currency}>
                    {kpi.currency}
                </div>
              </div>
              <div className={`flex items-center space-x-1 text-sm font-medium px-2 py-1 rounded-full ${
                kpi.percentChange >= 0 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-red-100 text-red-700'
              }`}>
                {kpi.percentChange >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                <span>{Math.abs(kpi.percentChange).toFixed(2)}%</span>
              </div>
            </div>
            
            <div className="space-y-1">
              <p className="text-slate-500 text-xs uppercase font-semibold tracking-wider">Tỷ giá hiện tại</p>
              <h3 className="text-2xl font-bold text-slate-900">
                {kpi.currentRate.toLocaleString('vi-VN')}
              </h3>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-sm">
               <span className="text-slate-400">Hôm qua</span>
               <span className="font-medium text-slate-600">{kpi.previousRate.toLocaleString('vi-VN')}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExecutiveSummary;