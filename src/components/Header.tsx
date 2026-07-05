import React, { useState, useEffect } from 'react';
import { Cpu, Calendar, Clock, User, ShieldAlert } from 'lucide-react';

interface HeaderProps {
  userEmail: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  totalItems: number;
}

export default function Header({ userEmail, activeTab, setActiveTab, totalItems }: HeaderProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  };

  const tabs = [
    { id: 'wizard', label: 'Code Creation' },
    { id: 'master', label: 'Item Master (CFG0200)' },
    { id: 'matrix', label: 'Slab Range Matrix' },
    { id: 'analytics', label: 'Saturation Analytics' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo Brand */}
          <div className="flex items-center space-x-3 py-1">
            <div className="flex flex-col">
              <div className="flex items-center space-x-2">
                <svg viewBox="0 0 158 28" className="h-6 w-auto text-blue-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M 2,24 L 2,4 L 11,18 L 20,4 L 20,24" />
                  <path d="M 27,24 L 35.5,4 L 44,24" />
                  <path d="M 51,24 L 51,4 L 66,24 L 66,4" />
                  <path d="M 73,24 L 81.5,4 L 90,24" />
                  <path d="M 97,4 L 113,4 M 105,4 L 105,24" />
                  <path d="M 134,4 L 120,4 L 120,24 L 134,24 M 120,14 L 131,14" />
                  <path d="M 155,4 L 141,4 L 141,24 L 155,24" />
                </svg>
                <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-blue-100 uppercase tracking-wider h-fit">
                  ERP v2.4
                </span>
              </div>
              <span className="text-[7.5px] uppercase tracking-[0.18em] text-slate-500 font-extrabold font-sans italic mt-0.5">
                ALIGNED TO EXCELLENCE
              </span>
            </div>
          </div>

          {/* Center: System Status */}
          <div className="hidden lg:flex items-center space-x-6 text-xs text-slate-600 font-medium">
            <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-100">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>{formatDate(time)}</span>
            </div>
            <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-100 font-mono">
              <Clock className="h-3.5 w-3.5 text-slate-400 animate-pulse" />
              <span>{formatTime(time)}</span>
            </div>
            <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-100">
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-slate-700 truncate max-w-[150px]">{userEmail}</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-between items-center mt-1 border-t border-slate-150">
          <nav className="flex space-x-1 py-1" aria-label="Tabs">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2.5 font-semibold text-sm rounded-md transition-all duration-150 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {tab.label}
                  {tab.id === 'master' && totalItems > 0 && (
                    <span className={`ml-2 px-1.5 py-0.5 text-xs font-bold rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                      {totalItems}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="text-[11px] text-slate-400 font-semibold font-mono hidden md:block">
            Doc Ref: <span className="text-slate-600">MANATEC-NCC-2026</span>
          </div>
        </div>
      </div>
    </header>
  );
}
