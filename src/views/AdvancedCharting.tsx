import React, { useState, useMemo } from 'react';
import { FinancialRecord } from '../types';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  AreaChart, 
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ComposedChart
} from 'recharts';
import { Settings2 } from 'lucide-react';

interface AdvancedChartingProps {
  data: FinancialRecord[];
}

type ChartType = 'line' | 'bar' | 'area' | 'composed';

const AdvancedCharting: React.FC<AdvancedChartingProps> = ({ data }) => {
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>([]);

  const allCurrencies = useMemo(() => {
    if (data.length === 0) return [];
    return Object.keys(data[0]).filter(k => k !== 'date' && k !== 'id');
  }, [data]);

  // Init selection
  React.useEffect(() => {
    if (allCurrencies.length > 0 && selectedCurrencies.length === 0) {
      setSelectedCurrencies(allCurrencies.slice(0, 2)); // Select first two by default
    }
  }, [allCurrencies]);

  const toggleCurrency = (currency: string) => {
    if (selectedCurrencies.includes(currency)) {
      setSelectedCurrencies(selectedCurrencies.filter(c => c !== currency));
    } else {
      setSelectedCurrencies([...selectedCurrencies, currency]);
    }
  };

  const chartData = useMemo(() => {
     // Limit to last 30 entries for cleaner chart view
     // And parse Strings to Numbers
    return [...data]
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(-30)
        .map(item => {
            const newItem: any = { ...item };
            Object.keys(item).forEach(key => {
                if (key !== 'date' && key !== 'id') {
                    const val = item[key];
                    const numericVal = typeof val === 'string' 
                        ? parseFloat(val.replace(/,/g, '')) 
                        : Number(val);
                    newItem[key] = isNaN(numericVal) ? 0 : numericVal;
                }
            });
            return newItem;
        });
  }, [data]);

  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
    };
    const colors = ['#0ea5e9', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444'];

    const renderDataSeries = () => {
      return selectedCurrencies.map((curr, index) => {
        const color = colors[index % colors.length];
        if (chartType === 'line') {
          return <Line key={curr} type="monotone" dataKey={curr} stroke={color} strokeWidth={2} dot={false} />;
        }
        if (chartType === 'bar') {
          return <Bar key={curr} dataKey={curr} fill={color} />;
        }
        if (chartType === 'area') {
           return <Area key={curr} type="monotone" dataKey={curr} stackId="1" stroke={color} fill={color} />;
        }
        if (chartType === 'composed') {
             // Mix: First one bar, rest lines
             if (index === 0) return <Bar key={curr} dataKey={curr} fill={color} opacity={0.6} />;
             return <Line key={curr} type="monotone" dataKey={curr} stroke={color} strokeWidth={2} />;
        }
        return null;
      });
    };

    const ChartComponent = {
        line: LineChart,
        bar: BarChart,
        area: AreaChart,
        composed: ComposedChart
    }[chartType];

    return (
      <ResponsiveContainer width="100%" height={400}>
        <ChartComponent {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis 
            dataKey="date" 
            tick={{fontSize: 10}} 
            tickFormatter={(val) => {
                 const d = new Date(val);
                 return isNaN(d.getTime()) ? val : d.toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'});
            }} 
          />
          <YAxis tick={{fontSize: 12}} tickFormatter={(val) => val.toLocaleString()}/>
          <Tooltip 
             contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
             labelStyle={{ color: '#64748b' }}
             formatter={(value: number) => value.toLocaleString()}
          />
          <Legend />
          {renderDataSeries()}
        </ChartComponent>
      </ResponsiveContainer>
    );
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-start mb-6">
         <div>
            <h2 className="text-2xl font-bold text-slate-800">Visualizer Pro</h2>
            <p className="text-slate-500 text-sm">Tùy chỉnh biểu đồ để so sánh dữ liệu đa chiều.</p>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Controls */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit">
            <div className="flex items-center space-x-2 mb-4 text-slate-800 font-semibold">
                <Settings2 className="w-5 h-5 text-emerald-600" />
                <span>Cấu hình</span>
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-slate-600 mb-2">Loại biểu đồ</label>
                <div className="space-y-2">
                    {['line', 'bar', 'area', 'composed'].map(t => (
                        <button
                            key={t}
                            onClick={() => setChartType(t as ChartType)}
                            className={`w-full text-left px-3 py-2 rounded-md text-sm capitalize transition-colors ${
                                chartType === t 
                                ? 'bg-emerald-50 text-emerald-700 font-medium border border-emerald-200' 
                                : 'text-slate-600 hover:bg-slate-50'
                            }`}
                        >
                            {t === 'composed' ? 'Hỗn hợp (Bar + Line)' : t} Chart
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-600 mb-2">Đơn vị tiền tệ</label>
                <div className="space-y-1.5 max-h-60 overflow-y-auto custom-scrollbar">
                    {allCurrencies.map(c => (
                        <label key={c} className="flex items-center space-x-2 cursor-pointer p-1.5 hover:bg-slate-50 rounded">
                            <input 
                                type="checkbox" 
                                checked={selectedCurrencies.includes(c)}
                                onChange={() => toggleCurrency(c)}
                                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 border-slate-300"
                            />
                            <span className="text-sm text-slate-700 max-w-[150px] truncate" title={c}>{c}</span>
                        </label>
                    ))}
                </div>
            </div>
        </div>

        {/* Chart Area */}
        <div className="lg:col-span-3 bg-white p-6 rounded-xl border border-slate-200 shadow-sm min-h-[500px] flex flex-col justify-center">
            {selectedCurrencies.length > 0 ? renderChart() : (
                <div className="text-center text-slate-400">
                    Chọn ít nhất một loại tiền tệ để hiển thị.
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedCharting;