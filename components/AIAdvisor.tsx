
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { HealthState } from '../types';
import { Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';

interface AIAdvisorProps {
  data: HealthState;
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ data }) => {
  const [messages, setMessages] = useState<{role: 'user' | 'ai', content: string}[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      // Fix: Handle potential undefined for latestVitals
      const latestVitals = data.vitals[0];
      const bmi = latestVitals?.weight 
        ? (latestVitals.weight / Math.pow(data.userProfile.height / 100, 2)).toFixed(1) 
        : '未知';

      const systemPrompt = `你是一位专业的个人健康管理顾问。
      用户信息：姓名${data.userProfile.name}，年龄${data.userProfile.age}岁，身高${data.userProfile.height}cm，性别${data.userProfile.gender}。
      当前健康目标：${data.userProfile.goals.join(', ')}。
      最新体征：体重${latestVitals?.weight ?? '未知'}kg，BMI ${bmi}，血压${latestVitals ? `${latestVitals.systolic}/${latestVitals.diastolic}` : '未知'}，心率${latestVitals?.heartRate ?? '未知'}。
      最近记录的饮食：${data.meals.slice(0, 3).map(m => m.content).join(', ')}。
      最近记录的运动：${data.activities.slice(0, 3).map(a => a.type).join(', ')}。
      
      请基于以上数据，以专业、客观、且富有同情心的口吻回答用户的问题。回答要简明扼要，建议要具备可操作性和科学依据。`;

      // Use gemini-3-pro-preview for complex text tasks like personalized health advice
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction: systemPrompt
        }
      });

      // Corrected: response.text is a property, not a method
      setMessages(prev => [...prev, { role: 'ai', content: response.text || "对不起，我暂时无法回答。" }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'ai', content: "连接健康顾问时出错，请稍后再试。" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden animate-in fade-in duration-500">
      <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-teal-100">
            <Bot size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">ZenAI 健康助手</h3>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              在线提供个性化建议
            </p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 text-xs font-medium text-teal-600 bg-teal-50 px-3 py-1.5 rounded-full">
          <Sparkles size={14} />
          基于您的最新体征数据
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-4">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-400">
              <Bot size={32} />
            </div>
            <div>
              <p className="text-slate-900 font-semibold text-lg">我是您的个人健康助手</p>
              <p className="text-slate-500 text-sm mt-1">您可以询问关于饮食计划、运动建议或如何改善特定健康指标的问题。</p>
            </div>
            <div className="grid grid-cols-1 gap-2 w-full pt-4">
              {['根据我的BMI提供减脂建议', '我该如何改善睡眠？', '最近血压偏高，饮食该注意什么？'].map((q, i) => (
                <button 
                  key={i} 
                  onClick={() => setInput(q)}
                  className="text-xs text-left px-4 py-2 bg-slate-50 border border-slate-100 rounded-lg hover:border-teal-200 hover:bg-white transition-all text-slate-600"
                >
                  "{q}"
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'bg-teal-600 text-white'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-teal-600 text-white shadow-md' : 'bg-slate-100 text-slate-800'}`}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center">
                <Bot size={16} />
              </div>
              <div className="bg-slate-100 p-4 rounded-2xl flex items-center gap-2">
                <Loader2 size={16} className="animate-spin text-teal-600" />
                <span className="text-sm text-slate-500 italic">正在分析您的健康数据...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-100">
        <div className="relative flex items-center">
          <input 
            type="text" 
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleSend()}
            placeholder="询问您的健康顾问..."
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={`absolute right-2 p-2 rounded-xl transition-all ${input.trim() && !isLoading ? 'bg-teal-600 text-white shadow-lg shadow-teal-100' : 'text-slate-400'}`}
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-2 text-center">AI 建议仅供参考，如有身体不适请务必咨询专业医疗人员。</p>
      </div>
    </div>
  );
};

export default AIAdvisor;
