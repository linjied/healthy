
import React, { useState } from 'react';
import { VitalRecord } from '../types';
import { Plus, Heart, Weight, Activity, Calendar, Trash2 } from 'lucide-react';

interface VitalsTrackerProps {
  vitals: VitalRecord[];
  onAdd: (record: VitalRecord) => void;
}

const VitalsTracker: React.FC<VitalsTrackerProps> = ({ vitals, onAdd }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    weight: '',
    systolic: '',
    diastolic: '',
    heartRate: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: VitalRecord = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      weight: parseFloat(formData.weight),
      systolic: parseInt(formData.systolic),
      diastolic: parseInt(formData.diastolic),
      heartRate: parseInt(formData.heartRate),
    };
    onAdd(newRecord);
    setShowForm(false);
    setFormData({ weight: '', systolic: '', diastolic: '', heartRate: '' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">健康指标管理</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-teal-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 hover:bg-teal-700 transition-all"
        >
          {showForm ? '取消' : <><Plus size={18} /> 新增记录</>}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-md grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-in slide-in-from-top-4 duration-300">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">体重 (kg)</label>
            <input 
              required
              type="number" step="0.1" 
              value={formData.weight}
              onChange={e => setFormData({...formData, weight: e.target.value})}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">收缩压 (mmHg)</label>
            <input 
              required
              type="number" 
              value={formData.systolic}
              onChange={e => setFormData({...formData, systolic: e.target.value})}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">舒张压 (mmHg)</label>
            <input 
              required
              type="number" 
              value={formData.diastolic}
              onChange={e => setFormData({...formData, diastolic: e.target.value})}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">心率 (BPM)</label>
            <input 
              required
              type="number" 
              value={formData.heartRate}
              onChange={e => setFormData({...formData, heartRate: e.target.value})}
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            />
          </div>
          <div className="md:col-span-2 lg:col-span-4 flex justify-end">
            <button type="submit" className="bg-teal-600 text-white px-8 py-2 rounded-lg hover:bg-teal-700 transition-all font-semibold">
              确认提交
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">日期</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">体重</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">血压</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">心率</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-600">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vitals.map(record => (
                <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-900">
                      <Calendar size={16} className="text-slate-400" />
                      {record.date}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">{record.weight} kg</td>
                  <td className="px-6 py-4 text-slate-600">{record.systolic}/{record.diastolic} mmHg</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 text-rose-600 font-medium">
                      <Heart size={14} fill="currentColor" />
                      {record.heartRate}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button className="p-2 text-slate-400 hover:text-rose-600 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VitalsTracker;
