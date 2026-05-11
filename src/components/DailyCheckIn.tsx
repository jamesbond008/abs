/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Save, Thermometer, Moon, Zap, Weight } from 'lucide-react';
import { dbService } from '../services/db';
import { auth } from '../lib/firebase';
import { motion } from 'motion/react';

interface Props {
  onClose: () => void;
}

export default function DailyCheckIn({ onClose }: Props) {
  const [weight, setWeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [sleep, setSleep] = useState<'good' | 'average' | 'poor'>('average');
  const [energy, setEnergy] = useState(7);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);
    try {
      const now = new Date().toISOString();
      
      // Update stats if weight is provided
      if (weight) {
        await dbService.addStats(user.uid, {
          date: now,
          weight: parseFloat(weight),
          bodyFat: bodyFat ? parseFloat(bodyFat) : undefined
        });
      }

      // Update daily status
      await dbService.saveDailyStatus(user.uid, {
        date: now,
        sleepQuality: sleep,
        energyLevel: energy,
        stressLevel: 5 // Default
      });

      onClose();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-brand-bg/80 backdrop-blur-md flex items-center justify-center z-50 p-4 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-brand-bg border border-white/10 rounded-[3rem] shadow-2xl max-w-lg w-full overflow-hidden"
      >
        <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/5">
          <div>
            <h3 className="text-xl font-black text-white uppercase tracking-tight">数据同步 (Synchronization)</h3>
            <p className="text-[10px] text-white/40 uppercase tracking-[0.2em] mt-1">生物识别更新协议</p>
          </div>
          <button onClick={onClose} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors">
            <X className="w-5 h-5 text-white/50" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">质量 (KG)</label>
              <input 
                type="number" 
                step="0.1"
                required
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-xl font-mono text-white focus:border-orange-500 outline-none transition-all"
                placeholder="00.0"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">体脂率 %</label>
              <input 
                type="number" 
                step="0.1"
                value={bodyFat}
                onChange={(e) => setBodyFat(e.target.value)}
                className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-xl font-mono text-white focus:border-orange-500 outline-none transition-all"
                placeholder="00.0"
              />
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-white/40 uppercase tracking-widest block">恢复效率 (Recovery)</label>
            <div className="flex gap-3">
              {(['good', 'average', 'poor'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSleep(s)}
                  className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border-2 transition-all ${
                    sleep === s 
                      ? 'bg-orange-600/20 border-orange-500 text-orange-500' 
                      : 'bg-white/5 border-white/5 text-white/40 hover:border-white/10'
                  }`}
                >
                  {s === 'good' ? '理想' : s === 'average' ? '正常' : '受损'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center text-[10px] font-black text-white/40 uppercase tracking-widest">
              <span>输出潜力 (Energy)</span>
              <span className="text-orange-500 font-mono text-sm">{energy}/10</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="10" 
              value={energy}
              onChange={(e) => setEnergy(parseInt(e.target.value))}
              className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-white text-brand-bg rounded-2xl font-black text-xs uppercase tracking-[0.3em] hover:bg-orange-500 hover:text-white transition-all disabled:opacity-20 shadow-xl"
          >
            {loading ? '处理中...' : '将数据同步至处理引擎'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
