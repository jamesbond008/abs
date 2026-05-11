/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { dbService } from '../services/db';
import { UserRole } from '../types';
import { motion } from 'motion/react';
import { Dumbbell, Target, ShieldCheck } from 'lucide-react';

export default function Auth() {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const existingProfile = await dbService.getUserProfile(user.uid);
      if (!existingProfile) {
        await dbService.createUserProfile({
          uid: user.uid,
          displayName: user.displayName || 'Guest',
          email: user.email || '',
          age: 36,
          gender: 'male',
          startingWeight: 78.4,
          startingBodyFat: 16.2,
          targetBodyFat: 10,
          role: UserRole.USER,
          createdAt: new Date()
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg relative overflow-hidden px-4 font-sans">
      <div className="absolute inset-0 bg-gradient-to-tr from-orange-600/10 via-transparent to-transparent"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-12 bg-white/5 backdrop-blur-xl p-12 rounded-[3rem] border border-white/10 relative z-10"
      >
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-orange-600 rounded-3xl mb-8 shadow-2xl shadow-orange-900/40 italic font-black text-4xl tracking-tighter">
            ABS
          </div>
          <h2 className="text-5xl font-black text-white tracking-tight uppercase">ABS.AI</h2>
          <p className="mt-3 text-xs text-white/40 uppercase tracking-[0.3em] font-medium">
            数据驱动迭代系统
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="p-2 bg-orange-500/10 rounded-lg text-orange-500">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest leading-none mb-1">训练目标 (Objective)</p>
              <p className="text-xs font-bold text-white/90">六块腹肌雕塑引擎</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="p-2 bg-orange-500/10 rounded-lg text-orange-500">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black text-white/40 uppercase tracking-widest leading-none mb-1">安全保护 (Security)</p>
              <p className="text-xs font-bold text-white/90">神经加密连接已激活</p>
            </div>
          </div>
        </div>

        <button
          onClick={handleLogin}
          disabled={loading}
          className="group relative w-full flex justify-center py-5 px-4 text-xs font-black uppercase tracking-[0.3em] rounded-2xl text-brand-bg bg-white hover:bg-orange-500 hover:text-white transition-all duration-300 disabled:opacity-20 shadow-2xl"
        >
          {loading ? '正在初始化...' : '通过 GOOGLE 账户同步'}
        </button>

        <p className="text-center text-[10px] text-white/20 uppercase tracking-widest">
          v1.0.0 全球发布版本
        </p>
      </motion.div>
    </div>
  );
}
