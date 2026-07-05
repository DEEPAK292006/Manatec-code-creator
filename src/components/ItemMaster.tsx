import React, { useState } from 'react';
import { 
  Search, ShieldAlert, CheckCircle, HelpCircle, 
  Trash2, Copy, FileSpreadsheet, FileJson, 
  ToggleLeft, ToggleRight, Settings, SlidersHorizontal, RefreshCw, Edit3, Check, X
} from 'lucide-react';
import { GeneratedCodeItem, MainCategory } from '../types';

interface ItemMasterProps {
  items: GeneratedCodeItem[];
  onUpdateItem: (id: string, updated: Partial<GeneratedCodeItem>) => void;
  onDeleteItem: (id: string) => void;
  onSeedMockData: () => void;
  onClearAllItems: () => void;
}

export default function ItemMaster({
  items,
  onUpdateItem,
  onDeleteItem,
  onSeedMockData,
  onClearAllItems,
}: ItemMasterProps) {
  // Search & Filter state
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<MainCategory | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>('ALL');
  const [modifierFilter, setModifierFilter] = useState<'ALL' | 'Standard' | 'Spare' | 'Optional'>('ALL');

  // Copy success feedback state
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  // Search filter implementation
  const filteredItems = items.filter(item => {
    const matchesSearch = 
      item.code.toLowerCase().includes(search.toLowerCase()) ||
      item.itemName.toLowerCase().includes(search.toLowerCase()) ||
      item.groupName.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = categoryFilter === 'ALL' || item.mainCategory === categoryFilter;
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const matchesModifier = modifierFilter === 'ALL' || item.modifier === modifierFilter;

    return matchesSearch && matchesCategory && matchesStatus && matchesModifier;
  });

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const startEdit = (item: GeneratedCodeItem) => {
    setEditingId(item.id);
    setEditName(item.itemName);
    setEditDesc(item.description);
  };

  const saveEdit = (id: string) => {
    onUpdateItem(id, { itemName: editName, description: editDesc });
    setEditingId(null);
  };

  // Note 2: Convert to Spare ('R-' prefix)
  const handleConvertToSpare = (item: GeneratedCodeItem) => {
    if (item.modifier === 'Spare') return;
    
    let newCode = item.code;
    if (item.modifier === 'Optional') {
      // replace O- with R-
      newCode = item.code.replace(/^O-/, 'R-');
    } else {
      newCode = `R-${item.code}`;
    }

    onUpdateItem(item.id, {
      code: newCode,
      modifier: 'Spare'
    });
  };

  // Note 3: Convert to Optional ('O-' prefix)
  const handleConvertToOptional = (item: GeneratedCodeItem) => {
    if (item.modifier === 'Optional') return;

    let newCode = item.code;
    if (item.modifier === 'Spare') {
      // replace R- with O-
      newCode = item.code.replace(/^R-/, 'O-');
    } else {
      newCode = `O-${item.code}`;
    }

    onUpdateItem(item.id, {
      code: newCode,
      modifier: 'Optional'
    });
  };

  const handleConvertToStandard = (item: GeneratedCodeItem) => {
    if (item.modifier === 'Standard') return;

    let newCode = item.code.replace(/^[RO]-/, '');
    onUpdateItem(item.id, {
      code: newCode,
      modifier: 'Standard'
    });
  };

  // Export to CSV
  const exportToCSV = () => {
    if (filteredItems.length === 0) return;
    const headers = ['Code', 'Category', 'Group', 'Type', 'Serial Number', 'Name', 'Description', 'Modifier', 'Created Date', 'Status'];
    const rows = filteredItems.map(item => [
      item.code,
      item.mainCategory,
      item.groupName,
      item.codeType,
      item.serialNumber,
      item.itemName,
      item.description,
      item.modifier,
      item.createdDate,
      item.status
    ]);

    const csvContent = [
      headers.join(','), 
      ...rows.map(e => e.map(val => {
        const str = val !== undefined && val !== null ? val.toString() : '';
        return `"${str.replace(/"/g, '""')}"`;
      }).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `manatec_item_master_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Export to JSON
  const exportToJSON = () => {
    if (filteredItems.length === 0) return;
    const jsonString = JSON.stringify(filteredItems, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `manatec_item_master_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 py-4">
      
      {/* Top Controls / Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 mb-6 border-b border-slate-100 gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Settings className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Item Master Registry (CFG0200)</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Displaying <span className="font-bold text-slate-800">{filteredItems.length}</span> of <span className="font-bold text-slate-800">{items.length}</span> registered ERP parts.
          </p>
        </div>

        {/* Action Controls (Seed / Clear / Export) */}
        <div className="flex flex-wrap gap-2.5">
          {items.length === 0 && (
            <button
              onClick={onSeedMockData}
              className="px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-lg border border-blue-200 transition-all flex items-center space-x-1.5 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 animate-spin-reverse" />
              <span>Seed Mock Master Logs</span>
            </button>
          )}
          {items.length > 0 && (
            <>
              <button
                onClick={exportToCSV}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                <span>Export CSV</span>
              </button>
              <button
                onClick={exportToJSON}
                className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-200 transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <FileJson className="h-3.5 w-3.5 text-orange-600" />
                <span>Export JSON</span>
              </button>
              <button
                onClick={() => {
                  if (confirm('Are you absolutely sure you want to clear the entire Item Master database? This is irreversible.')) {
                    onClearAllItems();
                  }
                }}
                className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-lg border border-rose-200 transition-all flex items-center space-x-1.5 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Format Registry</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* FILTER BAR PANEL */}
      <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200/60 mb-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Search & Advanced Filters</span>
          </span>
          <span className="text-[10px] font-bold text-slate-400 font-mono">CFG0200 SCREEN CONFIG</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* SEARCH INPUT */}
          <div className="relative md:col-span-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              type="text"
              placeholder="Search by code, item, group..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-hidden text-slate-900"
            />
          </div>

          {/* CATEGORY FILTER */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as any)}
              className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-hidden text-slate-700"
            >
              <option value="ALL">All Categories</option>
              <option value="MFG">MFG Products</option>
              <option value="PRJ">MFG Projects</option>
              <option value="SUP">Product Support</option>
              <option value="TRD">Trading Products</option>
              <option value="FA">Fixed Assets</option>
            </select>
          </div>

          {/* STATUS FILTER */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-hidden text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active Slabs (Note 4)</option>
              <option value="Inactive">Inactive / Retired</option>
            </select>
          </div>

          {/* MODIFIER FILTER */}
          <div>
            <select
              value={modifierFilter}
              onChange={(e) => setModifierFilter(e.target.value as any)}
              className="w-full bg-white border border-slate-300 rounded-lg py-2 px-3 text-xs font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-hidden text-slate-700"
            >
              <option value="ALL">All Modifier Suffixes</option>
              <option value="Standard">Standard (No Prefix)</option>
              <option value="Spare">Spares Only (R- Prefix)</option>
              <option value="Optional">Optional Accessories (O- Prefix)</option>
            </select>
          </div>
        </div>
      </div>

      {/* REGISTRY DATA TABLE */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl">
          <HelpCircle className="h-10 w-10 text-slate-300 mx-auto mb-2.5" />
          <p className="text-sm font-semibold text-slate-700">No registered codes match your criteria.</p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Try adjusting your search keywords, category filters, or click "Seed Mock Master Logs" to pre-populate testing models.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              <tr>
                <th className="px-6 py-3.5">ERP Code</th>
                <th className="px-6 py-3.5">Category & Group</th>
                <th className="px-6 py-3.5">Code Type</th>
                <th className="px-6 py-3.5">Item Name & Specs</th>
                <th className="px-6 py-3.5">Modifier Status</th>
                <th className="px-6 py-3.5">Status (Note 4)</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100 text-xs text-slate-600">
              {filteredItems.map((item) => {
                const isEditing = editingId === item.id;
                
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-all">
                    
                    {/* ERP CODE WITH COLORED TAGS */}
                    <td className="px-6 py-4 font-mono font-bold whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2.5 py-1 rounded-md border text-sm ${
                          item.modifier === 'Spare' 
                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                            : item.modifier === 'Optional'
                            ? 'bg-blue-50 border-blue-200 text-blue-800'
                            : 'bg-blue-600 border-blue-700 text-white shadow-xs font-semibold'
                        }`}>
                          {item.code}
                        </span>
                        <button
                          onClick={() => handleCopy(item.code, item.id)}
                          className="p-1 text-slate-400 hover:text-slate-600"
                          title="Copy Code"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        {copiedId === item.id && (
                          <span className="text-[10px] text-emerald-600 font-semibold animate-pulse">Copied!</span>
                        )}
                      </div>
                    </td>

                    {/* CATEGORY & GROUP */}
                    <td className="px-6 py-4">
                      <div>
                        <span className="font-semibold text-slate-900">{item.groupName}</span>
                        <div className="text-[10px] text-slate-400 uppercase font-bold font-mono mt-0.5">
                          {item.mainCategory} &bull; Group ID: {item.groupId}
                        </div>
                      </div>
                    </td>

                    {/* CODE TYPE LABEL */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 bg-slate-100 border border-slate-200 rounded text-[10px] font-bold text-slate-700">
                        {item.codeType}
                      </span>
                    </td>

                    {/* ITEM NAME & DESCRIPTION (EDITABLE) */}
                    <td className="px-6 py-4 max-w-xs">
                      {isEditing ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs font-semibold"
                          />
                          <input
                            type="text"
                            value={editDesc}
                            onChange={(e) => setEditDesc(e.target.value)}
                            className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs"
                          />
                        </div>
                      ) : (
                        <div>
                          <div className="font-semibold text-slate-800 line-clamp-1">{item.itemName}</div>
                          <div className="text-slate-400 text-[11px] line-clamp-1 mt-0.5">{item.description}</div>
                        </div>
                      )}
                    </td>

                    {/* MODIFIER STATUS (Note 2 & Note 3) */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      {(item.mainCategory === 'MFG' || item.mainCategory === 'PRJ') ? (
                        <div className="flex flex-col space-y-1">
                          <div className="flex space-x-1">
                            <button
                              onClick={() => handleConvertToStandard(item)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                item.modifier === 'Standard'
                                  ? 'bg-blue-600 text-white shadow-xs font-semibold'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
                              }`}
                            >
                              Standard
                            </button>
                            <button
                              onClick={() => handleConvertToSpare(item)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                item.modifier === 'Spare'
                                  ? 'bg-amber-100 border border-amber-300 text-amber-800'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
                              }`}
                              title="Note 2: Convert standard to Spare (Adds 'R-' prefix)"
                            >
                              Spare (R-)
                            </button>
                            <button
                              onClick={() => handleConvertToOptional(item)}
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                item.modifier === 'Optional'
                                  ? 'bg-blue-100 border border-blue-300 text-blue-800'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-500'
                              }`}
                              title="Note 3: Convert standard to Optional accessory (Adds 'O-' prefix)"
                            >
                              Opt (O-)
                            </button>
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[10px]">N/A for category</span>
                      )}
                    </td>

                    {/* ACTIVE STATUS (Note 4) */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => onUpdateItem(item.id, { status: item.status === 'Active' ? 'Inactive' : 'Active' })}
                        className="flex items-center space-x-1.5 text-xs font-semibold cursor-pointer"
                        title="Note 4: Inactive codes are excluded from range updates"
                      >
                        {item.status === 'Active' ? (
                          <>
                            <ToggleRight className="h-5 w-5 text-emerald-500" />
                            <span className="text-emerald-700 font-bold">Active</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="h-5 w-5 text-slate-400" />
                            <span className="text-slate-500">Inactive</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* EDIT & DELETE ACTIONS */}
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      {isEditing ? (
                        <div className="flex justify-end space-x-1.5">
                          <button
                            onClick={() => saveEdit(item.id)}
                            className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-md"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-md"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end space-x-1.5">
                          <button
                            onClick={() => startEdit(item)}
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md"
                            title="Edit specifications"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this code registry entry?')) {
                                onDeleteItem(item.id);
                              }
                            }}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-md"
                            title="Delete Registry Entry"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Note Warning Reference footer */}
      <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-start space-x-2 text-xs text-slate-500">
        <ShieldAlert className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-slate-700">Audit Rule compliance active:</p>
          <ul className="list-disc pl-4 mt-1 space-y-0.5 text-slate-600">
            <li><strong>Note 2:</strong> Converting standard codes to spares prefixes the code value with 'R-' instantly.</li>
            <li><strong>Note 3:</strong> Converting standard codes to optional accessories prefixes the code value with 'O-' instantly.</li>
            <li><strong>Note 4:</strong> Code saturation algorithms exclude retired (Inactive) codes immediately, protecting indexes while allowing retired codes to reside in safety history tables.</li>
          </ul>
        </div>
      </div>

    </div>
  );
}
