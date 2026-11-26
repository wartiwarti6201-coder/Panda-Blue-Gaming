import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  buildMlbbSettings,
  CHIPSET_OPTIONS,
  RAM_OPTIONS,
  RESOURCE_PACKS,
  TARGET_MODES,
} from '../data/profiles';
import { ChipsetTier, RamTier, TargetMode } from '../types/optimizer';

interface MlbbSettingsBuilderProps {
  selectedRam: RamTier;
  onChangeRam: (ram: RamTier) => void;
  selectedChipset: ChipsetTier;
  onChangeChipset: (chipset: ChipsetTier) => void;
  targetMode: TargetMode;
  onChangeTargetMode: (mode: TargetMode) => void;
}

export function MlbbSettingsBuilder({
  selectedRam,
  onChangeRam,
  selectedChipset,
  onChangeChipset,
  targetMode,
  onChangeTargetMode,
}: MlbbSettingsBuilderProps) {
  const [removedPacks, setRemovedPacks] = useState<string[]>([
    'skin_hd',
    'magic_chess',
    'arcade',
    'replay_highlight',
  ]);
  const [copied, setCopied] = useState(false);

  const settingsRows = useMemo(
    () => buildMlbbSettings(selectedRam, selectedChipset, targetMode),
    [selectedRam, selectedChipset, targetMode]
  );

  const totalResourceGb = useMemo(
    () => RESOURCE_PACKS.reduce((acc, item) => acc + item.sizeGb, 0),
    []
  );

  const savedGb = useMemo(
    () =>
      RESOURCE_PACKS.filter((p) => removedPacks.includes(p.id)).reduce(
        (acc, item) => acc + item.sizeGb,
        0
      ),
    [removedPacks]
  );

  const finalSizeGb = Math.max(2.1, totalResourceGb - savedGb);

  const togglePack = (id: string) => {
    if (id === 'core_data') return;
    setRemovedPacks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopy = async () => {
    const ramLabel = RAM_OPTIONS.find((r) => r.id === selectedRam)?.label ?? selectedRam;
    const chipLabel = CHIPSET_OPTIONS.find((c) => c.id === selectedChipset)?.label ?? selectedChipset;
    const lines = [
      `[Panda Bule Gaming] Setelan Anti-Lag MLBB (${ramLabel} · ${chipLabel})`,
      ...settingsRows.map((row) => `- ${row.setting}: ${row.value}`),
      `Hemat Resource: ${savedGb.toFixed(1)} GB (Sisa ukuran game ~${finalSizeGb.toFixed(1)} GB)`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="setting" className="border-t border-slate-800/80 py-10">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl">
            Konfigurasi Setelan Mobile Legends Sesuai Spek HP
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Pilih kapasitas RAM dan kelas prosesor HP Anda untuk mendapatkan setelan in-game paling stabil saat war.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-lg border border-slate-700 bg-[#131A26] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 whitespace-nowrap shrink-0 cursor-pointer sm:self-auto"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-300">Ringkasan Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Salin Ringkasan Setting</span>
            </>
          )}
        </button>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-800 bg-[#131A26] p-5 lg:grid-cols-3">
        <div>
          <div className="mb-2 text-xs font-medium text-slate-300">1. Kapasitas RAM HP</div>
          <div className="grid grid-cols-2 gap-2">
            {RAM_OPTIONS.map((opt) => {
              const active = selectedRam === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeRam(opt.id)}
                  className={`min-h-[44px] rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-500 bg-sky-500/15 text-slate-100'
                      : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="font-mono text-xs font-semibold">{opt.label}</div>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {RAM_OPTIONS.find((r) => r.id === selectedRam)?.detail}
          </p>
        </div>

        <div>
          <div className="mb-2 text-xs font-medium text-slate-300">2. Kelas Prosesor / Chipset</div>
          <div className="space-y-1.5">
            {CHIPSET_OPTIONS.map((opt) => {
              const active = selectedChipset === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeChipset(opt.id)}
                  className={`flex min-h-[44px] w-full flex-col justify-center rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-500 bg-sky-500/15 text-slate-100'
                      : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className="truncate text-[11px] text-slate-400">{opt.examples}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="mb-2 text-xs font-medium text-slate-300">3. Prioritas Bermain</div>
          <div className="space-y-1.5">
            {TARGET_MODES.map((opt) => {
              const active = targetMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeTargetMode(opt.id)}
                  className={`flex min-h-[44px] w-full flex-col justify-center rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-500 bg-sky-500/15 text-slate-100'
                      : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className="text-[11px] text-slate-400">{opt.subtitle}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#131A26] lg:col-span-7">
          <div className="border-b border-slate-800 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-100">
              Rekomendasi Setelan Pengaturan Dasar Mobile Legends
            </h3>
          </div>

          <div className="divide-y divide-slate-800">
            {settingsRows.map((row) => {
              const impactColor =
                row.impact === 'Kritis'
                  ? 'text-rose-400'
                  : row.impact === 'Tinggi'
                    ? 'text-amber-400'
                    : 'text-sky-400';
              return (
                <div key={row.setting} className="px-5 py-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-slate-200">{row.setting}</span>
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`font-medium ${impactColor}`}>Dampak {row.impact}</span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="font-mono font-semibold text-slate-100">{row.value}</span>
                    </div>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{row.reason}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#131A26] p-5 lg:col-span-5">
          <div>
            <div className="border-b border-slate-800 pb-3.5">
              <h3 className="text-sm font-semibold text-slate-100">
                Kalkulator Pemangkasan Resource MLBB
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Centang resource yang ingin dihapus melalui menu{' '}
                <span className="text-slate-200">Pengaturan &gt; Manajemen Resource</span> di dalam game.
              </p>
            </div>

            <div className="mt-3 divide-y divide-slate-800">
              {RESOURCE_PACKS.map((pack) => {
                const isCore = pack.id === 'core_data';
                const checked = removedPacks.includes(pack.id);
                return (
                  <label
                    key={pack.id}
                    className={`flex min-h-[52px] items-start gap-3 py-3 ${
                      isCore ? 'opacity-65 cursor-not-allowed' : 'cursor-pointer'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={isCore}
                      onChange={() => togglePack(pack.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-600 bg-[#0B0F17] accent-sky-500"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-slate-200">{pack.name}</span>
                        <span className="font-mono text-xs font-semibold text-slate-300 tabular-nums shrink-0">
                          {pack.sizeGb.toFixed(1)} GB
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                        {pack.recommendedAction} · {pack.note}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-800 pt-4">
            <div>
              <div className="text-xs text-slate-400">Ruang Dihemat</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-emerald-400 tabular-nums">
                -{savedGb.toFixed(1)} GB
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Estimasi Ukuran MLBB</div>
              <div className="mt-0.5 font-mono text-xl font-bold text-slate-100 tabular-nums">
                ~{finalSizeGb.toFixed(1)} GB
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
