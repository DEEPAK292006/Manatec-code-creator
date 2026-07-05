export type MainCategory = 'MFG' | 'PRJ' | 'SUP' | 'TRD' | 'FA';

export interface MainCategoryConfig {
  id: MainCategory;
  name: string;
  description: string;
}

export interface CodeRange {
  id: string;
  start: number;
  end: number;
  current: number; // For simulation/auto-generation: highest active number
  isSaturated: boolean;
}

// Map of code type to array of CodeRange
export interface CodeTypeRanges {
  [codeType: string]: CodeRange[];
}

export interface ProductGroup {
  id: string; // WA, WB, FA, etc.
  name: string;
  ranges: CodeTypeRanges; // For each code type (e.g. M, Y, P, etc.)
}

export interface SupportConfig {
  id: string; // H, HT, S, etc.
  name: string;
  ranges: CodeRange[];
}

export interface TradingGroup {
  id: string;
  name: string;
  ranges: {
    [tradingType: string]: CodeRange[]; // T, TS, TO, TG
  };
}

export interface FixedAssetConfig {
  id: string;
  name: string;
  ranges: CodeRange[];
}

export interface GeneratedCodeItem {
  id: string; // Unique DB id
  code: string; // Full generated code, e.g. WA-M-0301 or R-WA-M-0301
  mainCategory: MainCategory;
  groupName: string; // "Wheel aligner"
  groupId: string; // "WA"
  codeType: string; // "Raw material (M)" or code type key
  serialNumber: number; // 301
  itemName: string;
  description: string;
  createdDate: string; // Date string
  status: 'Active' | 'Inactive';
  modifier: 'Standard' | 'Spare' | 'Optional';
}
