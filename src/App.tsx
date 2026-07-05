import React, { useState, useEffect } from 'react';
import { Cpu, ShieldAlert, CheckCircle2, HelpCircle } from 'lucide-react';
import Header from './components/Header';
import CodeWizard from './components/CodeWizard';
import ItemMaster from './components/ItemMaster';
import SlabManager from './components/SlabManager';
import Analytics from './components/Analytics';
import { GeneratedCodeItem, ProductGroup, SupportConfig, TradingGroup, FixedAssetConfig, CodeRange } from './types';

// Initial constants
import { 
  INITIAL_MFG_GROUPS, 
  INITIAL_PRJ_GROUPS, 
  INITIAL_SUPPORT_CONFIGS, 
  INITIAL_TRADING_GROUPS, 
  INITIAL_FA_CONFIGS 
} from './data/codeMatrix';
import { INITIAL_MOCK_ITEMS } from './data/mockItems';

export default function App() {
  const [activeTab, setActiveTab] = useState('wizard');

  // Load / Save code items
  const [items, setItems] = useState<GeneratedCodeItem[]>(() => {
    const saved = localStorage.getItem('manatec_items');
    return saved ? JSON.parse(saved) : INITIAL_MOCK_ITEMS;
  });

  useEffect(() => {
    localStorage.setItem('manatec_items', JSON.stringify(items));
  }, [items]);

  // Load / Save MFG configuration
  const [mfgGroups, setMfgGroups] = useState<ProductGroup[]>(() => {
    const saved = localStorage.getItem('manatec_mfg_groups');
    return saved ? JSON.parse(saved) : INITIAL_MFG_GROUPS;
  });

  useEffect(() => {
    localStorage.setItem('manatec_mfg_groups', JSON.stringify(mfgGroups));
  }, [mfgGroups]);

  // Load / Save PRJ configuration
  const [prjGroups, setPrjGroups] = useState<ProductGroup[]>(() => {
    const saved = localStorage.getItem('manatec_prj_groups');
    return saved ? JSON.parse(saved) : INITIAL_PRJ_GROUPS;
  });

  useEffect(() => {
    localStorage.setItem('manatec_prj_groups', JSON.stringify(prjGroups));
  }, [prjGroups]);

  // Load / Save Support configuration
  const [supConfigs, setSupConfigs] = useState<SupportConfig[]>(() => {
    const saved = localStorage.getItem('manatec_sup_configs');
    return saved ? JSON.parse(saved) : INITIAL_SUPPORT_CONFIGS;
  });

  useEffect(() => {
    localStorage.setItem('manatec_sup_configs', JSON.stringify(supConfigs));
  }, [supConfigs]);

  // Load / Save Trading configuration
  const [trdGroups, setTrdGroups] = useState<TradingGroup[]>(() => {
    const saved = localStorage.getItem('manatec_trd_groups');
    return saved ? JSON.parse(saved) : INITIAL_TRADING_GROUPS;
  });

  useEffect(() => {
    localStorage.setItem('manatec_trd_groups', JSON.stringify(trdGroups));
  }, [trdGroups]);

  // Load / Save Fixed Asset configuration
  const [faConfigs, setFaConfigs] = useState<FixedAssetConfig[]>(() => {
    const saved = localStorage.getItem('manatec_fa_configs');
    return saved ? JSON.parse(saved) : INITIAL_FA_CONFIGS;
  });

  useEffect(() => {
    localStorage.setItem('manatec_fa_configs', JSON.stringify(faConfigs));
  }, [faConfigs]);

  // Items CRUD handlers
  const handleAddCodeItem = (newItem: GeneratedCodeItem) => {
    setItems((prev) => [newItem, ...prev]);
  };

  const handleUpdateCodeItem = (id: string, updated: Partial<GeneratedCodeItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
  };

  const handleDeleteCodeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSeedMockData = () => {
    setItems(INITIAL_MOCK_ITEMS);
  };

  const handleClearAllItems = () => {
    setItems([]);
  };

  // MFG Ranges modifiers
  const handleAddMfgRange = (groupId: string, codeType: string, range: CodeRange) => {
    setMfgGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const currentRanges = g.ranges[codeType] || [];
        return {
          ...g,
          ranges: {
            ...g.ranges,
            [codeType]: [...currentRanges, range],
          },
        };
      })
    );
  };

  const handleUpdateMfgRange = (
    groupId: string,
    codeType: string,
    rangeId: string,
    updated: Partial<CodeRange>
  ) => {
    setMfgGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const currentRanges = g.ranges[codeType] || [];
        return {
          ...g,
          ranges: {
            ...g.ranges,
            [codeType]: currentRanges.map((r) => (r.id === rangeId ? { ...r, ...updated } : r)),
          },
        };
      })
    );
  };

  const handleDeleteMfgRange = (groupId: string, codeType: string, rangeId: string) => {
    setMfgGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const currentRanges = g.ranges[codeType] || [];
        return {
          ...g,
          ranges: {
            ...g.ranges,
            [codeType]: currentRanges.filter((r) => r.id !== rangeId),
          },
        };
      })
    );
  };

  // PRJ Ranges modifiers
  const handleAddPrjRange = (groupId: string, codeType: string, range: CodeRange) => {
    setPrjGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const currentRanges = g.ranges[codeType] || [];
        return {
          ...g,
          ranges: {
            ...g.ranges,
            [codeType]: [...currentRanges, range],
          },
        };
      })
    );
  };

  const handleUpdatePrjRange = (
    groupId: string,
    codeType: string,
    rangeId: string,
    updated: Partial<CodeRange>
  ) => {
    setPrjGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const currentRanges = g.ranges[codeType] || [];
        return {
          ...g,
          ranges: {
            ...g.ranges,
            [codeType]: currentRanges.map((r) => (r.id === rangeId ? { ...r, ...updated } : r)),
          },
        };
      })
    );
  };

  const handleDeletePrjRange = (groupId: string, codeType: string, rangeId: string) => {
    setPrjGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const currentRanges = g.ranges[codeType] || [];
        return {
          ...g,
          ranges: {
            ...g.ranges,
            [codeType]: currentRanges.filter((r) => r.id !== rangeId),
          },
        };
      })
    );
  };

  // Support Ranges modifiers
  const handleAddSupportRange = (id: string, range: CodeRange) => {
    setSupConfigs((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ranges: [...(c.ranges || []), range] } : c))
    );
  };

  const handleUpdateSupportRange = (id: string, rangeId: string, updated: Partial<CodeRange>) => {
    setSupConfigs((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, ranges: (c.ranges || []).map((r) => (r.id === rangeId ? { ...r, ...updated } : r)) }
          : c
      )
    );
  };

  const handleDeleteSupportRange = (id: string, rangeId: string) => {
    setSupConfigs((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, ranges: (c.ranges || []).filter((r) => r.id !== rangeId) } : c
      )
    );
  };

  // Trading Ranges modifiers
  const handleAddTradingRange = (groupId: string, type: string, range: CodeRange) => {
    setTrdGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const currentRanges = g.ranges[type] || [];
        return {
          ...g,
          ranges: {
            ...g.ranges,
            [type]: [...currentRanges, range],
          },
        };
      })
    );
  };

  const handleUpdateTradingRange = (
    groupId: string,
    type: string,
    rangeId: string,
    updated: Partial<CodeRange>
  ) => {
    setTrdGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const currentRanges = g.ranges[type] || [];
        return {
          ...g,
          ranges: {
            ...g.ranges,
            [type]: currentRanges.map((r) => (r.id === rangeId ? { ...r, ...updated } : r)),
          },
        };
      })
    );
  };

  const handleDeleteTradingRange = (groupId: string, type: string, rangeId: string) => {
    setTrdGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const currentRanges = g.ranges[type] || [];
        return {
          ...g,
          ranges: {
            ...g.ranges,
            [type]: currentRanges.filter((r) => r.id !== rangeId),
          },
        };
      })
    );
  };

  // Fixed Assets modifiers
  const handleAddFaRange = (id: string, range: CodeRange) => {
    setFaConfigs((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ranges: [...(c.ranges || []), range] } : c))
    );
  };

  const handleUpdateFaRange = (id: string, rangeId: string, updated: Partial<CodeRange>) => {
    setFaConfigs((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, ranges: (c.ranges || []).map((r) => (r.id === rangeId ? { ...r, ...updated } : r)) }
          : c
      )
    );
  };

  const handleDeleteFaRange = (id: string, rangeId: string) => {
    setFaConfigs((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, ranges: (c.ranges || []).filter((r) => r.id !== rangeId) } : c
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/50 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] flex flex-col font-sans">
      {/* HEADER NAVBAR */}
      <Header 
        userEmail="113930deepak@gmail.com" 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        totalItems={items.length} 
      />

      {/* CORE WORKSPACE CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* VIEW ROUTER */}
        {activeTab === 'wizard' && (
          <CodeWizard
            activeItems={items}
            onAddCodeItem={handleAddCodeItem}
            mfgGroups={mfgGroups}
            prjGroups={prjGroups}
            supConfigs={supConfigs}
            trdGroups={trdGroups}
            faConfigs={faConfigs}
            onSwitchToMatrix={() => setActiveTab('matrix')}
          />
        )}

        {activeTab === 'master' && (
          <ItemMaster
            items={items}
            onUpdateItem={handleUpdateCodeItem}
            onDeleteItem={handleDeleteCodeItem}
            onSeedMockData={handleSeedMockData}
            onClearAllItems={handleClearAllItems}
          />
        )}

        {activeTab === 'matrix' && (
          <SlabManager
            activeItems={items}
            mfgGroups={mfgGroups}
            prjGroups={prjGroups}
            supConfigs={supConfigs}
            trdGroups={trdGroups}
            faConfigs={faConfigs}
            onAddMfgRange={handleAddMfgRange}
            onUpdateMfgRange={handleUpdateMfgRange}
            onDeleteMfgRange={handleDeleteMfgRange}
            onAddPrjRange={handleAddPrjRange}
            onUpdatePrjRange={handleUpdatePrjRange}
            onDeletePrjRange={handleDeletePrjRange}
            onAddSupportRange={handleAddSupportRange}
            onUpdateSupportRange={handleUpdateSupportRange}
            onDeleteSupportRange={handleDeleteSupportRange}
            onAddTradingRange={handleAddTradingRange}
            onUpdateTradingRange={handleUpdateTradingRange}
            onDeleteTradingRange={handleDeleteTradingRange}
            onAddFaRange={handleAddFaRange}
            onUpdateFaRange={handleUpdateFaRange}
            onDeleteFaRange={handleDeleteFaRange}
          />
        )}

        {activeTab === 'analytics' && (
          <Analytics
            items={items}
            mfgGroups={mfgGroups}
            prjGroups={prjGroups}
            supConfigs={supConfigs}
            trdGroups={trdGroups}
            faConfigs={faConfigs}
          />
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-slate-600">MANATEC CODE CREATION SYSTEM</span>
            <span>&bull;</span>
            <span>Revision 00</span>
            <span>&bull;</span>
            <span>Date: 14.05.2026</span>
          </div>
          <div>
            &copy; 2026 Manatec Space. Designed for high precision enterprise resource management.
          </div>
        </div>
      </footer>
    </div>
  );
}
