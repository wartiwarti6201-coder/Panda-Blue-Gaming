export type RamTier = '2gb' | '3gb' | '4gb' | '6gb';
export type ChipsetTier = 'entry' | 'mid' | 'high';
export type TargetMode = 'max_fps' | 'balanced' | 'clarity';
export type PhoneBrand = 'xiaomi' | 'samsung' | 'oppo_realme' | 'vivo' | 'infinix';

export interface DeviceSnapshot {
  deviceMemoryGb: number | null;
  cpuCores: number | null;
  gpuRenderer: string | null;
  screenWidth: number;
  screenHeight: number;
  devicePixelRatio: number;
  connectionType: string | null;
  downlinkMbps: number | null;
  rttMs: number | null;
  batteryLevel: number | null;
  batteryCharging: boolean | null;
  storageUsedMb: number | null;
  storageQuotaMb: number | null;
  userAgentSummary: string;
}

export interface MlbbSettingRow {
  setting: string;
  value: string;
  impact: 'Tinggi' | 'Sedang' | 'Kritis';
  reason: string;
}

export interface ResourcePackOption {
  id: string;
  name: string;
  sizeGb: number;
  recommendedAction: 'Hapus' | 'Wajib Simpan' | 'Opsional';
  note: string;
}

export interface BrandPathInfo {
  id: PhoneBrand;
  label: string;
  uiName: string;
  devOptionPath: string;
  bgLimitPath: string;
  gameModeNote: string;
  ramExpansionNote: string;
}

export interface OptimizationTask {
  id: string;
  category: 'Opsi Pengembang' | 'Manajemen RAM' | 'Penyimpanan' | 'Suhu & Jaringan';
  title: string;
  impactLabel: string;
  description: string;
  getPath?: (brand: BrandPathInfo) => string;
  staticStep?: string;
}
