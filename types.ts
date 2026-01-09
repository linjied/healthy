
export interface VitalRecord {
  id: string;
  date: string;
  weight: number;
  systolic: number;
  diastolic: number;
  heartRate: number;
  bloodSugar?: number;
}

export interface ActivityLog {
  id: string;
  date: string;
  type: string;
  duration: number; // minutes
  calories: number;
}

export interface MealLog {
  id: string;
  date: string;
  type: '早餐' | '午餐' | '晚餐' | '加餐';
  content: string;
  calories: number;
  protein?: number; // 克
  carbs?: number;   // 克
  fat?: number;     // 克
}

export interface MedicalRecord {
  id: string;
  date: string;
  title: string; // 就诊原因/标题
  hospital: string;
  doctor?: string; // 医生姓名
  diagnosis: string; // 诊断结论
  suggestion: string; // 医嘱/建议
}

export interface MedicationRecord {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  isActive: boolean;
}

export interface SleepRecord {
  id: string;
  date: string;
  bedtime: string; // HH:mm
  wakeTime: string; // HH:mm
  duration: number; // hours
  quality: number; // 1-5
  notes?: string;
}

export interface DailyPlan {
  day: string; // '周一', '周二', ...
  diet: {
    breakfast: string;
    lunch: string;
    dinner: string;
  };
  exercise: string;
  exerciseDuration: number;
}

export interface WeeklyPlan {
  id: string;
  createdAt: string;
  days: DailyPlan[];
}

export interface HealthReminder {
  id: string;
  type: 'medication' | 'water' | 'exercise' | 'checkup' | 'other';
  title: string;
  time: string; // HH:mm
  days: number[]; // 0-6 (Sun-Sat)
  isEnabled: boolean;
  lastNotified?: string; // date string
}

export interface HealthState {
  vitals: VitalRecord[];
  activities: ActivityLog[];
  meals: MealLog[];
  medicalRecords: MedicalRecord[];
  medications: MedicationRecord[];
  sleepRecords: SleepRecord[];
  weeklyPlan: WeeklyPlan | null;
  reminders: HealthReminder[];
  userProfile: {
    name: string;
    age: number;
    height: number;
    gender: '男' | '女';
    goals: string[];
  };
}

export type ViewType = 'dashboard' | 'vitals' | 'nutrition' | 'ai-advisor' | 'medical-hub' | 'sleep' | 'plans' | 'settings';
