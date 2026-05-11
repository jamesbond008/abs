/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ChevronLeft, CheckCircle2, Circle, Info, History } from 'lucide-react';
import { TrainingSession, Exercise } from '../types';
import { dbService } from '../services/db';
import { auth } from '../lib/firebase';
import { motion } from 'motion/react';
import { INITIAL_EXERCISES } from '../constants';

interface Props {
  onBack: () => void;
}

export default function WorkoutPlan({ onBack }: Props) {
  const [session, setSession] = useState<TrainingSession | null>(null);

  useEffect(() => {
    // For MVP, we'll try to get the most recent 'planned' session or create a default one
    const user = auth.currentUser;
    if (!user) return;

    dbService.subscribeToSessions(user.uid, (sessions) => {
      const active = sessions.find(s => s.status === 'planned');
      if (active) {
        setSession(active);
      } else {
        // Create a default session for today if none exists
        const newSession: TrainingSession = {
          id: `session_${Date.now()}`,
          date: new Date().toISOString(),
          title: '今日腹部核心增强',
          type: 'strength',
          exercises: INITIAL_EXERCISES.map(ex => ({ ...ex, completed: false })),
          status: 'planned'
        };
        dbService.saveSession(user.uid, newSession);
      }
    });
  }, []);

  const toggleExercise = async (index: number) => {
    if (!session || !auth.currentUser) return;
    const newExercises = [...session.exercises];
    newExercises[index].completed = !newExercises[index].completed;
    
    const updatedSession = { ...session, exercises: newExercises };
    await dbService.saveSession(auth.currentUser.uid, updatedSession);
  };

  const finishWorkout = async () => {
    if (!session || !auth.currentUser) return;
    const updatedSession = { ...session, status: 'completed' as const };
    await dbService.saveSession(auth.currentUser.uid, updatedSession);
    onBack();
  };

  if (!session) return <div className="flex items-center justify-center h-64 text-gray-400">正在生成计划...</div>;

  const progress = (session.exercises.filter(e => e.completed).length / session.exercises.length) * 100;

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <button onClick={onBack} className="flex items-center text-[10px] font-black uppercase tracking-[0.2em] text-white/40 hover:text-orange-500 transition-colors">
        <ChevronLeft className="w-4 h-4 mr-1" /> 中止训练 / 返回工作站
      </button>

      <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8">
          <div className="text-right">
            <span className="text-6xl font-light font-mono text-orange-500 leading-none tracking-tighter">{Math.round(progress)}%</span>
            <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mt-2">迭代完成度 (Iteration)</p>
          </div>
        </div>

        <div className="relative mb-12">
          <h2 className="text-3xl font-black text-white uppercase tracking-tight">{session.title}</h2>
          <div className="flex items-center gap-4 mt-3">
             <p className="text-[10px] font-mono text-orange-500/80 uppercase tracking-widest bg-orange-500/10 px-2 py-1 rounded border border-orange-500/20">协议模式: {session.type}</p>
             <p className="text-[10px] text-white/30 uppercase tracking-widest">{new Date(session.date).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="space-y-4">
          {session.exercises.map((ex, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ x: 8 }}
              onClick={() => toggleExercise(idx)}
              className={`p-6 rounded-3xl border-2 cursor-pointer transition-all flex items-center justify-between group ${
                ex.completed 
                  ? 'bg-orange-600/10 border-orange-500/30' 
                  : 'bg-white/5 border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex items-center gap-6">
                <div className={`transition-all duration-500 ${ex.completed ? 'text-orange-500 scale-110' : 'text-white/10 group-hover:text-white/20'}`}>
                  {ex.completed ? <CheckCircle2 className="w-8 h-8" /> : <Circle className="w-8 h-8" />}
                </div>
                <div>
                  <p className={`text-lg font-bold uppercase tracking-tight ${ex.completed ? 'text-white/40 line-through' : 'text-white'}`}>
                    {ex.name}
                  </p>
                  <p className="text-xs font-mono text-white/40 mt-1 uppercase tracking-widest">{ex.sets} 组 / {ex.reps} 次</p>
                </div>
              </div>
              <div className="hidden md:block">
                <Info className="w-4 h-4 text-white/10 group-hover:text-orange-500 transition-colors" />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 pt-12 border-t border-white/10">
          <button 
            onClick={finishWorkout}
            disabled={progress < 100}
            className="w-full py-5 bg-white text-brand-bg rounded-2xl font-black text-xs uppercase tracking-[0.3em] hover:bg-orange-500 hover:text-white transition-all disabled:opacity-20 disabled:cursor-not-allowed shadow-[0_20px_50px_rgba(0,0,0,0.3)] shadow-orange-900/10"
          >
            {progress < 100 ? '系统锁定: 请完成所有动作' : '结束训练会话 / 提交至数据库'}
          </button>
        </div>
      </div>

      <div className="bg-orange-600/5 rounded-3xl p-8 border border-orange-500/10 flex items-start gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 blur-3xl rounded-full"></div>
        <div className="p-3 bg-orange-600/10 rounded-2xl">
          <History className="w-6 h-6 text-orange-500 flex-shrink-0" />
        </div>
        <div className="relative">
          <h4 className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em] mb-2">技术指导指令</h4>
          <p className="text-sm text-white/60 leading-relaxed font-medium italic">
            "真空腹 (Stomach Vacuum) 集成是 TVA 开发的关键。专注于完全呼气和深层的腹部收缩。当前迭代阶段建议保持 45 秒。"
          </p>
        </div>
      </div>
    </div>
  );
}
