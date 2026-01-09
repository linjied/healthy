
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  Heart, 
  Weight, 
  Zap, 
  Plus,
  ArrowRight,
  Activity,
  Droplets,
  Utensils,
  X,
  Dumbbell,
  Stethoscope,
  Pill,
  Clock,
  Sparkles,
  Loader2,
  RefreshCw,
  Moon,
  CalendarCheck,
  Bell,
  Check,
  Trash2
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { GoogleGenAI } from '@google/genai';
import { HealthState, VitalRecord, MealLog, ActivityLog, MedicalRecord, SleepRecord, HealthReminder } from '../types';

interface DashboardProps {
  data: HealthState;
  onAddMeal?: (meal: MealLog) => void;
  onAddVital?: (vital: VitalRecord) => void;
  onAddActivity?: (activity: ActivityLog) => void;
  onAddMedical?: (record: MedicalRecord) => void;
  onAddSleep?: (record: SleepRecord) => void;
  onAddReminder?: (reminder: HealthReminder) => void;
  onToggleReminder?: (id: string) => void;
  onDeleteReminder?: (id: string) => void;
}

const QuickModal = ({ title, isOpen, onClose, children }: { title: string, isOpen: boolean, onClose: () => void, children: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"><X size={20} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ 
  data, onAddMeal, onAddVital, onAddActivity, onAddMedical, onAddSleep, 
  onAddReminder, onToggleReminder, onDeleteReminder 
}) => {
  const [activeModal, setActiveModal] = useState<'meal' | 'vital' | 'exercise' | 'medical' | 'sleep' | 'reminder' | null>(null);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const [medicalForm, setMedicalForm] = useState({ title: '', hospital: '', diagnosis: '', suggestion: '' });
  const [sleepForm, setSleepForm] = useState({ bedtime: '23:00', wakeTime: '07:30', quality: 4 });
  const [reminderForm, setReminderForm] = useState({
    type: 'water' as HealthReminder['type'],
    title: '',
    time: '12:00',
    days: [1, 2, 3, 4, 5]
  });

  const latestVitals = data.vitals[0];
  const lastSleep = data.sleepRecords[data.sleepRecords.length - 1];
  const activeMedications = data.medications.filter(m => m.isActive);

  // Browser Notification Permission Request
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Notification Checker Logic
  useEffect(() => {
    const checkReminders = () => {
      const now = new Date();
      const currentDay = now.getDay();
      const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
      
      data.reminders.forEach(reminder => {
        if (reminder.isEnabled && reminder.days.includes(currentDay) && reminder.time === currentTime) {
          const lastDate = reminder.lastNotified ? new Date(reminder.lastNotified).toLocaleDateString() : '';
          const todayDate = now.toLocaleDateString();
          
          if (lastDate !== todayDate) {
            // Send Notification
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("ZenHealth 提醒", {
                body: `${reminder.title}`,
                icon: "/favicon.ico"
              });
              // Ideally update lastNotified here via a prop call
            }
          }
        }
      });
    };

    const interval = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [data.reminders]);

  const getTodayPlan = () => {
    if (!data.weeklyPlan) return null;
    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const todayName = dayNames[new Date().getDay()];
    return data.weeklyPlan.days.find(d => d.day === todayName) || data.weeklyPlan.days[0];
  };
  const todayPlan = getTodayPlan();

  const vitalsHistory = data.vitals.slice().reverse().map(v => ({
    date: v.date.split('-').slice(1).join('/'),
    heartRate: v.heartRate,
    systolic: v.systolic,
    diastolic: v.diastolic,
    bloodSugar: v.bloodSugar || 0
  }));

  const bmi = latestVitals?.weight ? (latestVitals.weight / Math.pow(data.userProfile.height / 100, 2)).toFixed(1) : '--';

  const fetchAiInsight = async () => {
    if (isAiLoading) return;
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        基于以下健康数据，提供简短的今日健康洞察（50-100字）：
        用户：${data.userProfile.name}, ${data.userProfile.age}岁, 目标: ${data.userProfile.goals.join(', ')}。
        最新体征：体重${latestVitals?.weight}kg, BMI ${bmi}, 血压${latestVitals?.systolic}/${latestVitals?.diastolic}, 心率${latestVitals?.heartRate}。
        昨晚睡眠：${lastSleep?.duration}小时, 质量评分为${lastSleep?.quality}/5。
        最近饮食：${data.meals.slice(-2).map(m => m.content).join(', ')}。
        要求：结合体征和睡眠情况给出一个针对性的健康改进建议。使用温馨的中文鼓励语气。纯文本输出。
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiInsight(response.text || "保持良好的生活习惯，健康就在身边！");
    } catch (error) {
      console.error('AI Insight Error:', error);
      setAiInsight("暂时无法连接 AI 顾问，请稍后再试。");
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    fetchAiInsight();
  }, [data.vitals, data.sleepRecords]);

  const handleReminderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddReminder) {
      onAddReminder({
        id: Date.now().toString(),
        ...reminderForm,
        isEnabled: true
      });
    }
    setActiveModal(null);
    setReminderForm({ type: 'water', title: '', time: '12:00', days: [1, 2, 3, 4, 5] });
  };

  const handleSleepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddSleep) {
      const bed = new Date(`2024-01-01T${sleepForm.bedtime}`);
      const wake = new Date(`2024-01-01T${sleepForm.wakeTime}`);
      if (wake < bed) wake.setDate(wake.getDate() + 1);
      const duration = (wake.getTime() - bed.getTime()) / (1000 * 60 * 60);

      onAddSleep({
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
        bedtime: sleepForm.bedtime,
        wakeTime: sleepForm.wakeTime,
        duration: parseFloat(duration.toFixed(1)),
        quality: sleepForm.quality
      });
    }
    setActiveModal(null);
  };

  const handleMedicalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onAddMedical) {
      onAddMedical({ id: Date.now().toString(), date: new Date().toISOString().split('T')[0], ...medicalForm });
      setMedicalForm({ title: '', hospital: '', diagnosis: '', suggestion: '' });
    }
    setActiveModal(null);
  };

  const toggleDay = (day: number) => {
    setReminderForm(prev => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter(d => d !== day) : [...prev.days, day]
    }));
  };

  const getReminderIcon = (type: HealthReminder['type']) => {
    switch (type) {
      case 'water': return <Droplets size={16} className="text-blue-500" />;
      case 'medication': return <Pill size={16} className="text-rose-500" />;
      case 'exercise': return <Dumbbell size={16} className="text-indigo-500" />;
      case 'checkup': return <Stethoscope size={16} className="text-teal-500" />;
      default: return <Bell size={16} className="text-slate-500" />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">健康仪表盘</h2>
          <p className="text-slate-500">快速记录您的健康数据，保持生活律动。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setActiveModal('reminder')} className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl transition-all font-medium shadow-sm hover:-translate-y-0.5"><Bell size={18} />设置提醒</button>
          <button onClick={() => setActiveModal('sleep')} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl transition-all font-medium shadow-sm hover:-translate-y-0.5"><Moon size={18} />记录睡眠</button>
          <button onClick={() => setActiveModal('medical')} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl transition-all font-medium shadow-sm hover:-translate-y-0.5"><Stethoscope size={18} />记录医疗</button>
          <button onClick={() => setActiveModal('meal')} className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-xl transition-all font-medium shadow-sm hover:-translate-y-0.5"><Utensils size={18} />记录饮食</button>
          <button onClick={() => setActiveModal('vital')} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl transition-all font-medium shadow-sm hover:-translate-y-0.5"><Plus size={18} />记录体征</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gradient-to-r from-teal-600 to-emerald-600 rounded-3xl p-6 text-white shadow-xl shadow-teal-100/50 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500"><Sparkles size={120} /></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2"><div className="bg-white/20 p-2 rounded-lg backdrop-blur-md"><Sparkles size={20} className="text-emerald-100" /></div><h3 className="font-bold text-lg">AI 智能健康分析</h3></div>
              <button onClick={fetchAiInsight} disabled={isAiLoading} className="p-2 hover:bg-white/10 rounded-full transition-colors"><RefreshCw size={18} className={isAiLoading ? 'animate-spin' : ''} /></button>
            </div>
            <div className="min-h-[60px] flex items-center">
              {isAiLoading ? <div className="flex items-center gap-3 text-emerald-100/80 italic"><Loader2 size={18} className="animate-spin" />正在分析您的健康趋势...</div> : <p className="text-emerald-50 leading-relaxed font-medium">{aiInsight || "准备就绪，点击刷新获取您的专属健康建议。"}</p>}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm relative group overflow-hidden">
          <div className="absolute top-0 right-0 p-4 text-teal-100 group-hover:text-teal-500 transition-colors"><CalendarCheck size={80} /></div>
          <div className="relative z-10">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4"><CalendarCheck size={18} className="text-teal-600" /> 今日任务</h3>
            {todayPlan ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600 mt-1"><Utensils size={16} /></div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase">建议晚餐</p>
                    <p className="text-sm font-bold text-slate-700 line-clamp-1">{todayPlan.diet.dinner}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 mt-1"><Dumbbell size={16} /></div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase">今日运动</p>
                    <p className="text-sm font-bold text-slate-700">{todayPlan.exercise} ({todayPlan.exerciseDuration}min)</p>
                  </div>
                </div>
                <Link to="/plans" className="inline-flex items-center gap-1 text-xs font-bold text-teal-600 mt-2 hover:gap-2 transition-all">
                  查看完整周计划 <ArrowRight size={12} />
                </Link>
              </div>
            ) : (
              <div className="py-4">
                <p className="text-sm text-slate-500 mb-4">今天还没有制定计划哦</p>
                <Link to="/plans" className="bg-teal-50 text-teal-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-teal-100 transition-colors">
                  去生成 AI 计划
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group hover:border-indigo-200 transition-colors">
              <div className="flex items-center justify-between mb-2"><p className="text-slate-500 text-sm">昨晚睡眠</p><Moon size={16} className="text-indigo-400" /></div>
              <h3 className="text-2xl font-bold text-slate-900">{lastSleep?.duration || '--'} <span className="text-sm font-normal text-slate-400">小时</span></h3>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group hover:border-teal-200 transition-colors">
              <div className="flex items-center justify-between mb-2"><p className="text-slate-500 text-sm">平均心率</p><Heart size={16} className="text-rose-400" /></div>
              <h3 className="text-2xl font-bold text-slate-900">{latestVitals?.heartRate || '--'} <span className="text-sm font-normal text-slate-400">BPM</span></h3>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group hover:border-teal-200 transition-colors">
              <div className="flex items-center justify-between mb-2"><p className="text-slate-500 text-sm">空腹血糖</p><Droplets size={16} className="text-violet-400" /></div>
              <h3 className="text-2xl font-bold text-slate-900">{latestVitals?.bloodSugar || '--'} <span className="text-sm font-normal text-slate-400">mmol/L</span></h3>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group hover:border-teal-200 transition-colors">
              <div className="flex items-center justify-between mb-2"><p className="text-slate-500 text-sm">BMI 指数</p><TrendingUp size={16} className="text-emerald-400" /></div>
              <h3 className="text-2xl font-bold text-slate-900">{bmi} <span className="text-sm font-normal text-slate-400">{parseFloat(bmi) < 24 ? "正常" : "关注"}</span></h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3"><div className="p-2 bg-slate-50 rounded-lg text-slate-600"><Activity size={20} /></div><h3 className="font-bold text-slate-800">综合体征趋势</h3></div>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={vitalsHistory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                  <YAxis yAxisId="left" hide />
                  <YAxis yAxisId="right" orientation="right" hide />
                  <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                  <Line yAxisId="left" type="monotone" dataKey="heartRate" name="心率" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, fill: '#f43f5e', strokeWidth: 2, stroke: '#fff' }} />
                  <Line yAxisId="left" type="monotone" dataKey="systolic" name="收缩压" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: '#f59e0b', strokeWidth: 2, stroke: '#fff' }} />
                  <Line yAxisId="right" type="monotone" dataKey="bloodSugar" name="血糖" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:border-rose-200 transition-colors">
            <div className="flex items-center justify-between mb-4"><h3 className="font-bold text-slate-800 flex items-center gap-2"><Clock size={18} className="text-rose-500" /> 今日用药</h3><span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">{activeMedications.length} 项活跃</span></div>
            <div className="space-y-3">
              {activeMedications.length > 0 ? activeMedications.slice(0, 3).map(m => (<div key={m.id} className="flex items-center gap-3"><div className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center text-rose-500 shadow-sm"><Pill size={16} /></div><div className="min-w-0"><p className="text-sm font-bold text-slate-800 truncate">{m.name}</p><p className="text-xs text-slate-500">{m.frequency}</p></div></div>)) : <p className="text-xs text-slate-400 italic text-center py-2">今日无用药计划</p>}
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:border-blue-200 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 flex items-center gap-2"><Bell size={18} className="text-blue-500" /> 健康提醒</h3>
              <button onClick={() => setActiveModal('reminder')} className="text-xs font-bold text-blue-600 hover:underline">新增</button>
            </div>
            <div className="space-y-4">
              {data.reminders.length > 0 ? data.reminders.map(reminder => (
                <div key={reminder.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${reminder.isEnabled ? 'bg-blue-50/30 border-blue-100' : 'bg-slate-50 border-transparent opacity-60'}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm">
                      {getReminderIcon(reminder.type)}
                    </div>
                    <div>
                      <p className={`text-sm font-bold ${reminder.isEnabled ? 'text-slate-800' : 'text-slate-500 line-through'}`}>{reminder.title}</p>
                      <p className="text-[10px] text-slate-500">{reminder.time} · {reminder.days.length === 7 ? '每日' : '每周'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => onToggleReminder && onToggleReminder(reminder.id)}
                      className={`p-1.5 rounded-lg transition-colors ${reminder.isEnabled ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-400'}`}
                    >
                      <Check size={14} />
                    </button>
                    <button 
                      onClick={() => onDeleteReminder && onDeleteReminder(reminder.id)}
                      className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )) : (
                <p className="text-xs text-slate-400 italic text-center py-4">暂无健康提醒</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reminder Modal */}
      <QuickModal title="新增健康提醒" isOpen={activeModal === 'reminder'} onClose={() => setActiveModal(null)}>
        <form onSubmit={handleReminderSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">类型</label>
            <div className="grid grid-cols-5 gap-2">
              {[
                { type: 'water', icon: Droplets },
                { type: 'medication', icon: Pill },
                { type: 'exercise', icon: Dumbbell },
                { type: 'checkup', icon: Stethoscope },
                { type: 'other', icon: Bell }
              ].map(item => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setReminderForm(prev => ({ ...prev, type: item.type as any }))}
                  className={`p-3 rounded-xl flex flex-col items-center gap-1 transition-all ${reminderForm.type === item.type ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                >
                  <item.icon size={20} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">提醒名称</label>
            <input 
              required 
              placeholder="例：喝水、吃维C、拉伸" 
              value={reminderForm.title} 
              onChange={e => setReminderForm({...reminderForm, title: e.target.value})} 
              className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500" 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">时间</label>
              <input 
                type="time" 
                value={reminderForm.time} 
                onChange={e => setReminderForm({...reminderForm, time: e.target.value})} 
                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500" 
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">频率 (重复日期)</label>
            <div className="flex justify-between gap-1">
              {['日', '一', '二', '三', '四', '五', '六'].map((name, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => toggleDay(i)}
                  className={`w-10 h-10 rounded-full font-bold text-xs transition-all ${reminderForm.days.includes(i) ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-400'}`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-100">确认设置</button>
        </form>
      </QuickModal>

      <QuickModal title="记录昨晚睡眠" isOpen={activeModal === 'sleep'} onClose={() => setActiveModal(null)}>
        <form onSubmit={handleSleepSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">入睡时间</label>
              <input type="time" value={sleepForm.bedtime} onChange={e => setSleepForm({...sleepForm, bedtime: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">醒来时间</label>
              <input type="time" value={sleepForm.wakeTime} onChange={e => setSleepForm({...sleepForm, wakeTime: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">睡眠质量 (1-5 星)</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button key={star} type="button" onClick={() => setSleepForm({...sleepForm, quality: star})} className={`flex-1 py-2 rounded-xl transition-all ${sleepForm.quality === star ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 text-slate-400'}`}>{star}</button>
              ))}
            </div>
          </div>
          <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-indigo-100">保存记录</button>
        </form>
      </QuickModal>

      <QuickModal title="记录医疗报告" isOpen={activeModal === 'medical'} onClose={() => setActiveModal(null)}>
        <form onSubmit={handleMedicalSubmit} className="space-y-4">
          <input required placeholder="检查名称" value={medicalForm.title} onChange={e => setMedicalForm({...medicalForm, title: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500" />
          <input required placeholder="就诊医院" value={medicalForm.hospital} onChange={e => setMedicalForm({...medicalForm, hospital: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500" />
          <textarea required placeholder="医生诊断建议" value={medicalForm.diagnosis} onChange={e => setMedicalForm({...medicalForm, diagnosis: e.target.value})} className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-blue-500 h-24" />
          <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold">保存记录</button>
        </form>
      </QuickModal>
    </div>
  );
};

export default Dashboard;
