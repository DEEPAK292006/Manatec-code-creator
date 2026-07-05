import React from 'react';
import { 
  BarChart3, ShieldAlert, Cpu, CheckCircle2, TrendingUp, AlertOctagon, Info, PieChart, Activity
} from 'lucide-react';
import { GeneratedCodeItem, ProductGroup, SupportConfig, TradingGroup, FixedAssetConfig } from '../types';
import { CODE_TYPE_LABELS } from '../data/codeMatrix';

interface AnalyticsProps {
  items: GeneratedCodeItem[];
  mfgGroups: ProductGroup[];
  prjGroups: ProductGroup[];
  supConfigs: SupportConfig[];
  trdGroups: TradingGroup[];
  faConfigs: FixedAssetConfig[];
}

export default function Analytics({
  items,
  mfgGroups,
  prjGroups,
  supConfigs,
  trdGroups,
  faConfigs,
}: AnalyticsProps) {
  // 1. Basic numbers
  const totalCodes = items.length;
  const activeCodes = items.filter(i => i.status === 'Active').length;
  const inactiveCodes = totalCodes - activeCodes;

  // 2. Counts by Main Category
  const mfgCount = items.filter(i => i.mainCategory === 'MFG').length;
  const prjCount = items.filter(i => i.mainCategory === 'PRJ').length;
  const supCount = items.filter(i => i.mainCategory === 'SUP').length;
  const trdCount = items.filter(i => i.mainCategory === 'TRD').length;
  const faCount = items.filter(i => i.mainCategory === 'FA').length;

  // 3. Modifier Suffix Counts
  const standardCount = items.filter(i => i.modifier === 'Standard').length;
  const spareCount = items.filter(i => i.modifier === 'Spare').length;
  const optionalCount = items.filter(i => i.modifier === 'Optional').length;

  // 4. Find highly saturated or fully saturated slab ranges
  interface SaturatedAlert {
    categoryName: string;
    groupId: string;
    groupName: string;
    codeTypeLabel: string;
    rangeText: string;
    used: number;
    total: number;
    pct: number;
  }

  const saturationAlerts: SaturatedAlert[] = [];

  // MFG check
  mfgGroups.forEach(g => {
    Object.keys(g.ranges).forEach(typeKey => {
      const ranges = g.ranges[typeKey] || [];
      ranges.forEach(r => {
        const used = items.filter(item => 
          item.status === 'Active' &&
          item.mainCategory === 'MFG' &&
          item.groupId === g.id &&
          item.codeType === (typeKey === 'ZO' ? 'Optional accessory' : typeKey === 'Z' ? 'Final product' : CODE_TYPE_LABELS[typeKey] || typeKey) &&
          item.serialNumber >= r.start &&
          item.serialNumber <= r.end
        ).length;
        const total = r.end - r.start + 1;
        const pct = Math.round((used / total) * 100);
        if (pct > 70) {
          saturationAlerts.push({
            categoryName: 'Manufacturing Product',
            groupId: g.id,
            groupName: g.name,
            codeTypeLabel: CODE_TYPE_LABELS[typeKey] || typeKey,
            rangeText: `${r.start.toString().padStart(4, '0')} - ${r.end.toString().padStart(4, '0')}`,
            used,
            total,
            pct,
          });
        }
      });
    });
  });

  // PRJ check
  prjGroups.forEach(g => {
    Object.keys(g.ranges).forEach(typeKey => {
      const ranges = g.ranges[typeKey] || [];
      ranges.forEach(r => {
        const used = items.filter(item => 
          item.status === 'Active' &&
          item.mainCategory === 'PRJ' &&
          item.groupId === g.id &&
          item.codeType === (CODE_TYPE_LABELS[typeKey] || typeKey) &&
          item.serialNumber >= r.start &&
          item.serialNumber <= r.end
        ).length;
        const total = r.end - r.start + 1;
        const pct = Math.round((used / total) * 100);
        if (pct > 70) {
          saturationAlerts.push({
            categoryName: 'Manufacturing Project',
            groupId: g.id,
            groupName: g.name,
            codeTypeLabel: CODE_TYPE_LABELS[typeKey] || typeKey,
            rangeText: `${r.start.toString().padStart(4, '0')} - ${r.end.toString().padStart(4, '0')}`,
            used,
            total,
            pct,
          });
        }
      });
    });
  });

  // Support check
  supConfigs.forEach(cfg => {
    cfg.ranges.forEach(r => {
      const used = items.filter(item => 
        item.status === 'Active' &&
        item.mainCategory === 'SUP' &&
        item.groupId === cfg.id &&
        item.serialNumber >= r.start &&
        item.serialNumber <= r.end
      ).length;
      const total = r.end - r.start + 1;
      const pct = Math.round((used / total) * 100);
      if (pct > 70) {
        saturationAlerts.push({
          categoryName: 'Product Support',
          groupId: cfg.id,
          groupName: 'Support',
          codeTypeLabel: cfg.name,
          rangeText: `${r.start.toString().padStart(4, '0')} - ${r.end.toString().padStart(4, '0')}`,
          used,
          total,
          pct,
        });
      }
    });
  });

  // Sort alerts by percentage descending
  saturationAlerts.sort((a, b) => b.pct - a.pct);

  return (
    <div className="space-y-6 py-4">
      
      {/* Dynamic welcome summary banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-blue-400 uppercase font-mono">
            MANATEC BI SYSTEM
          </span>
          <h2 className="text-xl font-bold font-sans text-white mt-1">Enterprise Registry Intelligence</h2>
          <p className="text-xs text-slate-300 mt-1 max-w-lg">
            A comprehensive, real-time breakdown of index saturation levels and part classification categories matching PDF revision requirements.
          </p>
        </div>
        <div className="flex space-x-6">
          <div className="bg-slate-800 p-4 rounded-xl border border-slate-750">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Total Codes</span>
            <span className="text-2xl font-black font-mono text-white mt-0.5 block">{totalCodes}</span>
          </div>
          <div className="bg-slate-800 p-4 rounded-xl border border-slate-750">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Active Codes</span>
            <span className="text-2xl font-black font-mono text-blue-400 mt-0.5 block">{activeCodes}</span>
          </div>
        </div>
      </div>

      {/* BENTO STATS CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'MFG Products', val: mfgCount, color: 'bg-indigo-50 border-indigo-100 text-indigo-700' },
          { label: 'MFG Projects', val: prjCount, color: 'bg-emerald-50 border-emerald-100 text-emerald-700' },
          { label: 'Support Codes', val: supCount, color: 'bg-amber-50 border-amber-100 text-amber-700' },
          { label: 'Trading Slabs', val: trdCount, color: 'bg-blue-50 border-blue-100 text-blue-700' },
          { label: 'Fixed Assets', val: faCount, color: 'bg-rose-50 border-rose-100 text-rose-700' },
        ].map((stat, idx) => (
          <div key={idx} className={`p-4 rounded-xl border ${stat.color} shadow-xs`}>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block font-mono">
              {stat.label}
            </span>
            <span className="text-3xl font-black font-mono mt-1 block">
              {stat.val}
            </span>
          </div>
        ))}
      </div>

      {/* CENTRAL ANALYTICAL COLUMNS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: SATURATION PROACTIVE ALERTS (Note 1) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-1.5">
                <ShieldAlert className="h-4.5 w-4.5 text-rose-500 shrink-0" />
                <span>Slab Saturation Warning Centre (Note 1)</span>
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">THRESHOLD &gt; 70%</span>
            </div>

            {saturationAlerts.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 border border-slate-200 border-dashed rounded-xl">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700">All Slab Slabs Operating Securely</p>
                <p className="text-[11px] text-slate-400 mt-0.5">All configured corporate index matrices are below 70% utilization capacity.</p>
              </div>
            ) : (
              <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
                {saturationAlerts.map((alert, idx) => (
                  <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex justify-between items-start mb-1.5">
                      <div>
                        <span className="text-[9px] font-extrabold font-mono bg-rose-50 border border-rose-200 text-rose-800 px-1.5 py-0.5 rounded uppercase">
                          {alert.groupId}
                        </span>
                        <span className="text-xs font-bold text-slate-800 ml-2">{alert.groupName} &bull; {alert.codeTypeLabel}</span>
                      </div>
                      <span className={`text-xs font-bold font-mono ${alert.pct >= 100 ? 'text-rose-600' : 'text-amber-600'}`}>
                        {alert.pct}% Saturated
                      </span>
                    </div>

                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          alert.pct >= 100 ? 'bg-rose-500' : alert.pct > 80 ? 'bg-amber-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${Math.min(alert.pct, 100)}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold font-mono mt-2">
                      <span>Index Slab: {alert.rangeText}</span>
                      <span>Allocated: {alert.used} / {alert.total} codes</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-500 mt-4">
            <Info className="h-4 w-4 text-slate-400 shrink-0 inline-block mr-1.5 align-text-bottom" />
            <span>If a slab range reaches saturation, the auto-generator will skip to the next active slab or trigger a warning. Proactively insert wider slabs in the <strong>Slab Range Matrix</strong> configuration.</span>
          </div>
        </div>

        {/* RIGHT COLUMN: CLASSIFICATION RATIOS & STATISTICS */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-1.5">
                <TrendingUp className="h-4.5 w-4.5 text-blue-500" />
                <span>Classification Modifiers (Note 2 & 3)</span>
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">REGISTRY BREAKDOWN</span>
            </div>

            <div className="space-y-4">
              {/* Standard */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                  <span className="flex items-center space-x-1">
                    <span className="h-2 w-2 rounded-full bg-blue-600" />
                    <span>Standard Parts</span>
                  </span>
                  <span className="font-mono text-slate-800 font-bold">
                    {standardCount} items ({totalCodes > 0 ? Math.round((standardCount / totalCodes) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full">
                  <div 
                    className="h-full bg-blue-600 rounded-full" 
                    style={{ width: `${totalCodes > 0 ? (standardCount / totalCodes) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Spares */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                  <span className="flex items-center space-x-1">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <span>Spares Conversion (Prefix R-)</span>
                  </span>
                  <span className="font-mono text-slate-800 font-bold">
                    {spareCount} items ({totalCodes > 0 ? Math.round((spareCount / totalCodes) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full">
                  <div 
                    className="h-full bg-amber-500 rounded-full" 
                    style={{ width: `${totalCodes > 0 ? (spareCount / totalCodes) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Optional */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                  <span className="flex items-center space-x-1">
                    <span className="h-2 w-2 rounded-full bg-blue-400" />
                    <span>Optional Accessories (Prefix O-)</span>
                  </span>
                  <span className="font-mono text-slate-800 font-bold">
                    {optionalCount} items ({totalCodes > 0 ? Math.round((optionalCount / totalCodes) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full">
                  <div 
                    className="h-full bg-blue-400 rounded-full" 
                    style={{ width: `${totalCodes > 0 ? (optionalCount / totalCodes) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center space-x-1">
                <Activity className="h-3.5 w-3.5 text-slate-400" />
                <span>Auditing Status</span>
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 text-[10px] block font-mono font-bold">Status: Compliance</span>
                  <span className="text-slate-800 font-bold block mt-0.5">Approved (Rev: 00)</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="text-slate-400 text-[10px] block font-mono font-bold">Active Ratio (Note 4)</span>
                  <span className="text-slate-800 font-bold block mt-0.5">
                    {totalCodes > 0 ? Math.round((activeCodes / totalCodes) * 100) : 100}% Active
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 font-mono text-center pt-4">
            System Index ID &mdash; MANATEC-NCC-CFG0200
          </div>
        </div>

      </div>

    </div>
  );
}
