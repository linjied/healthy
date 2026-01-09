
import React, { useState } from 'react';
import { Moon, Sun, Bed, Star, Plus, Calendar, Clock, Sparkles } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { SleepRecord } from '../types';

interface SleepTrackerProps {
  records: SleepRecord[];
  onAdd: (record: SleepRecord) => void;
}

const SleepTracker: React.FC<SleepTrackerProps> = ({ records, onAdd }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    bedtime: '23:00',
    wakeTime: '07:00',
    quality: 4,
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bed = new Date(`2024-01-01T${formData.bedtime}`);
    const wake = new Date(`2024-01-01T${formData.wakeTime}`);
    if (wake < bed) wake.setDate(wake.getDate() + 1);
    const duration = (wake.getTime() - bed.getTime()) / (1000 * 60 * 60);

    onAdd({
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      bedtime: formData.bedtime,
      wakeTime: formData.wakeTime,
      duration: parseFloat(duration.toFixed(1)),
      quality: formData.quality,
      notes: formData.notes
    });
    setShowForm(false);
  };

  const chartData = records.slice(-7).map(r => ({
    name: r.date.split('-').slice(1).join('/'),
    duration: r.duration,
    quality: r.quality
  }));

  const avgDuration = (records.reduce((acc, r) => acc + r.duration, 0) / records.length).toFixed(1);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">睡眠健康监控</h2>
          <p className="text-slate-500">追踪您的休息规律，提升日常精力。</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-indigo-700 transition-all font-bold shadow-lg shadow-indigo-100"
        >
          <Plus size={20} /> 记录睡眠
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-indigo-50 text-indigo-600 rounded-2xl"><Moon size={24} /></div>
          <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">平均时长</p>
            <h3 className="text-2xl font-bold text-slate-900">{avgDuration} <span className="text-sm font-normal">小时</span></h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="p-4 bg-amber-50 text-amber-600 rounded-2xl"><Star size={24} /></div>
          <div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">平均质量</p>
            <h3 className="text-2xl font-bold text-slate-900">良 (4.2/5)</h3>
          </div>
        </div>
        <div className="bg-indigo-600 p-6 rounded-3xl text-white shadow-lg shadow-indigo-100 flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md"><Sparkles size={24} /></div>
          <div>
            <p className="text-indigo-100 text-sm">睡眠分析建议</p>
            <p className="text-xs font-medium">您的黄金入睡时间在 23:15 左右。</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Calendar size={20} className="text-indigo-600" /> 最近 7 天时长趋势
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} unit="h" />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="duration" radius={[6, 6, 0, 0]} barSize={32}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.duration >= 7 ? '#6366f1' : '#fb7185'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <Clock size={20} className="text-indigo-600" /> 睡眠历史
          </h3>
          <div className="space-y-4">
            {records.slice().reverse().map(record => (
              <div key={record.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-indigo-600">{record.date}</span>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={10} className={i < record.quality ? 'fill-amber-400 text-amber-400' : 'text-slate-200'} />
                      ))}
                    </div>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">时长: {record.duration} 小时</h4>
                  <p className="text-xs text-slate-500">{record.bedtime} - {record.wakeTime}</p>
                </div>
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                  <Bed size={18} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowForm(false)}></div>
          <form onSubmit={handleSubmit} className="relative bg-white w-full max-w-md rounded-3xl p-8 space-y-5 shadow-2xl animate-in zoom-in-95">
            <h3 className="text-xl font-bold text-slate-800 mb-2">记录昨晚睡眠</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">入睡时间</label>
                <div className="relative">
                  <Moon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="time" value={formData.bedtime} onChange={e => setFormData({...formData, bedtime: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">醒来时间</label>
                <div className="relative">
                  <Sun className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="time" value={formData.wakeTime} onChange={e => setFormData({...formData, wakeTime: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">睡眠质量 (1-5 星)</label>
              <div className="flex gap-4">
                {[1, 2, 3, 4, 5].map(star => (
                  <button 
                    key={star} 
                    type="button" 
                    onClick={() => setFormData({...formData, quality: star})}
                    className={`flex-1 py-3 rounded-2xl transition-all font-bold ${formData.quality === star ? 'bg-amber-100 text-amber-600' : 'bg-slate-50 text-slate-400'}`}
                  >
                    {star}
                  </button>
                ))}
              </div>
            </div>
            <textarea placeholder="备注 (如: 做梦较多、中途醒来)" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 h-24 focus:ring-2 focus:ring-indigo-500" />
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-3 font-bold text-slate-400 hover:bg-slate-50 rounded-2xl transition-all">取消</button>
              <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">确认记录</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default SleepTracker;
