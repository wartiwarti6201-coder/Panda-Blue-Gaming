/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, WifiOff } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { AndroidTweaksGuide } from './components/AndroidTweaksGuide';
import { DeviceOverview } from './components/DeviceOverview';
import { MlbbSettingsBuilder } from './components/MlbbSettingsBuilder';
import { PerformanceBench } from './components/PerformanceBench';
import { NavSection, TopBar } from './components/TopBar';
import { OPTIMIZATION_TASKS } from './data/profiles';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { ChipsetTier, DeviceSnapshot, PhoneBrand, RamTier, TargetMode } from './types/optimizer';
import { detectDeviceSnapshot, inferRamTier } from './utils/deviceDetector';

const STORAGE_KEYS = {
  ram: 'lancarml_ram_v1',
  chipset: 'lancarml_chipset_v1',
  mode: 'lancarml_mode_v1',
  brand: 'lancarml_brand_v1',
  tasks: 'lancarml_tasks_v1',
};

function readStorage<T extends string>(key: string, fallback: T): T {
  try {
    const val = localStorage.getItem(key);
    return (val as T) || fallback;
  } catch {
    return fallback;
  }
}

function readTasksStorage(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.tasks);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('ringkasan');
  const [snapshot, setSnapshot] = useState<DeviceSnapshot | null>(null);
  const [detecting, setDetecting] = useState(true);

  const [selectedRam, setSelectedRam] = useState<RamTier>(() =>
    readStorage<RamTier>(STORAGE_KEYS.ram, '3gb')
  );
  const [selectedChipset, setSelectedChipset] = useState<ChipsetTier>(() =>
    readStorage<ChipsetTier>(STORAGE_KEYS.chipset, 'entry')
  );
  const [targetMode, setTargetMode] = useState<TargetMode>(() =>
    readStorage<TargetMode>(STORAGE_KEYS.mode, 'max_fps')
  );
  const [selectedBrand, setSelectedBrand] = useState<PhoneBrand>(() =>
    readStorage<PhoneBrand>(STORAGE_KEYS.brand, 'xiaomi')
  );
  const [completedIds, setCompletedIds] = useState<string[]>(readTasksStorage);

  const [lastFpsAvg, setLastFpsAvg] = useState<number | null>(null);
  const [lastPingAvg, setLastPingAvg] = useState<number | null>(null);
  const [benchRunToken, setBenchRunToken] = useState(0);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    registerSW({ immediate: true });
  }, []);

  const runDetection = useCallback(async (applyInferredRam: boolean) => {
    setDetecting(true);
    const data = await detectDeviceSnapshot();
    setSnapshot(data);
    if (applyInferredRam && data.deviceMemoryGb !== null) {
      const savedRam = localStorage.getItem(STORAGE_KEYS.ram);
      if (!savedRam) {
        setSelectedRam(inferRamTier(data.deviceMemoryGb));
      }
    }
    setDetecting(false);
  }, []);

  useEffect(() => {
    runDetection(true);
  }, [runDetection]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ram, selectedRam);
    } catch {
      // ignore storage errors
    }
  }, [selectedRam]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.chipset, selectedChipset);
    } catch {
      // ignore storage errors
    }
  }, [selectedChipset]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.mode, targetMode);
    } catch {
      // ignore storage errors
    }
  }, [targetMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.brand, selectedBrand);
    } catch {
      // ignore storage errors
    }
  }, [selectedBrand]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(completedIds));
    } catch {
      // ignore storage errors
    }
  }, [completedIds]);

  const navigateTo = useCallback((section: NavSection) => {
    setActiveSection(section);
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleStartQuickTest = useCallback(() => {
    navigateTo('performa');
    setBenchRunToken((prev) => prev + 1);
  }, [navigateTo]);

  const handleToggleTask = useCallback((id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleResetTasks = useCallback(() => {
    setCompletedIds([]);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100">
      <TopBar
        activeSection={activeSection}
        onNavigate={navigateTo}
        onStartQuickTest={handleStartQuickTest}
      />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <div
          role="note"
          aria-label="Pengingat waktu istirahat"
          className="mt-6 flex items-start gap-3 rounded-xl border border-amber-400/60 bg-amber-500/15 px-4 py-3.5 text-amber-100 sm:items-center sm:px-5"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400 sm:mt-0" aria-hidden="true" />
          <p className="text-sm font-medium leading-snug">
            <strong className="font-bold text-amber-300">Pengingat Penting:</strong>{' '}
            <span className="font-bold text-white">Aplikasi tidak dibuat untuk bergadang.</span>{' '}
            <span className="text-amber-100/90">
              Utamakan tidur yang cukup agar fokus, refleks, dan kesehatan mata tetap terjaga saat bermain.
            </span>
          </p>
        </div>

        <DeviceOverview
          snapshot={snapshot}
          loading={detecting}
          onRefresh={() => runDetection(false)}
          selectedRam={selectedRam}
          lastFpsAvg={lastFpsAvg}
          lastPingAvg={lastPingAvg}
          completedTasks={completedIds.length}
          totalTasks={OPTIMIZATION_TASKS.length}
          onGoToBenchmark={handleStartQuickTest}
          onGoToSettings={() => navigateTo('setting')}
        />

        <PerformanceBench
          triggerRunToken={benchRunToken}
          onFpsResult={setLastFpsAvg}
          onPingResult={setLastPingAvg}
        />

        <MlbbSettingsBuilder
          selectedRam={selectedRam}
          onChangeRam={setSelectedRam}
          selectedChipset={selectedChipset}
          onChangeChipset={setSelectedChipset}
          targetMode={targetMode}
          onChangeTargetMode={setTargetMode}
        />

        <AndroidTweaksGuide
          selectedBrand={selectedBrand}
          onChangeBrand={setSelectedBrand}
          completedIds={completedIds}
          onToggleTask={handleToggleTask}
          onResetTasks={handleResetTasks}
        />
      </main>

      <footer className="border-t border-slate-800/80 pb-20 md:pb-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>&copy; 2026 Panda Bule Gaming · Edisi Pemakaian Pribadi</span>
          <span>Dirancang oleh Panda Bule Gaming · Semua pengujian berjalan lokal di perangkat Anda.</span>
        </div>
      </footer>

      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-16 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-500/50 bg-[#131A26] px-3.5 py-2 text-xs font-medium text-amber-200 md:bottom-4"
        >
          <WifiOff className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          <span>Mode Offline · Panduan &amp; setelan tetap bisa digunakan</span>
        </div>
      )}
    </div>
  );
}
