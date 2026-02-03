import React, { useState, useMemo } from 'react';
import { FinancialRecord } from '../types';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { CalendarDays, CalendarRange, CalendarClock, Calendar } from 'lucide-react';

interface InteractiveAnalyticsProps {
  data: FinancialRecord[];
}

type TimeRange = 'day' | 'week' | 'quarter' | 'year';

const InteractiveAnalytics: React.FC<InteractiveAnalyticsProps> = ({ data }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('day');

  // Extract available currencies
  const currencies = useMemo(() => {
    if (data.length === 0) return [];
    return Object.keys(data[0]).filter(k => k !== 'date' && k !== 'id');
  }, [data]);

  // Colors for different lines
  const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Helper: Get Week Number
  const getWeekNumber = (d: Date) => {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    return `${d.getUTCFullYear()}-W${weekNo}`;
  };

  const getQuarter = (d: Date) => {
    const month = d.getMonth() + 1;
    const quarter = Math.ceil(month / 3);
    return `${d.getFullYear()}-Q${quarter}`;
  };

  const chartData = useMemo(() => {
    if (data.length === 0) return [];

    // 1. Pre-process: Sort and Parse numbers (CRITICAL FIX: Remove commas)
    const cleanData = [...data]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(item => {
        const numericItem: any = {
          dateObj: new Date(item.date),
          originalDate: item.date,
        };
        
        currencies.forEach(curr => {
           const val = item[curr];
           const numericVal = typeof val === 'string' 
                ? parseFloat(val.replace(/,/g, '')) 
                : Number(val);
           numericItem[curr] = isNaN(numericVal) ? 0 : numericVal;
        });
        
        return numericItem;
      });

    // 2. Aggregate based on TimeRange
    if (timeRange === 'day') {
      return cleanData.map(d => {
         const result: any = {
             date: d.originalDate,
             timestamp: d.dateObj.getTime(),
         };
         currencies.forEach(c => result[c] = d[c]);
         return result;
      });
    }

    // Grouping Logic
    const groups: Record<string, { count: number; timestamp: number; sums: Record<string, number> }> = {};

    cleanData.forEach(item => {
      let key = '';
      if (timeRange === 'week') key = getWeekNumber(item.dateObj);
      else if (timeRange === 'quarter') key = getQuarter(item.dateObj);
      else if (timeRange === 'year') key = item.dateObj.getFullYear().toString();

      if (!groups[key]) {
        groups[key] = { count: 0, timestamp: item.dateObj.getTime(), sums: {} };
        currencies.forEach(c => groups[key].sums[c] = 0);
      }
      
      groups[key].count += 1;
      currencies.forEach(c => {
         groups[key].sums[c] += item[c];
      });
    });

    // Calculate Averages
    return Object.entries(groups).map(([key, groupData]) => {
        const result: any = {
            date: key,
            timestamp: groupData.timestamp
        };
        currencies.forEach(c => {
            result[c] = groupData.count > 0 ? parseFloat((groupData.sums[c] / groupData.count).toFixed(2)) : 0;
        });
        return result;
    });

  }, [data, currencies, timeRange]);

  const formatXAxis = (tickItem: string) => {
    if (timeRange === 'day') {
      const d = new Date(tickItem);
      return isNaN(d.getTime()) ? tickItem : d.toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'});
    }
    if (timeRange === 'week') return tickItem.replace('-', '\n');
    return tickItem;
  };

  if (data.length === 0) {
    return <div className="p-8 text-center text-slate-500">Chưa có dữ liệu để phân tích.</div>;
  }

  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6 gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Phân Tích Đa Chiều</h2>
           <p className="text-slate-500 text-sm">So sánh xu hướng tất cả các loại tiền tệ cùng lúc.</p>
        </div>
        
        <div className="bg-white p-1 rounded-lg border border-slate-200 shadow-sm flex items-center">
            <button 
              onClick={() => setTimeRange('day')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center space-x-1 transition-colors ${timeRange === 'day' ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Ngày</span>
            </button>
            <button 
              onClick={() => setTimeRange('week')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center space-x-1 transition-colors ${timeRange === 'week' ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <CalendarRange className="w-3.5 h-3.5" />
              <span>Tuần</span>
            </button>
            <button 
              onClick={() => setTimeRange('quarter')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center space-x-1 transition-colors ${timeRange === 'quarter' ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Quý</span>
            </button>
            <button 
              onClick={() => setTimeRange('year')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium flex items-center space-x-1 transition-colors ${timeRange === 'year' ? 'bg-emerald-100 text-emerald-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Năm</span>
            </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex-1 min-h-[400px]">
        <h3 className="text-lg font-semibold text-slate-700 mb-6 flex items-center gap-2">
            <span className="w-2 h-6 bg-emerald-500 rounded-sm"></span>
            Biểu đồ tổng hợp ({currencies.length} currencies)
        </h3>
        
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
                dataKey="date" 
                tick={{fontSize: 12, fill: '#64748b'}} 
                axisLine={false}
                tickLine={false}
                tickFormatter={formatXAxis}
                interval={timeRange === 'day' ? 'preserveStartEnd' : 0} 
                minTickGap={30}
            />
            <YAxis 
                tick={{fontSize: 12, fill: '#64748b'}} 
                axisLine={false}
                tickLine={false}
                domain={['auto', 'auto']}
                tickFormatter={(val) => val.toLocaleString()}
            />
            <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                labelFormatter={(label) => `Thời gian: ${label}`}
                formatter={(value: number) => value.toLocaleString()}
            />
            <Legend />
            {currencies.map((curr, index) => (
                <Line 
                    key={curr}
                    type="monotone" 
                    dataKey={curr} 
                    stroke={colors[index % colors.length]} 
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6 }}
                />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default InteractiveAnalytics;