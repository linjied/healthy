
import React, { useState } from 'react';
import { MealLog, ActivityLog } from '../types';
import { Utensils, Zap, Clock, Flame, Plus, X, Dumbbell, PieChart } from 'lucide-react';

interface NutritionLogProps {
  meals: MealLog[];
  activities: ActivityLog[];
  onAddMeal: (meal: MealLog) => void;
  onAddActivity: (activity: ActivityLog) => void;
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

const NutritionLog: React.FC<NutritionLogProps> = ({ meals, activities, onAddMeal, onAddActivity }) => {
  const [activeTab, setActiveTab] = useState<'meals' | 'activities'>('meals');
  const [showMealForm, setShowMealForm] = useState(false);
  const [showActivityForm, setShowActivityForm] = useState(false);

  const [mealFormData, setMealFormData] = useState({
    type: '早餐' as MealLog['type'],
    content: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: ''
  });

  const [activityFormData, setActivityFormData] = useState({
    type: '',
    duration: '',
    calories: ''
  });

  // 今日统计
  const totals = {
    calories: meals.reduce((acc, m) => acc + m.calories, 0),
    protein: meals.reduce((acc, m) => acc + (m.protein || 0), 0),
    carbs: meals.reduce((acc, m) => acc + (m.carbs || 0), 0),
    fat: meals.reduce((acc, m) => acc + (m.fat || 0), 0),
    burned: activities.reduce((acc, a) => acc + a.calories, 0)
  };

  const handleMealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddMeal({
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      type: mealFormData.type,
      content: mealFormData.content,
      calories: parseInt(mealFormData.calories) || 0,
      protein: parseInt(mealFormData.protein) || 0,
      carbs: parseInt(mealFormData.carbs) || 0,
      fat: parseInt(mealFormData.fat) || 0
    });
    setShowMealForm(false);
    setMealFormData({ type: '早餐', content: '', calories: '', protein: '', carbs: '', fat: '' });
  };

