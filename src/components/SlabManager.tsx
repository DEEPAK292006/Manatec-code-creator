import React, { useState } from 'react';
import { 
  Layers, Plus, Edit2, Trash2, Check, X, AlertTriangle, Info, ShieldAlert, Grid, ArrowRight
} from 'lucide-react';
import { MainCategory, ProductGroup, SupportConfig, TradingGroup, FixedAssetConfig, CodeRange, GeneratedCodeItem } from '../types';
import { CODE_TYPE_LABELS } from '../data/codeMatrix';

interface SlabManagerProps {
  activeItems: GeneratedCodeItem[];
  mfgGroups: ProductGroup[];
  prjGroups: ProductGroup[];
  supConfigs: SupportConfig[];
  trdGroups: TradingGroup[];
  faConfigs: FixedAssetConfig[];
  onAddMfgRange: (groupId: string, codeType: string, range: CodeRange) => void;
  onUpdateMfgRange: (groupId: string, codeType: string, rangeId: string, updated: Partial<CodeRange>) => void;
  onDeleteMfgRange: (groupId: string, codeType: string, rangeId: string) => void;
  
  onAddPrjRange: (groupId: string, codeType: string, range: CodeRange) => void;
  onUpdatePrjRange: (groupId: string, codeType: string, rangeId: string, updated: Partial<CodeRange>) => void;
  onDeletePrjRange: (groupId: string, codeType: string, rangeId: string) => void;

  onAddSupportRange: (id: string, range: CodeRange) => void;
  onUpdateSupportRange: (id: string, rangeId: string, updated: Partial<CodeRange>) => void;
  onDeleteSupportRange: (id: string, rangeId: string) => void;

  onAddTradingRange: (groupId: string, type: string, range: CodeRange) => void;
  onUpdateTradingRange: (groupId: string, type: string, rangeId: string, updated: Partial<CodeRange>) => void;
  onDeleteTradingRange: (groupId: string, type: string, rangeId: string) => void;

  onAddFaRange: (id: string, range: CodeRange) => void;
  onUpdateFaRange: (id: string, rangeId: string, updated: Partial<CodeRange>) => void;
  onDeleteFaRange: (id: string, rangeId: string) => void;
}

