import { useState } from 'react';
import { ArrowRight, Gamepad2, RefreshCw } from 'lucide-react';
import emblemImg from '../assets/images/panda_bule_gaming_emblem_1795686904317.jpg';
import { DeviceSnapshot, RamTier } from '../types/optimizer';
import { PWAInstallButton } from './PWAInstallButton';

interface DeviceOverviewProps {
  snapshot: DeviceSnapshot | null;
  loading: boolean;
  onRefresh: () => void;
  selectedRam: RamTier;
  lastFpsAvg: number | null;
  lastPingAvg: number | null;
  completedTasks: number;
  totalTasks: number;
  onGoToBenchmark: () => void;
  onGoToSettings: () => void;
}

const RAM_LABEL_MAP: Record<RamTier, string> = {
  '2gb': '2 GB (Ketat)',
  '3gb': '3 GB (Entry)',
  '4gb': '4 GB (Standar)',
  '6gb': '6 GB+ (Lega)',
};

export function DeviceOverview({
  snapshot,
  loading,
  onRefresh,
  selectedRam,
  lastFpsAvg,
  lastPingAvg,
  completedTasks,
  totalTasks,
  onGoToBenchmark,
  onGoToSettings,
}: DeviceOverviewProps) {
  const [imgError, setImgError] = useState(false);
  const checklistPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  let readinessLabel = 'Perlu Optimasi Awal';
  let readinessTone = 'text-amber-400';
  if (checklistPct >= 75 && (lastFpsAvg === null || lastFpsAvg >= 45)) {
    readinessLabel = 'Siap Gabung Mabar';
    readinessTone = 'text-emerald-400';
  } else if (lastFpsAvg !== null && lastFpsAvg < 30) {
    readinessLabel = 'Perlu Turunkan Grafik';
    readinessTone = 'text-rose-400';
  }

  return (
    <section id="ringkasan" className="pt-8 pb-10 sm:pt-12 sm:pb-12">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-400">
            <span className="text-sky-400">Panda Bule Gaming</span>
            <span aria-hidden="true">·</span>
            <span>Edisi Pemakaian Pribadi</span>
            <span aria-hidden="true">·</span>
            <span>{snapshot ? snapshot.userAgentSummary : 'Mendeteksi perangkat'}</span>
          </div>

          <h1
            className="text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            Ringankan Mobile Legends di HP Spek Rendah agar Tidak Lag Saat Mabar
          </h1>

          <p className="max-w-2xl text-[15px] leading-relaxed text-slate-300 sm:text-base">
            Diracik oleh <strong className="text-slate-100">Panda Bule Gaming</strong> untuk penggunaan pribadi tanpa
            aplikasi booster palsu. Ukur kestabilan FPS &amp; ping perangkat secara nyata, terapkan setelan MLBB paling
            ringan, dan ikuti langkah optimasi sistem yang terbukti efektif agar tidak lagi ditolak saat mabar.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToBenchmark}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <span>Uji FPS &amp; Ping Sekarang</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onGoToSettings}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-700 bg-[#131A26] px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800/80 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Atur Setting Anti-Lag
            </button>
            <PWAInstallButton />
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-[#131A26] p-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-700 bg-[#0B0F17] flex items-center justify-center">
                {!imgError ? (
                  <img
                    src={emblemImg}
                    alt="Logo Panda Bule Gaming"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Gamepad2 className="h-5 w-5 text-sky-400" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-slate-100">Panda Bule Gaming</div>
                <div className="text-[11px] text-slate-400">Status Kesiapan Mabar</div>
              </div>
            </div>
            <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${readinessTone}`}>
              {readinessLabel}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-slate-300">Checklist Optimasi HP</span>
              <span className="font-mono text-sm font-semibold text-slate-100 tabular-nums">
                {completedTasks}/{totalTasks} ({checklistPct}%)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-sky-500 transition-[width] duration-300"
                style={{ width: `${checklistPct}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="border-t border-slate-800 pt-2.5">
                <div className="text-slate-400">Hasil Tes FPS</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                  {lastFpsAvg !== null ? `${lastFpsAvg.toFixed(1)} FPS` : 'Belum diuji'}
                </div>
              </div>
              <div className="border-t border-slate-800 pt-2.5">
                <div className="text-slate-400">Rata-rata Ping</div>
                <div className="mt-0.5 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                  {lastPingAvg !== null ? `${Math.round(lastPingAvg)} ms` : 'Belum diuji'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-slate-800 bg-[#131A26]">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 px-5 py-3">
          <h2 className="text-sm font-semibold text-slate-200">
            Deteksi Perangkat Saat Ini
          </h2>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-slate-100 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Deteksi Ulang</span>
          </button>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-800 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          <div className="p-5">
            <div className="text-xs text-slate-400">RAM Perangkat</div>
            <div className="mt-1 font-mono text-lg font-semibold text-slate-100 tabular-nums">
              {snapshot?.deviceMemoryGb !== null && snapshot?.deviceMemoryGb !== undefined
                ? `~${snapshot.deviceMemoryGb} GB (Browser API)`
                : RAM_LABEL_MAP[selectedRam]}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              {snapshot?.deviceMemoryGb !== null && snapshot?.deviceMemoryGb !== undefined
                ? `Profil aktif: ${RAM_LABEL_MAP[selectedRam]}`
                : 'Browser menyembunyikan RAM, gunakan profil manual'}
            </div>
          </div>

          <div className="p-5 sm:border-l sm:border-slate-800 lg:border-l-0">
            <div className="text-xs text-slate-400">CPU &amp; Resolusi Layar</div>
            <div className="mt-1 font-mono text-lg font-semibold text-slate-100 tabular-nums">
              {snapshot?.cpuCores ? `${snapshot.cpuCores} Thread` : 'Tidak terbaca'}
              <span className="mx-1.5 text-slate-600">/</span>
              {snapshot ? `${snapshot.screenWidth}×${snapshot.screenHeight}` : '—'}
            </div>
            <div className="mt-1 text-xs text-slate-400 tabular-nums">
              {snapshot ? `Skala piksel ${snapshot.devicePixelRatio}x` : 'Memuat info layar'}
            </div>
          </div>

          <div className="p-5 border-t border-slate-800 lg:border-t-0">
            <div className="text-xs text-slate-400">Renderer GPU (WebGL)</div>
            <div
              className="mt-1 truncate font-mono text-sm font-semibold text-slate-100"
              title={snapshot?.gpuRenderer ?? 'Tidak terdeteksi'}
            >
              {snapshot?.gpuRenderer ?? 'Tidak terdeteksi'}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Menentukan kekuatan render efek skill &amp; bayangan
            </div>
          </div>

          <div className="p-5 border-t border-slate-800 sm:border-l lg:border-t-0 lg:border-l-0">
            <div className="text-xs text-slate-400">Jaringan &amp; Baterai</div>
            <div className="mt-1 font-mono text-lg font-semibold text-slate-100 tabular-nums">
              {snapshot?.connectionType ?? 'Standar'}
              {snapshot?.batteryLevel !== null && snapshot?.batteryLevel !== undefined
                ? ` · ${snapshot.batteryLevel}%`
                : ''}
            </div>
            <div className="mt-1 text-xs text-slate-400 tabular-nums">
              {snapshot?.batteryCharging
                ? 'Sedang diisi daya — waspada panas berlebih'
                : snapshot?.rttMs
                  ? `Estimasi RTT browser: ${snapshot.rttMs} ms`
                  : 'Gunakan tes ping di bawah untuk akurasi'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
