
import React, { useState } from 'react';
import { Sparkles, Calendar, Utensils, Dumbbell, ChevronRight, Loader2, RefreshCw, CheckCircle2 } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';
import { HealthState, WeeklyPlan, DailyPlan } from '../types';

interface PlanCenterProps {
  data: HealthState;
  onUpdatePlan: (plan: WeeklyPlan) => void;
}

const PlanCenter: React.FC<PlanCenterProps> = ({ data, onUpdatePlan }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedDay, setSelectedDay] = useState(0);

  const generateAIPlan = async () => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const latestVitals = data.vitals[0];
      
      const prompt = `
        你是一位专业的健康教练和营养师。请为以下用户生成一份为期一周（周一到周日）的饮食和运动计划：
        用户：${data.userProfile.name}, ${data.userProfile.age}岁, 目标: ${data.userProfile.goals.join(', ')}。
        最新体征：体重${latestVitals?.weight}kg, 血压${latestVitals?.systolic}/${latestVitals?.diastolic}。
        
        要求：
        1. 饮食计划包含早餐、午餐、晚餐。
        2. 运动计划包含具体运动名称和持续时长（分钟）。
        3. 建议要科学、均衡。
      `;

      // Use gemini-3-pro-preview for complex text tasks such as generating structured healthy weekly plans
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              days: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    day: { type: Type.STRING },
                    diet: {
                      type: Type.OBJECT,
                      properties: {
                        breakfast: { type: Type.STRING },
                        lunch: { type: Type.STRING },
                        dinner: { type: Type.STRING }
                      }
                    },
                    exercise: { type: Type.STRING },
                    exerciseDuration: { type: Type.INTEGER }
                  }
                }
              }
            }
          }
        }
      });

      // Corrected: response.text is a property, not a method
      const planData = JSON.parse(response.text);
      onUpdatePlan({
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        days: planData.days
      });
    } catch (error) {
      console.error('Plan Generation Error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const currentPlan = data.weeklyPlan;
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">健康计划中心</h2>
          <p className="text-slate-500">科学规划您的每一天，AI 助您达成健康目标。</p>
        </div>
        <button 
          onClick={generateAIPlan}
          disabled={isGenerating}
          className="bg-teal-600 text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-teal-700 transition-all font-bold shadow-lg shadow-teal-100 disabled:opacity-50"
        >
          {isGenerating ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
          {currentPlan ? '重新生成 AI 计划' : '一键生成周计划'}
        </button>
      </div>

      {!currentPlan && !isGenerating ? (
        <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
            <Calendar size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">暂无活跃计划</h3>
          <p className="text-slate-500 max-w-sm mx-auto mb-8">点击上方按钮，让 AI 根据您的身体体征和目标量身定制专属的饮食与运动方案。</p>
        </div>
      ) : isGenerating ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-100">
          <Loader2 className="animate-spin text-teal-600 mx-auto mb-6" size={48} />
          <h3 className="text-xl font-bold text-slate-800 mb-2">AI 正在为您排兵布阵</h3>
          <p className="text-slate-500 italic">“正在计算最佳卡路里缺口... 优化运动组合...”</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* 侧边周导航 */}
          <div className="bg-white p-2 rounded-3xl border border-slate-100 shadow-sm flex flex-col gap-1">
            {currentPlan?.days.map((d, index) => (
              <button
                key={index}
                onClick={() => setSelectedDay(index)}
                className={`flex items-center justify-between px-6 py-4 rounded-2xl transition-all font-bold ${selectedDay === index ? 'bg-teal-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                <span>{d.day}</span>
                <ChevronRight size={18} className={selectedDay === index ? 'opacity-100' : 'opacity-0'} />
              </button>
            ))}
          </div>

          {/* 计划详情内容 */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-black text-slate-800">{currentPlan?.days[selectedDay].day} 计划</h3>
                <div className="bg-teal-50 text-teal-700 px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 size={14} /> 计划已激活
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* 饮食计划 */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 text-amber-600 mb-2">
                    <Utensils size={24} />
                    <h4 className="text-lg font-bold">全天饮食建议</h4>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100">
                      <p className="text-amber-700 text-xs font-black uppercase mb-1">早餐 Breakfast</p>
                      <p className="text-slate-800 font-medium">{currentPlan?.days[selectedDay].diet.breakfast}</p>
                    </div>
                    <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100">
                      <p className="text-amber-700 text-xs font-black uppercase mb-1">午餐 Lunch</p>
                      <p className="text-slate-800 font-medium">{currentPlan?.days[selectedDay].diet.lunch}</p>
                    </div>
                    <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100">
                      <p className="text-amber-700 text-xs font-black uppercase mb-1">晚餐 Dinner</p>
                      <p className="text-slate-800 font-medium">{currentPlan?.days[selectedDay].diet.dinner}</p>
                    </div>
                  </div>
                </div>

                {/* 运动计划 */}
                <div className="space-y-6">
                  <div className="flex items-center gap-3 text-blue-600 mb-2">
                    <Dumbbell size={24} />
                    <h4 className="text-lg font-bold">今日运动建议</h4>
                  </div>

                  <div className="bg-blue-600 rounded-3xl p-8 text-white shadow-xl shadow-blue-100">
                    <h5 className="text-3xl font-black mb-2">{currentPlan?.days[selectedDay].exercise}</h5>
                    <div className="flex items-center gap-4 text-blue-100">
                      <span className="flex items-center gap-1 font-bold"><RefreshCw size={16} /> {currentPlan?.days[selectedDay].exerciseDuration} 分钟</span>
                      <span className="w-1 h-1 bg-blue-300 rounded-full"></span>
                      <span>中等强度</span>
                    </div>
                    <div className="mt-8 pt-8 border-t border-white/20">
                      <p className="text-sm italic opacity-80">“运动前请确保充分热身，如感到不适请立即停止。”</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 text-slate-400 text-xs italic pr-4">
              最后更新于: {new Date(currentPlan?.createdAt || '').toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlanCenter;