export default function SlabManager({
  activeItems,
  mfgGroups,
  prjGroups,
  supConfigs,
  trdGroups,
  faConfigs,
  onAddMfgRange,
  onUpdateMfgRange,
  onDeleteMfgRange,
  onAddPrjRange,
  onUpdatePrjRange,
  onDeletePrjRange,
  onAddSupportRange,
  onUpdateSupportRange,
  onDeleteSupportRange,
  onAddTradingRange,
  onUpdateTradingRange,
  onDeleteTradingRange,
  onAddFaRange,
  onUpdateFaRange,
  onDeleteFaRange,
}: SlabManagerProps) {
  // Config Category
  const [selectedCat, setSelectedCat] = useState<MainCategory>('MFG');
  
  // Selection based on category
  const [selectedGroupId, setSelectedGroupId] = useState('WA');

  // Modal / Inline Add State
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedCodeTypeForAdd, setSelectedCodeTypeForAdd] = useState('M');
  const [newRangeStart, setNewRangeStart] = useState('');
  const [newRangeEnd, setNewRangeEnd] = useState('');

  // Editing State
  const [editingRangeId, setEditingRangeId] = useState<string | null>(null);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');

  // Update Group Selection if category changes
  const handleCatChange = (cat: MainCategory) => {
    setSelectedCat(cat);
    setShowAddForm(false);
    setEditingRangeId(null);
    if (cat === 'MFG') setSelectedGroupId(mfgGroups[0]?.id || 'WA');
    else if (cat === 'PRJ') setSelectedGroupId(prjGroups[0]?.id || 'RC');
    else if (cat === 'SUP') setSelectedGroupId(supConfigs[0]?.id || 'H');
    else if (cat === 'TRD') setSelectedGroupId(trdGroups[0]?.id || 'TRD_WA');
    else if (cat === 'FA') setSelectedGroupId(faConfigs[0]?.id || 'BLD');
  };

  // Helper to count used items inside a specific range
  const countUsedInRange = (range: CodeRange, groupId: string, codeType: string) => {
    return activeItems.filter(item => {
      if (item.status !== 'Active') return false;
      if (item.mainCategory !== selectedCat) return false;
      if (item.groupId !== groupId) return false;
      
      // Match the type label
      let typeLabel = '';
      if (selectedCat === 'MFG' || selectedCat === 'PRJ' || selectedCat === 'TRD') {
        typeLabel = CODE_TYPE_LABELS[codeType] || codeType;
      } else if (selectedCat === 'SUP') {
        typeLabel = supConfigs.find(c => c.id === groupId)?.name || '';
      } else if (selectedCat === 'FA') {
        typeLabel = faConfigs.find(c => c.id === groupId)?.name || '';
      }

      if (item.codeType !== typeLabel) return false;
      return item.serialNumber >= range.start && item.serialNumber <= range.end;
    }).length;
  };

  // Submit Range Addition
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const startNum = parseInt(newRangeStart);
    const endNum = parseInt(newRangeEnd);

    if (isNaN(startNum) || isNaN(endNum) || startNum < 0 || endNum <= startNum) {
      alert('Please enter valid numeric start and end indices. End must be greater than start.');
      return;
    }

    const rangeId = `${selectedCat.toLowerCase()}_${selectedGroupId.toLowerCase()}_${selectedCodeTypeForAdd.toLowerCase()}_custom_${Date.now()}`;
    const newRange: CodeRange = {
      id: rangeId,
      start: startNum,
      end: endNum,
      current: startNum - 1,
      isSaturated: false,
    };

    if (selectedCat === 'MFG') {
      onAddMfgRange(selectedGroupId, selectedCodeTypeForAdd, newRange);
    } else if (selectedCat === 'PRJ') {
      onAddPrjRange(selectedGroupId, selectedCodeTypeForAdd, newRange);
    } else if (selectedCat === 'SUP') {
      onAddSupportRange(selectedGroupId, newRange);
    } else if (selectedCat === 'TRD') {
      onAddTradingRange(selectedGroupId, selectedCodeTypeForAdd, newRange);
    } else if (selectedCat === 'FA') {
      onAddFaRange(selectedGroupId, newRange);
    }

    // Reset Form
    setNewRangeStart('');
    setNewRangeEnd('');
    setShowAddForm(false);
  };

  // Save Edit
  const handleSaveEdit = (rangeId: string, codeType: string) => {
    const startNum = parseInt(editStart);
    const endNum = parseInt(editEnd);

    if (isNaN(startNum) || isNaN(endNum) || startNum < 0 || endNum <= startNum) {
      alert('Please enter valid numeric start and end values.');
      return;
    }

    const updated = { start: startNum, end: endNum };

    if (selectedCat === 'MFG') {
      onUpdateMfgRange(selectedGroupId, codeType, rangeId, updated);
    } else if (selectedCat === 'PRJ') {
      onUpdatePrjRange(selectedGroupId, codeType, rangeId, updated);
    } else if (selectedCat === 'SUP') {
      onUpdateSupportRange(selectedGroupId, rangeId, updated);
    } else if (selectedCat === 'TRD') {
      onUpdateTradingRange(selectedGroupId, codeType, rangeId, updated);
    } else if (selectedCat === 'FA') {
      onUpdateFaRange(selectedGroupId, rangeId, updated);
    }

    setEditingRangeId(null);
  };

  // Delete Range
  const handleDeleteRange = (rangeId: string, codeType: string) => {
    if (!confirm('Are you sure you want to delete this slab range? This will affect next auto-generated number for items matching this slab.')) {
      return;
    }

    if (selectedCat === 'MFG') {
      onDeleteMfgRange(selectedGroupId, codeType, rangeId);
    } else if (selectedCat === 'PRJ') {
      onDeletePrjRange(selectedGroupId, codeType, rangeId);
    } else if (selectedCat === 'SUP') {
      onDeleteSupportRange(selectedGroupId, rangeId);
    } else if (selectedCat === 'TRD') {
      onDeleteTradingRange(selectedGroupId, codeType, rangeId);
    } else if (selectedCat === 'FA') {
      onDeleteFaRange(selectedGroupId, rangeId);
    }
  };

  // Render group list based on category
  const getCurrentGroups = () => {
    if (selectedCat === 'MFG') return mfgGroups;
    if (selectedCat === 'PRJ') return prjGroups;
    if (selectedCat === 'SUP') return supConfigs.map(c => ({ id: c.id, name: c.name }));
    if (selectedCat === 'TRD') return trdGroups;
    if (selectedCat === 'FA') return faConfigs.map(c => ({ id: c.id, name: c.name }));
    return [];
  };

  // Render slabs list for current group
  const renderSlabsForGroup = () => {
    const activeGroup = getCurrentGroups().find(g => g.id === selectedGroupId);
    if (!activeGroup) return null;

    let typesWithSlabs: { typeKey: string; typeName: string; ranges: CodeRange[] }[] = [];

    if (selectedCat === 'MFG') {
      const fullGroup = mfgGroups.find(g => g.id === selectedGroupId);
      if (fullGroup) {
        typesWithSlabs = Object.keys(fullGroup.ranges).map(key => ({
          typeKey: key,
          typeName: CODE_TYPE_LABELS[key] || key,
          ranges: fullGroup.ranges[key] || [],
        }));
      }
    } else if (selectedCat === 'PRJ') {
      const fullGroup = prjGroups.find(g => g.id === selectedGroupId);
      if (fullGroup) {
        typesWithSlabs = Object.keys(fullGroup.ranges).map(key => ({
          typeKey: key,
          typeName: CODE_TYPE_LABELS[key] || key,
          ranges: fullGroup.ranges[key] || [],
        }));
      }
    } else if (selectedCat === 'SUP') {
      const fullConfig = supConfigs.find(c => c.id === selectedGroupId);
      if (fullConfig) {
        typesWithSlabs = [{
          typeKey: fullConfig.id,
          typeName: fullConfig.name,
          ranges: fullConfig.ranges || [],
        }];
      }
    } else if (selectedCat === 'TRD') {
      const fullGroup = trdGroups.find(g => g.id === selectedGroupId);
      if (fullGroup) {
        typesWithSlabs = Object.keys(fullGroup.ranges).map(key => ({
          typeKey: key,
          typeName: CODE_TYPE_LABELS[key] || key,
          ranges: fullGroup.ranges[key] || [],
        }));
      }
    } else if (selectedCat === 'FA') {
      const fullConfig = faConfigs.find(c => c.id === selectedGroupId);
      if (fullConfig) {
        typesWithSlabs = [{
          typeKey: fullConfig.id,
          typeName: fullConfig.name,
          ranges: fullConfig.ranges || [],
        }];
      }
    }

    return (
      <div className="space-y-6">
        {typesWithSlabs.map(({ typeKey, typeName, ranges }) => (
          <div key={typeKey} className="border border-slate-200 rounded-xl bg-white p-5 shadow-xs">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
              <div>
                <span className="text-[10px] font-mono font-bold bg-slate-150 border border-slate-200 text-slate-700 px-2 py-0.5 rounded mr-2">
                  CODE TYPE: {typeKey}
                </span>
                <span className="text-sm font-bold text-slate-800">{typeName}</span>
              </div>
              <button
                onClick={() => {
                  setSelectedCodeTypeForAdd(typeKey);
                  setShowAddForm(true);
                  // scroll to add form
                  setTimeout(() => {
                    document.getElementById('range-action-panel')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}
                className="text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-150 px-2.5 py-1 rounded-lg flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Add Range Slab</span>
              </button>
            </div>

            {/* Slabs ranges grid */}
            {ranges.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No slabs assigned. Auto-generation will bypass this code type until a slab is registered.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ranges.map((range, idx) => {
                  const used = countUsedInRange(range, selectedGroupId, typeKey);
                  const total = range.end - range.start + 1;
                  const pct = Math.round((used / total) * 100);
                  const isEditing = editingRangeId === range.id;

                  return (
                    <div 
                      key={range.id} 
                      className={`p-4 rounded-xl border transition-all ${
                        pct >= 100 
                          ? 'bg-rose-50/50 border-rose-200' 
                          : pct > 80 
                          ? 'bg-amber-50/50 border-amber-200'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-0.5">
                            Slab {idx + 1}
                          </span>
                          {isEditing ? (
                            <div className="flex items-center space-x-1.5 mt-1">
                              <input
                                type="number"
                                value={editStart}
                                onChange={(e) => setEditStart(e.target.value)}
                                className="w-18 bg-white border border-slate-300 rounded p-1 text-xs font-bold text-center"
                              />
                              <span className="text-slate-400 font-bold font-mono">-</span>
                              <input
                                type="number"
                                value={editEnd}
                                onChange={(e) => setEditEnd(e.target.value)}
                                className="w-18 bg-white border border-slate-300 rounded p-1 text-xs font-bold text-center"
                              />
                            </div>
                          ) : (
                            <span className="font-mono text-sm font-extrabold text-slate-800">
                              {range.start.toString().padStart(4, '0')} - {range.end.toString().padStart(4, '0')}
                            </span>
                          )}
                        </div>

                        {/* Slab management buttons */}
                        <div className="flex items-center space-x-1">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => handleSaveEdit(range.id, typeKey)}
                                className="p-1 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => setEditingRangeId(null)}
                                className="p-1 bg-rose-50 text-rose-600 rounded hover:bg-rose-100"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => {
                                  setEditingRangeId(range.id);
                                  setEditStart(range.start.toString());
                                  setEditEnd(range.end.toString());
                                }}
                                className="p-1 hover:bg-slate-200 text-slate-500 rounded"
                                title="Edit slab parameters"
                              >
                                <Edit2 className="h-3 w-3" />
                              </button>
                              <button
                                onClick={() => handleDeleteRange(range.id, typeKey)}
                                className="p-1 hover:bg-rose-100 hover:text-rose-600 text-slate-400 rounded"
                                title="Delete Slab"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Saturation Progress indicator */}
                      <div className="mt-3">
                        <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                          <span>Usage Saturation:</span>
                          <span className={pct >= 100 ? 'text-rose-600 font-bold' : pct > 80 ? 'text-amber-600 font-bold' : 'text-slate-700'}>
                            {used} / {total} slots ({pct}%)
                          </span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-300 ${
                              pct >= 100 ? 'bg-rose-500' : pct > 80 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
      
      {/* LEFT: Categories & Groups tree explorer */}
      <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 mb-4">
          <Grid className="h-5 w-5 text-blue-600" />
          <h2 className="text-md font-bold text-slate-900 font-sans">Corporate Code Matrix</h2>
        </div>

        {/* 1. Category selection */}
        <div className="space-y-1 mb-6">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">
            Category Groups
          </label>
          {[
            { id: 'MFG', label: 'Manufacturing Product', desc: 'M/Y/P/B/E/F/MX/X/MA/A/ZO/Z' },
            { id: 'PRJ', label: 'Manufacturing Project', desc: 'M/Y/P/B/E/F/MX/X/MA/A/RO/R' },
            { id: 'SUP', label: 'Product Support Codes', desc: 'H/HT/S/SC/K/DE/DEP/DM/DMP/SP' },
            { id: 'TRD', label: 'Trading Product Slabs', desc: 'T/TS/TO/TG codes' },
            { id: 'FA', label: 'Fixed Asset Slabs', desc: 'Capital investments' },
          ].map((cat) => {
            const isSel = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleCatChange(cat.id as MainCategory)}
                className={`w-full text-left p-3 rounded-xl border transition-all duration-150 ${
                  isSel 
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm' 
                    : 'border-slate-100 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="font-bold text-xs">{cat.label}</div>
                <div className={`text-[10px] mt-0.5 font-mono truncate ${isSel ? 'text-slate-300' : 'text-slate-400'}`}>
                  {cat.desc}
                </div>
              </button>
            );
          })}
        </div>

        {/* 2. Group Selection list inside selected category */}
        <div className="pt-4 border-t border-slate-100">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 font-mono">
            Product / Asset Lines
          </label>
          <div className="space-y-1 max-h-[250px] overflow-y-auto pr-1">
            {getCurrentGroups().map((g) => {
              const isSel = selectedGroupId === g.id;
              return (
                <button
                  key={g.id}
                  onClick={() => {
                    setSelectedGroupId(g.id);
                    setShowAddForm(false);
                    setEditingRangeId(null);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs font-semibold rounded-lg transition-colors flex justify-between items-center ${
                    isSel 
                      ? 'bg-blue-50 border border-blue-200 text-blue-800' 
                      : 'hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  <span className="truncate pr-2">{g.name}</span>
                  <span className="font-mono bg-white px-1.5 py-0.5 rounded text-[10px] text-slate-500 font-bold border border-slate-100 shrink-0">
                    {g.id}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT: Slab configuration detail pane */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Main interactive slabs rendering */}
        <div>
          <div className="mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-500 font-mono">
              Note 1 Active Configurator
            </span>
            <h3 className="text-lg font-extrabold text-slate-900">
              Slab Range Editor &mdash; {getCurrentGroups().find(g => g.id === selectedGroupId)?.name}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Configure code matrices boundaries here. As ranges saturate, click "Add Range Slab" to register wider index sets.
            </p>
          </div>

          {renderSlabsForGroup()}
        </div>

        {/* ADD RANGE SLAB FORM (ANCORED IN PANEL) */}
        {showAddForm && (
          <div id="range-action-panel" className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-lg animate-fadeIn">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 font-mono block">
                  Matrix Provision
                </span>
                <h4 className="text-sm font-bold text-white">Add New Range Slab Segment</h4>
              </div>
              <button 
                onClick={() => setShowAddForm(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-800 text-xs text-slate-300">
                Registering a new slab for category <span className="font-bold text-white">{selectedCat}</span>, line <span className="font-bold text-white">{selectedGroupId}</span> under code type <span className="font-bold text-white font-mono bg-slate-800 px-1.5 py-0.5 rounded">{selectedCodeTypeForAdd} ({CODE_TYPE_LABELS[selectedCodeTypeForAdd] || selectedCodeTypeForAdd})</span>.
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Slab Start Number*
                  </label>
                  <input
                    type="number"
                    required
                    value={newRangeStart}
                    onChange={(e) => setNewRangeStart(e.target.value)}
                    placeholder="e.g. 13000"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-blue-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Slab End Number*
                  </label>
                  <input
                    type="number"
                    required
                    value={newRangeEnd}
                    onChange={(e) => setNewRangeEnd(e.target.value)}
                    placeholder="e.g. 13499"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 text-xs font-mono font-bold focus:ring-1 focus:ring-blue-500 outline-hidden"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                <p className="text-[10px] text-slate-400 font-mono">
                  ERP Index: {newRangeStart && newRangeEnd ? `${newRangeStart} - ${newRangeEnd}` : 'N/A'}
                </p>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-md transition-colors flex items-center space-x-1 cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Confirm Slab addition</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Note compliance prompt */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 flex items-start space-x-2">
          <ShieldAlert className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-slate-700">Audit Compliance Guideline (Note 1 & 4):</p>
            <p className="mt-0.5 text-slate-600">
              When a slab range is updated, existing codes allocated in that range are evaluated immediately in real-time. Only active items are used to verify current boundaries. Be extremely careful when editing or deleting ranges containing live active parts as it may disrupt current auto-generation sequences.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
