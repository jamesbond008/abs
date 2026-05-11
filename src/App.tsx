/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { auth } from './lib/firebase';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import DailyCheckIn from './components/DailyCheckIn';
import WorkoutPlan from './components/WorkoutPlan';
import { LogOut, Dumbbell, User as UserIcon } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'dashboard' | 'workout'>('dashboard');
  const [showCheckIn, setShowCheckIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-brand-bg text-white pb-12 font-sans">
      {/* Navigation / Header */}
      <nav className="sticky top-0 z-40 bg-brand-bg/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setView('dashboard')}>
              <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center font-black text-xl tracking-tighter italic">ABS</div>
              <div>
                <h1 className="text-xl font-bold tracking-tight uppercase leading-tight">ABS.AI <span className="text-orange-500 italic">v1.0</span></h1>
                <p className="text-[10px] text-white/40 uppercase tracking-[0.2em]">数据驱动迭代系统</p>
              </div>
            </div>
            
            <div className="flex items-center gap-8">
              <div className="hidden md:flex items-center gap-6">
                <button 
                  onClick={() => setView('dashboard')}
                  className={`text-[11px] font-bold uppercase tracking-widest transition-colors ${view === 'dashboard' ? 'text-orange-500' : 'text-white/50 hover:text-white'}`}
                >
                  工作站 (Workstation)
                </button>
                <button 
                  onClick={() => setView('workout')}
                  className={`text-[11px] font-bold uppercase tracking-widest transition-colors ${view === 'workout' ? 'text-orange-500' : 'text-white/50 hover:text-white'}`}
                >
                  训练计划 (Training Plan)
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className="hidden sm:block text-right border-l border-white/10 pl-4">
                  <p className="text-[10px] text-white/40 uppercase tracking-wider">授权状态</p>
                  <p className="text-xs font-mono text-green-500">加密连接 / 活跃</p>
                </div>
                <button 
                  onClick={() => signOut(auth)}
                  className="p-2 text-white/30 hover:text-orange-500 transition-colors"
                  title="斷開連接"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {view === 'dashboard' ? (
          <Dashboard 
            onCheckIn={() => setShowCheckIn(true)} 
            onViewPlan={() => setView('workout')}
          />
        ) : (
          <WorkoutPlan onBack={() => setView('dashboard')} />
        )}
      </main>

      {/* Modals */}
      {showCheckIn && <DailyCheckIn onClose={() => setShowCheckIn(false)} />}
    </div>
  );
}
