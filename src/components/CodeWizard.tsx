import React, { useState, useEffect } from 'react';
import { 
  Cpu, Wrench, Package, Shield, HelpCircle, 
  Layers, Plus, RefreshCw, CheckCircle2, AlertTriangle, Info, Copy
} from 'lucide-react';
import { MainCategory, ProductGroup, SupportConfig, TradingGroup, FixedAssetConfig, GeneratedCodeItem, CodeRange } from '../types';
import { INITIAL_MFG_GROUPS, INITIAL_PRJ_GROUPS, INITIAL_SUPPORT_CONFIGS, INITIAL_TRADING_GROUPS, INITIAL_FA_CONFIGS, CODE_TYPE_LABELS } from '../data/codeMatrix';
import { findNextActiveRangeAndSerial, buildFullCode, formatSerialNumber } from '../utils/codeGenerator';

interface CodeWizardProps {
  activeItems: GeneratedCodeItem[];
  onAddCodeItem: (item: GeneratedCodeItem) => void;
  mfgGroups: ProductGroup[];
  prjGroups: ProductGroup[];
  supConfigs: SupportConfig[];
  trdGroups: TradingGroup[];
  faConfigs: FixedAssetConfig[];
  onSwitchToMatrix: () => void;
}

export default function CodeWizard({
  activeItems,
  onAddCodeItem,
  mfgGroups,
  prjGroups,
  supConfigs,
  trdGroups,
  faConfigs,
  onSwitchToMatrix,
}: CodeWizardProps) {
  // Main state
  const [mainCategory, setMainCategory] = useState<MainCategory>('MFG');
  
  // Selection states based on category
  const [selectedMfgGroup, setSelectedMfgGroup] = useState<string>('WA'); // Default Wheel Aligner
  const [selectedMfgType, setSelectedMfgType] = useState<string>('M'); // Default Raw material
  
  const [selectedPrjGroup, setSelectedPrjGroup] = useState<string>('RC');
  const [selectedPrjType, setSelectedPrjType] = useState<string>('M');

  const [selectedSupConfig, setSelectedSupConfig] = useState<string>('H');
  
  const [selectedTrdGroup, setSelectedTrdGroup] = useState<string>('TRD_WA');
  const [selectedTrdType, setSelectedTrdType] = useState<string>('T');

  const [selectedFaConfig, setSelectedFaConfig] = useState<string>('CMP');

  // Modifier modifier
  const [modifier, setModifier] = useState<'Standard' | 'Spare' | 'Optional'>('Standard');

  // Item metadata
  const [itemName, setItemName] = useState('');
  const [description, setDescription] = useState('');

  // Generated status
  const [nextSerial, setNextSerial] = useState<number | null>(null);
  const [activeRange, setActiveRange] = useState<CodeRange | null>(null);
  const [isSaturated, setIsSaturated] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [lastGeneratedCode, setLastGeneratedCode] = useState('');

  // Reset modifiers when main category changes
  useEffect(() => {
    setModifier('Standard');
    setShowSuccessAlert(false);
    setCopiedCode(false);
  }, [mainCategory]);

  // Dynamic calculations for Next Serial & Active Range based on selected options
  useEffect(() => {
    let ranges: CodeRange[] = [];
    let groupId = '';
    let codeType = '';

    if (mainCategory === 'MFG') {
      const grp = mfgGroups.find(g => g.id === selectedMfgGroup);
      ranges = grp?.ranges[selectedMfgType] || [];
      groupId = selectedMfgGroup;
      codeType = selectedMfgType;
    } else if (mainCategory === 'PRJ') {
      const grp = prjGroups.find(g => g.id === selectedPrjGroup);
      ranges = grp?.ranges[selectedPrjType] || [];
      groupId = selectedPrjGroup;
      codeType = selectedPrjType;
    } else if (mainCategory === 'SUP') {
      const cfg = supConfigs.find(c => c.id === selectedSupConfig);
      ranges = cfg?.ranges || [];
      groupId = selectedSupConfig;
      codeType = selectedSupConfig;
    } else if (mainCategory === 'TRD') {
      const grp = trdGroups.find(g => g.id === selectedTrdGroup);
      ranges = grp?.ranges[selectedTrdType] || [];
      groupId = selectedTrdGroup;
      codeType = selectedTrdType;
    } else if (mainCategory === 'FA') {
      const cfg = faConfigs.find(c => c.id === selectedFaConfig);
      ranges = cfg?.ranges || [];
      groupId = selectedFaConfig;
      codeType = selectedFaConfig;
    }

    const result = findNextActiveRangeAndSerial(ranges, activeItems, mainCategory, groupId, codeType);
    setActiveRange(result.range);
    setNextSerial(result.serial);
    setIsSaturated(result.isSaturated);
  }, [
    mainCategory,
    selectedMfgGroup,
    selectedMfgType,
    selectedPrjGroup,
    selectedPrjType,
    selectedSupConfig,
    selectedTrdGroup,
    selectedTrdType,
    selectedFaConfig,
    activeItems,
    mfgGroups,
    prjGroups,
    supConfigs,
    trdGroups,
    faConfigs
  ]);

  // Generate and register the code
  const handleGenerateCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (nextSerial === null || isSaturated) return;

    let groupId = '';
    let groupName = '';
    let codeType = '';
    let codeTypeLabel = '';

    if (mainCategory === 'MFG') {
      const grp = mfgGroups.find(g => g.id === selectedMfgGroup);
      groupId = selectedMfgGroup;
      groupName = grp?.name || '';
      codeType = selectedMfgType;
      codeTypeLabel = CODE_TYPE_LABELS[selectedMfgType] || selectedMfgType;
    } else if (mainCategory === 'PRJ') {
      const grp = prjGroups.find(g => g.id === selectedPrjGroup);
      groupId = selectedPrjGroup;
      groupName = grp?.name || '';
      codeType = selectedPrjType;
      codeTypeLabel = CODE_TYPE_LABELS[selectedPrjType] || selectedPrjType;
    } else if (mainCategory === 'SUP') {
      const cfg = supConfigs.find(c => c.id === selectedSupConfig);
      groupId = selectedSupConfig;
      groupName = 'Manufacturing Support';
      codeType = selectedSupConfig;
      codeTypeLabel = cfg?.name || '';
    } else if (mainCategory === 'TRD') {
      const grp = trdGroups.find(g => g.id === selectedTrdGroup);
      groupId = selectedTrdGroup;
      groupName = grp?.name || '';
      codeType = selectedTrdType;
      codeTypeLabel = CODE_TYPE_LABELS[selectedTrdType] || selectedTrdType;
    } else if (mainCategory === 'FA') {
      const cfg = faConfigs.find(c => c.id === selectedFaConfig);
      groupId = selectedFaConfig;
      groupName = 'Fixed Assets';
      codeType = selectedFaConfig;
      codeTypeLabel = cfg?.name || '';
    }

    const { displayCode } = buildFullCode({
      mainCategory,
      groupId,
      codeType,
      serial: nextSerial,
      modifier,
    });

    const newItem: GeneratedCodeItem = {
      id: `${mainCategory}-${groupId}-${codeType}-${nextSerial}-${Date.now()}`,
      code: displayCode,
      mainCategory,
      groupName,
      groupId,
      codeType: codeTypeLabel,
      serialNumber: nextSerial,
      itemName: itemName.trim() || `Unnamed Item (${displayCode})`,
      description: description.trim() || `Automatically generated under ${groupName}`,
      createdDate: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: 'Active',
      modifier,
    };

    onAddCodeItem(newItem);
    setLastGeneratedCode(displayCode);
    setShowSuccessAlert(true);
    setCopiedCode(false);

    // Reset simple form bits
    setItemName('');
    setDescription('');

    // Clear alert after 5s
    setTimeout(() => {
      setShowSuccessAlert(false);
    }, 6000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Get range details
  const getRangeDisplayText = () => {
    if (isSaturated) {
      return 'All defined slabs are fully saturated!';
    }
    if (activeRange) {
      const usedInSlab = activeItems.filter(item => 
        item.status === 'Active' &&
        item.mainCategory === mainCategory &&
        item.groupId === (mainCategory === 'MFG' ? selectedMfgGroup : mainCategory === 'PRJ' ? selectedPrjGroup : mainCategory === 'SUP' ? selectedSupConfig : mainCategory === 'TRD' ? selectedTrdGroup : selectedFaConfig) &&
        item.codeType === (mainCategory === 'MFG' ? CODE_TYPE_LABELS[selectedMfgType] : mainCategory === 'PRJ' ? CODE_TYPE_LABELS[selectedPrjType] : mainCategory === 'SUP' ? supConfigs.find(c => c.id === selectedSupConfig)?.name : mainCategory === 'TRD' ? CODE_TYPE_LABELS[selectedTrdType] : faConfigs.find(c => c.id === selectedFaConfig)?.name) &&
        item.serialNumber >= activeRange.start &&
        item.serialNumber <= activeRange.end
      ).length;

      const totalSlots = activeRange.end - activeRange.start + 1;
      const pct = Math.round((usedInSlab / totalSlots) * 100);

      return (
        <div className="mt-2 text-xs text-slate-500 bg-slate-50 p-3 rounded-lg border border-slate-200">
          <div className="flex justify-between font-semibold mb-1">
            <span>Slab Range: <span className="font-mono text-slate-900 font-bold">{formatSerialNumber(activeRange.start)} - {formatSerialNumber(activeRange.end)}</span></span>
            <span className={pct > 80 ? 'text-rose-600 font-bold' : 'text-slate-600 font-bold'}>{pct}% Saturated ({usedInSlab}/{totalSlots} used)</span>
          </div>
          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-300 ${pct > 80 ? 'bg-rose-500' : pct > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
              style={{ width: `${Math.min(pct, 100)}%` }}
            />
          </div>
        </div>
      );
    }
    return 'No active slabs configured for this combination!';
  };

  // Build current live preview code representation
  const getLivePreviewCode = () => {
    if (isSaturated || nextSerial === null) {
      return 'SATURATED';
    }
    let gId = '';
    let cType = '';

    if (mainCategory === 'MFG') {
      gId = selectedMfgGroup;
      cType = selectedMfgType;
    } else if (mainCategory === 'PRJ') {
      gId = selectedPrjGroup;
      cType = selectedPrjType;
    } else if (mainCategory === 'SUP') {
      gId = selectedSupConfig;
      cType = selectedSupConfig;
    } else if (mainCategory === 'TRD') {
      gId = selectedTrdGroup;
      cType = selectedTrdType;
    } else if (mainCategory === 'FA') {
      gId = selectedFaConfig;
      cType = selectedFaConfig;
    }

    const { displayCode } = buildFullCode({
      mainCategory,
      groupId: gId,
      codeType: cType,
      serial: nextSerial,
      modifier,
    });

    return displayCode;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
      
      {/* LEFT: Parameters Selection Form */}
      <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center space-x-2 pb-4 mb-6 border-b border-slate-100">
            <Layers className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Pull-Down Code Matrix Wizard</h2>
          </div>

          {/* SUCCESS BANNER */}
          {showSuccessAlert && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-3 text-emerald-800 animate-fadeIn">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-bold text-sm">Code Registered Successfully!</p>
                <p className="text-xs text-emerald-700 mt-1">
                  Code <span className="font-mono font-bold bg-white px-1.5 py-0.5 border border-emerald-100 rounded">{lastGeneratedCode}</span> was entered into the Item Master (CFG0200).
                </p>
                <button 
                  onClick={() => copyToClipboard(lastGeneratedCode)}
                  className="mt-2 text-xs font-bold text-emerald-900 hover:underline flex items-center space-x-1"
                >
                  <Copy className="h-3 w-3" />
                  <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 1: Main Category (Professional Card Selection) */}
          <div className="mb-6">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              1. Select System Category Group
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { id: 'MFG', label: 'MFG Product', color: 'border-indigo-100 text-indigo-700 bg-indigo-50/40 hover:bg-indigo-50' },
                { id: 'PRJ', label: 'MFG Project', color: 'border-emerald-100 text-emerald-700 bg-emerald-50/40 hover:bg-emerald-50' },
                { id: 'SUP', label: 'Product Support', color: 'border-amber-100 text-amber-700 bg-amber-50/40 hover:bg-amber-50' },
                { id: 'TRD', label: 'Trading Product', color: 'border-blue-100 text-blue-700 bg-blue-50/40 hover:bg-blue-50' },
                { id: 'FA', label: 'Fixed Asset', color: 'border-rose-100 text-rose-700 bg-rose-50/40 hover:bg-rose-50' },
              ].map((cat) => {
                const isSel = mainCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setMainCategory(cat.id as MainCategory)}
                    className={`p-3 rounded-xl border text-xs font-bold text-center transition-all duration-150 ${
                      isSel 
                        ? 'border-blue-600 bg-blue-600 text-white shadow-md scale-102' 
                        : cat.color
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: Category-Specific Pull Down Selectors */}
          <div className="mb-6 space-y-4 bg-slate-50/60 p-4 rounded-xl border border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              2. Configure Options
            </h3>

            {/* MFG OPTIONS */}
            {mainCategory === 'MFG' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Product Group*
                  </label>
                  <select
                    value={selectedMfgGroup}
                    onChange={(e) => setSelectedMfgGroup(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
                  >
                    {mfgGroups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Product Code Type*
                  </label>
                  <select
                    value={selectedMfgType}
                    onChange={(e) => setSelectedMfgType(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
                  >
                    {Object.keys(CODE_TYPE_LABELS)
                      .filter(key => ['M', 'Y', 'P', 'B', 'E', 'F', 'MX', 'X', 'MA', 'A', 'ZO', 'Z'].includes(key))
                      .map((key) => {
                        // Check if active group supports this code type
                        const activeGrp = mfgGroups.find(g => g.id === selectedMfgGroup);
                        const hasRange = activeGrp?.ranges[key] && activeGrp.ranges[key].length > 0;
                        return (
                          <option key={key} value={key} disabled={!hasRange}>
                            {key} - {CODE_TYPE_LABELS[key]} {!hasRange ? '(No Slabs)' : ''}
                          </option>
                        );
                      })}
                  </select>
                </div>
              </div>
            )}

            {/* PRJ OPTIONS */}
            {mainCategory === 'PRJ' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Manufacturing Project Group*
                  </label>
                  <select
                    value={selectedPrjGroup}
                    onChange={(e) => setSelectedPrjGroup(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
                  >
                    {prjGroups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.id})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Project Code Type*
                  </label>
                  <select
                    value={selectedPrjType}
                    onChange={(e) => setSelectedPrjType(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
                  >
                    {Object.keys(CODE_TYPE_LABELS)
                      .filter(key => ['M', 'Y', 'P', 'B', 'E', 'F', 'MX', 'X', 'MA', 'A', 'RO', 'R'].includes(key))
                      .map((key) => {
                        const activeGrp = prjGroups.find(g => g.id === selectedPrjGroup);
                        const hasRange = activeGrp?.ranges[key] && activeGrp.ranges[key].length > 0;
                        return (
                          <option key={key} value={key} disabled={!hasRange}>
                            {key} - {CODE_TYPE_LABELS[key]} {!hasRange ? '(No Slabs)' : ''}
                          </option>
                        );
                      })}
                  </select>
                </div>
              </div>
            )}

            {/* PRODUCT SUPPORT OPTIONS */}
            {mainCategory === 'SUP' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Support Code Type*
                </label>
                <select
                  value={selectedSupConfig}
                  onChange={(e) => setSelectedSupConfig(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
                >
                  {supConfigs.map((cfg) => (
                    <option key={cfg.id} value={cfg.id}>
                      {cfg.id} - {cfg.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* TRADING PRODUCT OPTIONS */}
            {mainCategory === 'TRD' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Trading Product Group*
                  </label>
                  <select
                    value={selectedTrdGroup}
                    onChange={(e) => setSelectedTrdGroup(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
                  >
                    {trdGroups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Trading Code Type*
                  </label>
                  <select
                    value={selectedTrdType}
                    onChange={(e) => setSelectedTrdType(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
                  >
                    {['T', 'TS', 'TO', 'TG'].map((key) => {
                      const activeGrp = trdGroups.find(g => g.id === selectedTrdGroup);
                      const hasRange = activeGrp?.ranges[key] && activeGrp.ranges[key].length > 0;
                      return (
                        <option key={key} value={key} disabled={!hasRange}>
                          {key} - {CODE_TYPE_LABELS[key]} {!hasRange ? '(No Slabs)' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
            )}

            {/* FIXED ASSET OPTIONS */}
            {mainCategory === 'FA' && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Asset Code Type*
                </label>
                <select
                  value={selectedFaConfig}
                  onChange={(e) => setSelectedFaConfig(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden"
                >
                  {faConfigs.map((cfg) => (
                    <option key={cfg.id} value={cfg.id}>
                      {cfg.id} - {cfg.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Prefixes Modification (Notes 2 & 3: R- / O-) */}
            {(mainCategory === 'MFG' || mainCategory === 'PRJ') && (
              <div className="pt-2 border-t border-slate-200/60">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                  3. Item Modifier Prefix (Note 2 & Note 3)
                </label>
                <div className="flex space-x-3">
                  {[
                    { id: 'Standard', label: 'Standard Code (No Prefix)', desc: 'Regular items' },
                    { id: 'Spare', label: 'Spare Prefix (R-)', desc: 'For spares conversion' },
                    { id: 'Optional', label: 'Optional Prefix (O-)', desc: 'For optional accessory conversion' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setModifier(opt.id as any)}
                      className={`flex-1 p-2.5 rounded-lg border text-left transition-all duration-150 ${
                        modifier === opt.id
                          ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500 text-blue-900'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <p className="text-xs font-bold">{opt.label}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* STEP 3: ITEM METADATA FORM */}
          <div className="mb-6 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              4. Enter Item Specifications
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Item Name / Label*
                </label>
                <input
                  type="text"
                  required
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g. Wheel Aligner Camera Boom Assembly v4"
                  className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden text-slate-900 placeholder:text-slate-400 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Short Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide technical description or usage context..."
                  rows={2}
                  className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-hidden text-slate-900 placeholder:text-slate-400 font-medium"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs text-slate-400 flex items-center space-x-1">
            <Info className="h-3.5 w-3.5" />
            <span>Codes are persisted in the local browser state.</span>
          </div>
          <button
            type="submit"
            onClick={handleGenerateCode}
            disabled={isSaturated || nextSerial === null || !itemName.trim()}
            className={`px-6 py-3 rounded-xl font-bold text-sm shadow-sm flex items-center space-x-2 transition-all duration-150 ${
              isSaturated || nextSerial === null || !itemName.trim()
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-md cursor-pointer'
            }`}
          >
            <Plus className="h-4 w-4" />
            <span>Generate & Register</span>
          </button>
        </div>
      </div>

      {/* RIGHT: LIVE SCREEN PREVIEW & SUMMARY GRAPHIC */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Realtime Generated Code Card (Polished 3D style) */}
        <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 relative overflow-hidden flex flex-col justify-between h-[300px]">
          {/* Decorative watermarks */}
          <div className="absolute right-0 top-0 text-slate-800 text-9xl font-extrabold select-none opacity-20 transform translate-x-10 -translate-y-10 font-mono">
            {mainCategory}
          </div>
          <div className="absolute left-0 bottom-0 text-slate-800 text-7xl font-extrabold select-none opacity-10 transform -translate-x-5 translate-y-5 font-mono">
            CFG
          </div>

          <div className="relative z-10">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold tracking-widest text-blue-400 uppercase font-mono">
                Code Generator Output
              </span>
              <span className="bg-slate-800 text-slate-300 text-[10px] font-bold px-2 py-1 rounded-md font-mono uppercase">
                Active Code
              </span>
            </div>

            {/* Giant Monospaced Output */}
            <div className="mt-8">
              <p className="text-xs text-slate-400 font-semibold mb-1">Generated ERP Code:</p>
              <div className="flex items-center space-x-3">
                <span className={`font-mono text-3xl sm:text-4xl font-extrabold tracking-wider ${isSaturated ? 'text-rose-400' : 'text-white'}`}>
                  {getLivePreviewCode()}
                </span>
                {!isSaturated && nextSerial !== null && (
                  <button 
                    onClick={() => copyToClipboard(getLivePreviewCode())}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md transition-colors"
                    title="Copy Code"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                )}
              </div>
              {copiedCode && <span className="text-xs text-emerald-400 mt-1 block font-semibold">Copied!</span>}
            </div>
          </div>

          <div className="relative z-10 border-t border-slate-800 pt-4 mt-auto">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">System Category:</span>
                <span className="font-bold text-slate-200">
                  {mainCategory === 'MFG' && 'Manufacturing Product'}
                  {mainCategory === 'PRJ' && 'Manufacturing Project'}
                  {mainCategory === 'SUP' && 'Product Support'}
                  {mainCategory === 'TRD' && 'Trading Product'}
                  {mainCategory === 'FA' && 'Fixed Asset'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Assigned Serial:</span>
                <span className="font-mono font-bold text-blue-300">
                  {nextSerial !== null && !isSaturated ? formatSerialNumber(nextSerial) : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Real-time Slab Check Information Panel */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 flex items-center space-x-1.5">
              <RefreshCw className="h-4 w-4 text-blue-500" />
              <span>Real-time Slab Validation</span>
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase font-mono">Note 1 & 4</span>
          </div>

          <div className="mt-4 space-y-3">
            {getRangeDisplayText()}

            {isSaturated ? (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs flex items-start space-x-2">
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Slab Saturation Warning!</p>
                  <p className="text-rose-700 mt-0.5">
                    This code type group has fully saturated its defined range slabs. To proceed, please update or add a new slab range in the Range Manager.
                  </p>
                  <button
                    onClick={onSwitchToMatrix}
                    className="mt-2 text-rose-900 font-bold hover:underline flex items-center space-x-1"
                  >
                    <span>Configure Slabs Now</span>
                    <span>&rarr;</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-blue-800 text-xs flex items-start space-x-2">
                <Info className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Auto-Generation Rules Active:</p>
                  <ul className="list-disc pl-4 mt-1 space-y-1 text-blue-700 font-medium">
                    <li>Note 4: Only active registered codes are counted when deriving the next index.</li>
                    <li>Automatic detection of empty/used slabs with fallback routing is fully functional.</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PDF Rules Reference Widget */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3 flex items-center space-x-1.5">
            <Shield className="h-4 w-4 text-slate-500" />
            <span>Manatec ERP Rule Compliance</span>
          </h4>
          <div className="space-y-3 text-xs text-slate-600">
            <div className="flex items-start space-x-2">
              <span className="bg-slate-200 text-slate-800 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">Note 1</span>
              <p>Ranges automatically safeguard boundaries. Expandable from the Slab Manager when saturated.</p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="bg-slate-200 text-slate-800 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">Note 2</span>
              <p>Prefix <strong className="font-mono text-slate-800">R-</strong> designates that this item has been converted to a spare part.</p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="bg-slate-200 text-slate-800 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">Note 3</span>
              <p>Prefix <strong className="font-mono text-slate-800">O-</strong> converts existing standard codes into optional accessories.</p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="bg-slate-200 text-slate-800 font-bold px-1.5 py-0.5 rounded text-[10px] shrink-0">Note 4</span>
              <p>Maintains dynamic system indexes by omitting retired/inactive code elements immediately.</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
