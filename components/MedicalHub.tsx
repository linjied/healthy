
import React, { useState } from 'react';
import { Stethoscope, Pill, FileText, Plus, Calendar, Hospital, ClipboardList, CheckCircle2, Circle, UserPlus, Info } from 'lucide-react';
import { MedicalRecord, MedicationRecord } from '../types';

interface MedicalHubProps {
  records: MedicalRecord[];
  medications: MedicationRecord[];
  onAddRecord: (record: MedicalRecord) => void;
  onAddMed: (med: MedicationRecord) => void;
  onToggleMed: (id: string) => void;
}

const MedicalHub: React.FC<MedicalHubProps> = ({ records, medications, onAddRecord, onAddMed, onToggleMed }) => {
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [showMedForm, setShowMedForm] = useState(false);

  const [recordForm, setRecordForm] = useState({ 
    date: new Date().toISOString().split('T')[0],
    title: '', 
    hospital: '', 
    doctor: '',
    diagnosis: '', 
    suggestion: '' 
  });
  const [medForm, setMedForm] = useState({ name: '', dosage: '', frequency: '' });

  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddRecord({
      id: Date.now().toString(),
      ...recordForm
    });
    setRecordForm({ 
      date: new Date().toISOString().split('T')[0],
      title: '', 
      hospital: '', 
      doctor: '',
      diagnosis: '', 
      suggestion: '' 
    });
    setShowRecordForm(false);
  };

  const handleMedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddMed({
      id: Date.now().toString(),
      isActive: true,
      startDate: new Date().toISOString().split('T')[0],
      ...medForm
    });
    setMedForm({ name: '', dosage: '', frequency: '' });
    setShowMedForm(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">医疗中心</h2>
          <p className="text-slate-500">记录您的诊疗历程与用药情况。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setShowRecordForm(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-all font-bold shadow-lg shadow-blue-100"
          >
            <Stethoscope size={18} /> 记录就医
          </button>
          <button 
            onClick={() => setShowMedForm(true)}
            className="flex items-center gap-2 bg-rose-600 text-white px-5 py-2.5 rounded-xl hover:bg-rose-700 transition-all font-bold shadow-lg shadow-rose-100"
          >
            <Pill size={18} /> 添加药品
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 诊疗记录流 */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="flex items-center gap-2 font-bold text-slate-800 text-lg">
            <ClipboardList className="text-blue-600" size={20} /> 历次就诊记录
          </h3>
          
          {records.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <FileText size={32} />
              </div>
              <p className="text-slate-500">暂无就诊记录，点击上方“记录就医”开始记录。</p>
            </div>
          ) : (
            <div className="relative border-l-2 border-slate-100 ml-3 pl-8 space-y-8">
              {records.map(record => (
                <div key={record.id} className="relative">
                  <div className="absolute -left-[41px] top-0 w-4 h-4 rounded-full bg-blue-600 border-4 border-white shadow-sm"></div>
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded uppercase">{record.date}</span>
                        <h4 className="text-lg font-bold text-slate-800">{record.title}</h4>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-slate-400">
                        <span className="flex items-center gap-1"><Hospital size={14} /> {record.hospital}</span>
                        {record.doctor && <span className="flex items-center gap-1"><UserPlus size={14} /> {record.doctor} 医生</span>}
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2 mb-1">
                          <Info size={14} className="text-blue-500" />
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">诊断结果</p>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">{record.diagnosis}</p>
                      </div>
                      <div className="bg-emerald-50/30 p-4 rounded-xl border border-emerald-100/50">
                        <div className="flex items-center gap-2 mb-1">
                          <CheckCircle2 size={14} className="text-emerald-500" />
                          <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">医嘱建议</p>
                        </div>
                        <p className="text-sm text-slate-600 italic leading-relaxed">“{record.suggestion}”</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 用药清单 */}
        <div className="space-y-6">
          <h3 className="flex items-center gap-2 font-bold text-slate-800 text-lg">
            <Pill className="text-rose-600" size={20} /> 当前服药清单
          </h3>
          <div className="space-y-4">
            {medications.length === 0 ? (
              <p className="text-sm text-slate-400 italic text-center py-4 bg-white rounded-2xl border border-slate-50">暂无服药信息</p>
            ) : medications.map(med => (
              <div key={med.id} className={`p-4 rounded-2xl border transition-all ${med.isActive ? 'bg-white border-rose-100 shadow-sm' : 'bg-slate-50 border-transparent opacity-60'}`}>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${med.isActive ? 'bg-rose-50 text-rose-600' : 'bg-slate-200 text-slate-500'}`}>
                      <Pill size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{med.name}</h4>
                      <p className="text-xs text-slate-500">{med.dosage} · {med.frequency}</p>
                    </div>
                  </div>
                  <button onClick={() => onToggleMed(med.id)} className={`p-1 transition-colors ${med.isActive ? 'text-rose-500 hover:text-rose-600' : 'text-slate-400 hover:text-slate-600'}`}>
                    {med.isActive ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="bg-blue-600 p-6 rounded-3xl text-white shadow-xl shadow-blue-100/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Info size={80} /></div>
            <h4 className="font-bold mb-2 relative z-10">健康提示</h4>
            <p className="text-blue-100 text-xs relative z-10 leading-relaxed">定期整理您的病历记录，有助于 AI 助手为您提供更精准的健康分析和个性化建议。</p>
          </div>
        </div>
      </div>

      {/* 记录就医弹窗表单 */}
      {showRecordForm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowRecordForm(false)}></div>
          <form onSubmit={handleRecordSubmit} className="relative bg-white w-full max-w-lg rounded-3xl p-8 space-y-4 shadow-2xl animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-slate-800">记录新的就医信息</h3>
              <button type="button" onClick={() => setShowRecordForm(false)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-full"><Plus size={24} className="rotate-45" /></button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">就诊日期</label>
                <input required type="date" value={recordForm.date} onChange={e => setRecordForm({...recordForm, date: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">就诊医院</label>
                <div className="relative">
                  <Hospital className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input required placeholder="医院名称" value={recordForm.hospital} onChange={e => setRecordForm({...recordForm, hospital: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">医生姓名</label>
                <div className="relative">
                  <UserPlus className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input placeholder="医生姓名 (可选)" value={recordForm.doctor} onChange={e => setRecordForm({...recordForm, doctor: e.target.value})} className="w-full pl-10 pr-4 py-3 bg-slate-50 border-none rounded-xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">就诊原因</label>
                <input required placeholder="如：感冒、例行体检" value={recordForm.title} onChange={e => setRecordForm({...recordForm, title: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">诊断结论</label>
              <textarea required placeholder="医生给出的初步诊断或检查结果" value={recordForm.diagnosis} onChange={e => setRecordForm({...recordForm, diagnosis: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500 h-20 resize-none" />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">医嘱建议</label>
              <textarea required placeholder="医生的建议、注意事项或处方说明" value={recordForm.suggestion} onChange={e => setRecordForm({...recordForm, suggestion: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500 h-24 resize-none" />
            </div>

            <div className="flex gap-3 pt-4">
              <button type="button" onClick={() => setShowRecordForm(false)} className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all border border-slate-100">取消</button>
              <button type="submit" className="flex-1 py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">保存记录</button>
            </div>
          </form>
        </div>
      )}

      {showMedForm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowMedForm(false)}></div>
          <form onSubmit={handleMedSubmit} className="relative bg-white w-full max-w-md rounded-3xl p-8 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-slate-800">添加新的药品</h3>
              <button type="button" onClick={() => setShowMedForm(false)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-full"><Plus size={24} className="rotate-45" /></button>
            </div>
            <input required placeholder="药品名称" value={medForm.name} onChange={e => setMedForm({...medForm, name: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-rose-500" />
            <input required placeholder="单次剂量 (如: 1片)" value={medForm.dosage} onChange={e => setMedForm({...medForm, dosage: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-rose-500" />
            <select required value={medForm.frequency} onChange={e => setMedForm({...medForm, frequency: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-rose-500">
              <option value="">选择频率</option>
              <option>每日一次</option>
              <option>每日两次</option>
              <option>每日三次</option>
              <option>每晚一次</option>
              <option>随餐服用</option>
              <option>必要时服用</option>
            </select>
            <div className="flex gap-3 pt-4">
              <button type="button" onClick={() => setShowMedForm(false)} className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all border border-slate-100">取消</button>
              <button type="submit" className="flex-1 py-3 bg-rose-600 text-white font-bold rounded-2xl hover:bg-rose-700 transition-all shadow-lg shadow-rose-100">确认添加</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MedicalHub;
