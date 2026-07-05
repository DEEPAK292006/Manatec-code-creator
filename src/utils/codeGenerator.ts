import { MainCategory, ProductGroup, SupportConfig, TradingGroup, FixedAssetConfig, CodeRange, GeneratedCodeItem } from '../types';
import { CODE_TYPE_LABELS } from '../data/codeMatrix';

// Helper to format serial number with leading zeros (typically 4 digits, e.g., 0301 or 0001)
export function formatSerialNumber(num: number, minLength = 4): string {
  const str = num.toString();
  if (str.length >= minLength) return str;
  return '0'.repeat(minLength - str.length) + str;
}

// Check if a serial number falls within a range
export function isSerialInRange(serial: number, range: CodeRange): boolean {
  return serial >= range.start && serial <= range.end;
}

// Calculate the next serial number for a given range based on active items
export function getNextSerialForRange(
  range: CodeRange,
  activeItems: GeneratedCodeItem[],
  categoryId: MainCategory,
  groupId: string,
  codeType: string
): { next: number; isFull: boolean } {
  // Filter active items that belong to this exact category, group, code type, and fall within this range
  const relevantItems = activeItems.filter(item => {
    if (item.status !== 'Active') return false;
    if (item.mainCategory !== categoryId) return false;
    if (item.groupId !== groupId) return false;
    if (item.codeType !== codeType) return false;
    return isSerialInRange(item.serialNumber, range);
  });

  if (relevantItems.length === 0) {
    return { next: range.start, isFull: false };
  }

  // Find the highest active serial
  const highestActive = Math.max(...relevantItems.map(item => item.serialNumber));
  const next = highestActive + 1;

  if (next > range.end) {
    return { next, isFull: true };
  }

  return { next, isFull: false };
}

// Master function to find next active range and serial number
export function findNextActiveRangeAndSerial(
  ranges: CodeRange[],
  activeItems: GeneratedCodeItem[],
  categoryId: MainCategory,
  groupId: string,
  codeType: string
): { range: CodeRange | null; serial: number | null; isSaturated: boolean } {
  if (!ranges || ranges.length === 0) {
    return { range: null, serial: null, isSaturated: false };
  }

  // Try each range in sequence
  for (const range of ranges) {
    const { next, isFull } = getNextSerialForRange(range, activeItems, categoryId, groupId, codeType);
    if (!isFull) {
      return { range, serial: next, isSaturated: false };
    }
  }

  // All ranges are saturated!
  return { range: null, serial: null, isSaturated: true };
}

// Build the preview string and full ERP code object
export function buildFullCode(params: {
  mainCategory: MainCategory;
  groupId: string; // "WA", "RC", "H", etc.
  codeType: string; // "M", "Y", "Z", etc.
  serial: number;
  modifier: 'Standard' | 'Spare' | 'Optional';
}): { displayCode: string; cleanCode: string } {
  const { mainCategory, groupId, codeType, serial, modifier } = params;
  const serialStr = formatSerialNumber(serial);

  let coreCode = '';
  if (mainCategory === 'MFG') {
    coreCode = `${groupId}-${codeType}-${serialStr}`;
  } else if (mainCategory === 'PRJ') {
    coreCode = `${groupId}-${codeType}-${serialStr}`;
  } else if (mainCategory === 'SUP') {
    coreCode = `${groupId}-${serialStr}`;
  } else if (mainCategory === 'TRD') {
    coreCode = `TRD-${groupId.replace('TRD_', '')}-${codeType}-${serialStr}`;
  } else if (mainCategory === 'FA') {
    coreCode = `FA-${groupId}-${serialStr}`;
  }

  // Handle prefix modifiers (Note 2 & Note 3)
  let prefix = '';
  if (modifier === 'Spare') {
    prefix = 'R-';
  } else if (modifier === 'Optional') {
    prefix = 'O-';
  }

  return {
    displayCode: `${prefix}${coreCode}`,
    cleanCode: `${prefix}${coreCode}`.replace(/-/g, ''), // e.g. RWA0301
  };
}