  const handleActivitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddActivity({
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      type: activityFormData.type,
      duration: parseInt(activityFormData.duration) || 0,
      calories: parseInt(activityFormData.calories) || 0
    });
    setShowActivityForm(false);
    setActivityFormData({ type: '', duration: '', calories: '' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">饮食与运动日志</h2>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('meals')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'meals' ? 'bg-white shadow-sm text-teal-600' : 'text-slate-500'}`}
          >
            饮食
          </button>
          <button 
            onClick={() => setActiveTab('activities')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'activities' ? 'bg-white shadow-sm text-teal-600' : 'text-slate-500'}`}
          >
            运动
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-slate-700">{activeTab === 'meals' ? '今日饮食' : '今日运动'}</h3>
            <button 
              onClick={() => activeTab === 'meals' ? setShowMealForm(true) : setShowActivityForm(true)}
              className="flex items-center gap-1.5 text-sm font-bold text-teal-600 hover:text-teal-700 transition-colors"
            >
              <Plus size={16} /> 记录新{activeTab === 'meals' ? '饮食' : '运动'}
            </button>
          </div>

          {activeTab === 'meals' ? (
            meals.length > 0 ? meals.map(meal => (
              <div key={meal.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4 hover:border-teal-100 transition-all group">
                <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Utensils size={24} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-800">{meal.type} · {meal.content}</h4>
                    <span className="text-sm font-bold text-emerald-600">+{meal.calories} kcal</span>
                  </div>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 font-medium">
                       <span className="flex items-center gap-1"><Clock size={12} /> {meal.date}</span>
                    </div>
                    {/* 宏量元素展示 */}
                    <div className="flex gap-3">
                      <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-md font-bold">蛋 {meal.protein || 0}g</span>
                      <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md font-bold">碳 {meal.carbs || 0}g</span>
                      <span className="text-[10px] bg-rose-50 text-rose-600 px-2 py-0.5 rounded-md font-bold">脂 {meal.fat || 0}g</span>
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-slate-200">
                <p className="text-slate-400">今天还没有记录饮食哦</p>
              </div>
            )
          ) : (
            activities.length > 0 ? activities.map(activity => (
              <div key={activity.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 hover:border-teal-100 transition-colors">
                <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600">
                  <Zap size={24} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-800">{activity.type}</h4>
                    <span className="text-sm font-medium text-rose-600">-{activity.calories} kcal</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Clock size={12} /> {activity.duration} 分钟</span>
                    <span className="flex items-center gap-1"><Flame size={12} /> 高强度</span>
                  </div>
                </div>
              </div>
            )) : (
              <div className="bg-white rounded-2xl p-12 text-center border-2 border-dashed border-slate-200">
                <p className="text-slate-400">今天还没有记录运动哦</p>
              </div>
            )
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2"><PieChart size={18} className="text-teal-600" /> 今日摄入概览</h3>
            <div className="space-y-5">
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-500 font-medium">卡路里</span>
                  <span className="font-bold text-slate-800">
                    {totals.calories} / 2,100 <span className="text-slate-400 text-xs">kcal</span>
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-teal-500 transition-all duration-500" 
                    style={{ width: `${Math.min((totals.calories / 2100) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* 三大营养素统计 */}
              <div className="grid grid-cols-1 gap-3 pt-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-indigo-600">蛋白质</span>
                    <span className="text-slate-600">{totals.protein}g / 120g</span>
                  </div>
                  <div className="w-full h-1 bg-slate-50 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500" style={{ width: `${Math.min((totals.protein / 120) * 100, 100)}%` }}></div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-amber-600">碳水化合物</span>
                    <span className="text-slate-600">{totals.carbs}g / 250g</span>
                  </div>
                  <div className="w-full h-1 bg-slate-50 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-500" style={{ width: `${Math.min((totals.carbs / 250) * 100, 100)}%` }}></div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-rose-600">脂肪</span>
                    <span className="text-slate-600">{totals.fat}g / 60g</span>
                  </div>
                  <div className="w-full h-1 bg-slate-50 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-500" style={{ width: `${Math.min((totals.fat / 60) * 100, 100)}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
            <button 
              onClick={() => activeTab === 'meals' ? setShowMealForm(true) : setShowActivityForm(true)}
              className="w-full mt-8 bg-slate-900 text-white py-3 rounded-2xl text-sm font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-200"
            >
              <Plus size={18} /> 快速记录
            </button>
          </div>

          <div className="bg-teal-600 p-6 rounded-3xl text-white shadow-xl shadow-teal-100 relative overflow-hidden group">
            <Zap size={64} className="absolute -right-4 -bottom-4 text-white/10 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold mb-2">运动状态</h3>
            <p className="text-teal-100 text-sm mb-4">今日已消耗 <span className="text-white font-bold">{totals.burned} kcal</span>，继续加油！</p>
            <div className="flex gap-1.5">
              {[...Array(7)].map((_, i) => (
                 <div key={i} className={`h-1.5 flex-1 rounded-full ${i === 0 ? 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.5)]' : 'bg-white/20'}`}></div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 新增饮食模态框 */}
      <QuickModal title="记录新饮食" isOpen={showMealForm} onClose={() => setShowMealForm(false)}>
        <form onSubmit={handleMealSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">餐次</label>
              <select 
                value={mealFormData.type}
                onChange={e => setMealFormData({...mealFormData, type: e.target.value as MealLog['type']})}
                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-teal-500 transition-all"
              >
                <option>早餐</option>
                <option>午餐</option>
                <option>晚餐</option>
                <option>加餐</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">总热量 (kcal)</label>
              <input 
                required 
                type="number"
                placeholder="0" 
                value={mealFormData.calories}
                onChange={e => setMealFormData({...mealFormData, calories: e.target.value})}
                className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-teal-500" 
              />
            </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">食物内容</label>
            <input 
              required 
              placeholder="例：全麦面包、水煮蛋、黑咖啡" 
              value={mealFormData.content}
              onChange={e => setMealFormData({...mealFormData, content: e.target.value})}
              className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-teal-500" 
            />
          </div>

          <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">营养成分 (克)</h4>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-indigo-500 mb-1">蛋白质</label>
                <input 
                  type="number"
                  placeholder="0" 
                  value={mealFormData.protein}
                  onChange={e => setMealFormData({...mealFormData, protein: e.target.value})}
                  className="w-full bg-white border-none rounded-lg px-3 py-2 text-sm outline-none ring-1 ring-indigo-100 focus:ring-2 focus:ring-indigo-500" 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-amber-600 mb-1">碳水</label>
                <input 
                  type="number"
                  placeholder="0" 
                  value={mealFormData.carbs}
                  onChange={e => setMealFormData({...mealFormData, carbs: e.target.value})}
                  className="w-full bg-white border-none rounded-lg px-3 py-2 text-sm outline-none ring-1 ring-amber-100 focus:ring-2 focus:ring-amber-500" 
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-rose-500 mb-1">脂肪</label>
                <input 
                  type="number"
                  placeholder="0" 
                  value={mealFormData.fat}
                  onChange={e => setMealFormData({...mealFormData, fat: e.target.value})}
                  className="w-full bg-white border-none rounded-lg px-3 py-2 text-sm outline-none ring-1 ring-rose-100 focus:ring-2 focus:ring-rose-500" 
                />
              </div>
            </div>
          </div>

          <button type="submit" className="w-full bg-teal-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-teal-100 hover:bg-teal-700 transition-all mt-2">
            保存记录
          </button>
        </form>
      </QuickModal>

      {/* 新增运动模态框保持原样，但样式微调以保持一致 */}
      <QuickModal title="记录新运动" isOpen={showActivityForm} onClose={() => setShowActivityForm(false)}>
        <form onSubmit={handleActivitySubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">运动类型</label>
            <div className="relative">
              <Dumbbell className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                required 
                placeholder="例：跑步、游泳、力量训练" 
                value={activityFormData.type}
                onChange={e => setActivityFormData({...activityFormData, type: e.target.value})}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-teal-500" 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">时长 (分钟)</label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  required 
                  type="number"
                  placeholder="30" 
                  value={activityFormData.duration}
                  onChange={e => setActivityFormData({...activityFormData, duration: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-teal-500" 
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">消耗 (kcal)</label>
              <div className="relative">
                <Flame className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  required 
                  type="number"
                  placeholder="200" 
                  value={activityFormData.calories}
                  onChange={e => setActivityFormData({...activityFormData, calories: e.target.value})}
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl outline-none ring-1 ring-slate-100 focus:ring-2 focus:ring-teal-500" 
                />
              </div>
            </div>
          </div>
          <button type="submit" className="w-full bg-teal-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-teal-100 hover:bg-teal-700 transition-all mt-4">
            确认保存
          </button>
        </form>
      </QuickModal>
    </div>
  );
};

export default NutritionLog;
