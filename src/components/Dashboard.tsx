/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { 
  TrendingDown, Activity, Calendar, Trophy, Plus, ChevronRight, BrainCircuit 
} from 'lucide-react';
import { dbService } from '../services/db';
import { auth } from '../lib/firebase';
import { PhysicalStats, TrainingSession, DailyStatus } from '../types';
import { motion } from 'motion/react';

interface Props {
  onCheckIn: () => void;
  onViewPlan: () => void;
}

export default function Dashboard({ onCheckIn, onViewPlan }: Props) {
  const [stats, setStats] = useState<PhysicalStats[]>([]);
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [dailyStatus, setDailyStatus] = useState<DailyStatus | null>(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const unsubStats = dbService.subscribeToStats(user.uid, (data) => {
      setStats(data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    });

    const unsubSessions = dbService.subscribeToSessions(user.uid, (data) => {
      setSessions(data.slice(0, 5));
    });

    return () => {
      unsubStats();
      unsubSessions();
    };
  }, []);

  const latestStats = stats[stats.length - 1];
  const weightDiff = stats.length > 1 ? stats[stats.length - 1].weight - stats[stats.length - 2].weight : 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Three Column Grid */}
      <div className="grid grid-cols-12 gap-6">
        
        {/* Left Column: Data Center */}
        <div className="col-span-12 lg:col-span-3 flex flex-col gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-white/5 border border-white/10 rounded-3xl p-6 flex-1">
            <h3 className="text-[11px] font-bold text-white/40 uppercase tracking-[0.2em] mb-6">身体测量协议 (Biometric)</h3>
            <div className="space-y-8">
              <div>
                <label className="text-[10px] text-orange-500/80 uppercase font-bold mb-2 block tracking-wider">预估体脂率</label>
                <div className="flex items-end gap-2">
                  <span className="text-5xl font-light font-mono leading-none tracking-tighter">{latestStats?.bodyFat || '16.0'}</span>
                  <span className="text-xs text-white/30 pb-1 mb-1 font-mono">{weightDiff < 0 ? '理想趋势' : '持续监控'}</span>
                </div>
                <div className="w-full bg-white/10 h-1.5 mt-3 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(latestStats?.bodyFat || 16) * 4}%` }} 
                    className="bg-orange-500 h-full"
                  ></motion.div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-white/5">
                <label className="text-[10px] text-white/40 uppercase font-bold mb-2 block tracking-wider">当前体重 (Metric)</label>
                <div className="text-3xl font-mono tracking-tight">{latestStats?.weight || '--'} <span className="text-sm text-white/30 font-sans">KG</span></div>
                <p className={`text-[10px] mt-2 font-mono uppercase ${weightDiff < 0 ? 'text-green-500' : 'text-white/30'}`}>
                  Δ 方差: {weightDiff > 0 ? '+' : ''}{weightDiff.toFixed(1)}
                </p>
              </div>

              <div className="pt-4 border-t border-white/5">
                <label className="text-[10px] text-white/40 uppercase font-bold mb-2 block tracking-wider">神经就绪度</label>
                <div className="text-3xl font-mono tracking-tight">Level 07</div>
                <p className="text-[10px] text-white/30 mt-1 uppercase">中枢疲劳: 低</p>
              </div>
            </div>
          </motion.div>
          
          <button 
            onClick={onCheckIn}
            className="w-full py-4 bg-orange-600 hover:bg-orange-700 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] flex items-center justify-center transition-all shadow-lg shadow-orange-900/20 active:scale-95"
          >
            <Plus className="w-4 h-4 mr-2" /> 同步本地数据
          </button>
        </div>

        {/* Middle Column: Visual Analytics */}
        <div className="col-span-12 lg:col-span-6 flex flex-col gap-6">
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 h-[400px]">
            <div className="flex justify-between items-center mb-8">
              <h4 className="text-[11px] font-bold text-white/40 uppercase tracking-[0.2em] flex items-center">
                <Calendar className="w-4 h-4 mr-2 text-orange-500" /> 进程分析 (Progression)
              </h4>
              <div className="flex gap-2">
                <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
                <span className="text-[10px] text-white/40 uppercase font-mono tracking-widest">实时数据流</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height="80%">
              <AreaChart data={stats}>
                <defs>
                  <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff0a" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(str) => new Date(str).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
                  fontSize={10}
                  tick={{ fill: '#ffffff4d' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', borderRadius: '12px', border: '1px solid #ffffff1a', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
                  labelFormatter={(str) => new Date(str).toLocaleDateString()}
                  itemStyle={{ color: '#f97316', fontSize: '12px', fontFamily: 'monospace' }}
                />
                <Area type="monotone" dataKey="weight" stroke="#f97316" fillOpacity={1} fill="url(#colorWeight)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 overflow-hidden relative">
            <div className="absolute inset-x-0 top-0 h-1 bg-orange-500/20"></div>
            <h4 className="text-[11px] font-bold text-white/40 uppercase tracking-[0.2em] mb-6">最近记录的训练会话</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sessions.map((s) => (
                <motion.div key={s.id} whileHover={{ x: 3 }} className="p-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between group cursor-default">
                  <div>
                    <p className="text-xs font-bold text-white/90 group-hover:text-orange-500 transition-colors uppercase tracking-tight">{s.title}</p>
                    <p className="text-[10px] text-white/30 font-mono mt-0.5">{new Date(s.date).toLocaleDateString()}</p>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${s.status === 'completed' ? 'bg-green-500' : 'bg-white/20'}`}></div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Insights */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-8 bg-orange-600/10 border border-orange-500/20 rounded-3xl relative overflow-hidden group">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl group-hover:bg-orange-500/20 transition-all duration-700"></div>
            <div className="flex items-center gap-3 mb-6 relative">
              <div className="p-2.5 bg-orange-600 rounded-xl shadow-lg shadow-orange-900/40">
                <BrainCircuit className="w-5 h-5 text-white" />
              </div>
              <h4 className="text-[11px] font-black uppercase tracking-[0.2em]">教练指令 (Directive)</h4>
            </div>
            <div className="relative">
              <p className="text-sm text-white/80 leading-relaxed italic font-medium">
                "系统分析完成。已识别最佳神经窗口。建议训练负荷调整：核心隔离协议增加 <span className="text-orange-500">+8%</span>。"
              </p>
            </div>
            <button 
              onClick={onViewPlan}
              className="mt-8 w-full py-4 bg-white text-brand-bg rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] flex items-center justify-center hover:bg-orange-500 hover:text-white transition-all duration-300"
            >
              访问当前计划 <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </motion.div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-6">
            <h4 className="text-[11px] font-bold text-white/40 uppercase tracking-[0.2em] mb-6">迭代里程碑 (Milestones)</h4>
            <div className="space-y-6">
              <div className="flex gap-4 items-start">
                <div className="mt-1 w-8 h-8 rounded-full border border-orange-500/50 flex items-center justify-center text-orange-500 text-sm shadow-[0_0_15px_-3px_rgba(249,115,22,0.3)]">🔥</div>
                <div className="flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-tight">四块腹肌可见度</p>
                  <div className="w-full bg-white/10 h-1 mt-2.5 rounded-full overflow-hidden">
                    <div className="bg-orange-500 h-full w-[88%]"></div>
                  </div>
                  <p className="text-[10px] text-white/30 mt-2 font-mono">状态: 高度清晰</p>
                </div>
              </div>
              <div className="flex gap-4 items-start opacity-30">
                <div className="mt-1 w-8 h-8 rounded-full border border-white/20 flex items-center justify-center text-white/50 text-sm">🏆</div>
                <div className="flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-tight">最终形态雕塑</p>
                  <div className="w-full bg-white/10 h-1 mt-2.5 rounded-full overflow-hidden"></div>
                  <p className="text-[10px] text-white/30 mt-2 font-mono">预计: 22 周期</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
