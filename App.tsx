
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Activity, 
  Utensils, 
  Bot, 
  Settings, 
  User, 
  Bell,
  HeartPulse,
  Menu,
  X,
  Stethoscope,
  Moon,
  CalendarCheck
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import VitalsTracker from './components/VitalsTracker';
import NutritionLog from './components/NutritionLog';
import AIAdvisor from './components/AIAdvisor';
import MedicalHub from './components/MedicalHub';
import SleepTracker from './components/SleepTracker';
import PlanCenter from './components/PlanCenter';
import { HealthState, VitalRecord, ActivityLog, MealLog, MedicalRecord, MedicationRecord, SleepRecord, WeeklyPlan, HealthReminder } from './types';

const INITIAL_STATE: HealthState = {
  vitals: [
    { id: '1', date: '2024-05-12', weight: 72.2, systolic: 122, diastolic: 82, heartRate: 75, bloodSugar: 5.8 },
  ],
  activities: [
    { id: '1', date: '2024-05-12', type: '慢跑', duration: 30, calories: 300 },
  ],
  meals: [
    { id: '1', date: '2024-05-12', type: '早餐', content: '燕麦粥, 香蕉', calories: 350, protein: 12, carbs: 55, fat: 6 },
  ],
  medicalRecords: [
    { id: '1', date: '2024-04-15', title: '年度体检', hospital: '市第一人民医院', diagnosis: '一切指标基本正常', suggestion: '注意保护视力，多喝水。' }
  ],
  medications: [
    { id: '1', name: '复合维生素', dosage: '1片', frequency: '每日一次', startDate: '2024-01-01', isActive: true }
  ],
  sleepRecords: [
    { id: '1', date: '2024-05-11', bedtime: '23:30', wakeTime: '07:30', duration: 8, quality: 4 },
  ],
  weeklyPlan: null,
  reminders: [
    { id: '1', type: 'water', title: '记得喝水', time: '10:00', days: [1, 2, 3, 4, 5], isEnabled: true },
    { id: '2', type: 'medication', title: '服用维生素', time: '08:30', days: [0, 1, 2, 3, 4, 5, 6], isEnabled: true },
  ],
  userProfile: {
    name: '张三',
    age: 28,
    height: 175,
    gender: '男',
    goals: ['减重', '改善睡眠', '心肺强化']
  }
};

const Sidebar = ({ isOpen, toggle }: { isOpen: boolean, toggle: () => void }) => {
  const location = useLocation();
  const navItems = [
    { name: '仪表盘', path: '/', icon: LayoutDashboard },
    { name: '健康计划', path: '/plans', icon: CalendarCheck },
    { name: '健康指标', path: '/vitals', icon: HeartPulse },
    { name: '睡眠健康', path: '/sleep', icon: Moon },
    { name: '饮食运动', path: '/nutrition', icon: Utensils },
    { name: '医疗中心', path: '/medical', icon: Stethoscope },
    { name: 'AI 健康助手', path: '/ai-advisor', icon: Bot },
  ];

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={toggle} />}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-200 z-50 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center text-white"><Activity size={24} /></div>
            <h1 className="text-xl font-bold text-slate-800">ZenHealth</h1>
          </div>
          <nav className="flex-1 px-4 py-4 space-y-1">
            {navItems.map((item) => (
              <Link key={item.path} to={item.path} onClick={toggle} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${location.pathname === item.path ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                <item.icon size={20} />
                <span className="font-medium">{item.name}</span>
              </Link>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
};

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [healthData, setHealthData] = useState<HealthState>(() => {
    const saved = localStorage.getItem('zenhealth_data');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  useEffect(() => {
    localStorage.setItem('zenhealth_data', JSON.stringify(healthData));
  }, [healthData]);

  const addVitalRecord = (record: VitalRecord) => setHealthData(prev => ({ ...prev, vitals: [record, ...prev.vitals] }));
  const addMeal = (meal: MealLog) => setHealthData(prev => ({ ...prev, meals: [meal, ...prev.meals] }));
  const addActivity = (activity: ActivityLog) => setHealthData(prev => ({ ...prev, activities: [activity, ...prev.activities] }));
  const addMedicalRecord = (record: MedicalRecord) => setHealthData(prev => ({ ...prev, medicalRecords: [record, ...prev.medicalRecords] }));
  const addMedication = (med: MedicationRecord) => setHealthData(prev => ({ ...prev, medications: [med, ...prev.medications] }));
  const addSleepRecord = (record: SleepRecord) => setHealthData(prev => ({ ...prev, sleepRecords: [record, ...prev.sleepRecords] }));
  const updateWeeklyPlan = (plan: WeeklyPlan) => setHealthData(prev => ({ ...prev, weeklyPlan: plan }));
  const toggleMedication = (id: string) => setHealthData(prev => ({
    ...prev,
    medications: prev.medications.map(m => m.id === id ? { ...m, isActive: !m.isActive } : m)
  }));

  const addReminder = (reminder: HealthReminder) => setHealthData(prev => ({ ...prev, reminders: [...prev.reminders, reminder] }));
  const toggleReminder = (id: string) => setHealthData(prev => ({
    ...prev,
    reminders: prev.reminders.map(r => r.id === id ? { ...r, isEnabled: !r.isEnabled } : r)
  }));
  const deleteReminder = (id: string) => setHealthData(prev => ({
    ...prev,
    reminders: prev.reminders.filter(r => r.id !== id)
  }));

  return (
    <Router>
      <div className="min-h-screen bg-[#f8fafc] text-slate-900">
        <Sidebar isOpen={sidebarOpen} toggle={() => setSidebarOpen(false)} />
        <div className="lg:ml-64 flex flex-col min-h-screen">
          <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 h-16 flex items-center justify-between px-4 lg:px-8">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-600"><Menu size={24} /></button>
            <div className="hidden lg:block text-slate-500 text-sm font-medium">欢迎回来, <span className="text-slate-900">张三</span></div>
          </header>
          <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full">
            <Routes>
              <Route path="/" element={<Dashboard data={healthData} onAddMeal={addMeal} onAddVital={addVitalRecord} onAddActivity={addActivity} onAddMedical={addMedicalRecord} onAddSleep={addSleepRecord} onAddReminder={addReminder} onToggleReminder={toggleReminder} onDeleteReminder={deleteReminder} />} />
              <Route path="/plans" element={<PlanCenter data={healthData} onUpdatePlan={updateWeeklyPlan} />} />
              <Route path="/vitals" element={<VitalsTracker vitals={healthData.vitals} onAdd={addVitalRecord} />} />
              <Route path="/sleep" element={<SleepTracker records={healthData.sleepRecords} onAdd={addSleepRecord} />} />
              <Route path="/nutrition" element={<NutritionLog meals={healthData.meals} activities={healthData.activities} onAddMeal={addMeal} onAddActivity={addActivity} />} />
              <Route path="/medical" element={<MedicalHub records={healthData.medicalRecords} medications={healthData.medications} onAddRecord={addMedicalRecord} onAddMed={addMedication} onToggleMed={toggleMedication} />} />
              <Route path="/ai-advisor" element={<AIAdvisor data={healthData} />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
