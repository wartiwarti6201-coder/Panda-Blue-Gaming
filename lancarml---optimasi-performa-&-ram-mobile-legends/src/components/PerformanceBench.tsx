import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Square, Wifi } from 'lucide-react';

type LoadPreset = 'laning' | 'war5v5' | 'heavy';

interface BenchmarkStats {
  currentFps: number;
  avgFps: number;
  low1PercentFps: number;
  avgFrameMs: number;
  droppedFrames: number;
  totalFrames: number;
  elapsedSec: number;
}

interface PingResult {
  samples: number[];
  min: number;
  avg: number;
  max: number;
  jitter: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: number;
  ringPhase: number;
}

interface PerformanceBenchProps {
  triggerRunToken: number;
  onFpsResult: (avgFps: number) => void;
  onPingResult: (avgPing: number) => void;
}

const PRESET_CONFIG: Record<
  LoadPreset,
  { label: string; count: number; rings: number; description: string }
> = {
  laning: {
    label: 'Laning 1v1',
    count: 55,
    rings: 4,
    description: 'Beban ringan saat farming di lane awal game',
  },
  war5v5: {
    label: 'War Lord 5v5',
    count: 190,
    rings: 14,
    description: 'Simulasi 10 hero melempar skill bersamaan di area Lord',
  },
  heavy: {
    label: 'Efek Ekstrem',
    count: 360,
    rings: 24,
    description: 'Uji batas GPU saat skin efek berat & banyak minion menumpuk',
  },
};

const TEST_DURATION_SEC = 10;

export function PerformanceBench({
  triggerRunToken,
  onFpsResult,
  onPingResult,
}: PerformanceBenchProps) {
  const [preset, setPreset] = useState<LoadPreset>('war5v5');
  const [isRunning, setIsRunning] = useState(false);
  const [stats, setStats] = useState<BenchmarkStats | null>(null);
  const [fpsHistory, setFpsHistory] = useState<number[]>([]);

  const [pingTesting, setPingTesting] = useState(false);
  const [pingResult, setPingResult] = useState<PingResult | null>(null);
  const [pingError, setPingError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const isRunningRef = useRef(false);
  const frameDeltasRef = useRef<number[]>([]);

  const stopBenchmark = useCallback(() => {
    isRunningRef.current = false;
    setIsRunning(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startBenchmark = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    stopBenchmark();

    const width = canvas.width;
    const height = canvas.height;
    const config = PRESET_CONFIG[preset];

    const particles: Particle[] = Array.from({ length: config.count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 3.8,
      vy: (Math.random() - 0.5) * 3.8,
      radius: 2 + (idx % 4),
      hue: idx % 3 === 0 ? 199 : idx % 3 === 1 ? 38 : 160,
      ringPhase: Math.random() * Math.PI * 2,
    }));

    frameDeltasRef.current = [];
    setFpsHistory([]);
    isRunningRef.current = true;
    setIsRunning(true);

    const startTime = performance.now();
    let lastTime = startTime;
    let lastUiUpdate = startTime;
    let droppedCount = 0;

    const tick = (now: number) => {
      if (!isRunningRef.current) return;

      const delta = now - lastTime;
      lastTime = now;

      if (delta > 0 && delta < 500) {
        frameDeltasRef.current.push(delta);
        if (delta > 33.4) {
          droppedCount += 1;
        }
      }

      ctx.fillStyle = 'rgba(11, 15, 23, 0.28)';
      ctx.fillRect(0, 0, width, height);

      // Subtle arena grid
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.28)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < width; gx += 64) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.ringPhase += 0.06;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.fillStyle = `hsla(${p.hue}, 82%, 60%, 0.85)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        if (i < config.rings) {
          const ringRadius = 14 + Math.abs(Math.sin(p.ringPhase)) * 34;
          ctx.strokeStyle = `hsla(${p.hue}, 85%, 62%, 0.35)`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      const elapsedSec = (now - startTime) / 1000;

      if (now - lastUiUpdate >= 220 || elapsedSec >= TEST_DURATION_SEC) {
        lastUiUpdate = now;
        const deltas = frameDeltasRef.current;
        if (deltas.length > 0) {
          const sum = deltas.reduce((acc, val) => acc + val, 0);
          const avgMs = sum / deltas.length;
          const avgFps = Math.min(144, 1000 / Math.max(avgMs, 1));
          const instantFps = delta > 0 ? Math.min(144, 1000 / delta) : avgFps;

          const sortedWorst = [...deltas].sort((a, b) => b - a);
          const lowSliceCount = Math.max(1, Math.floor(sortedWorst.length * 0.05));
          const worstAvgMs =
            sortedWorst.slice(0, lowSliceCount).reduce((a, b) => a + b, 0) / lowSliceCount;
          const low1PercentFps = Math.min(avgFps, 1000 / Math.max(worstAvgMs, 1));

          setStats({
            currentFps: instantFps,
            avgFps,
            low1PercentFps,
            avgFrameMs: avgMs,
            droppedFrames: droppedCount,
            totalFrames: deltas.length,
            elapsedSec: Math.min(TEST_DURATION_SEC, elapsedSec),
          });
          setFpsHistory((prev) => [...prev.slice(-35), Math.round(instantFps)]);

          if (elapsedSec >= TEST_DURATION_SEC) {
            onFpsResult(avgFps);
            stopBenchmark();
            return;
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    ctx.fillStyle = '#0B0F17';
    ctx.fillRect(0, 0, width, height);
    rafRef.current = requestAnimationFrame(tick);
  }, [onFpsResult, preset, stopBenchmark]);

  useEffect(() => {
    if (triggerRunToken > 0) {
      startBenchmark();
    }
  }, [triggerRunToken, startBenchmark]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const runPingTest = async () => {
    setPingTesting(true);
    setPingError(null);
    const samples: number[] = [];

    try {
      for (let i = 0; i < 8; i++) {
        const t0 = performance.now();
        await fetch(`${window.location.pathname}?ping_probe=${Date.now()}_${i}`, {
          method: 'HEAD',
          cache: 'no-store',
        });
        const t1 = performance.now();
        samples.push(Math.round(t1 - t0));
        await new Promise((r) => setTimeout(r, 120));
      }

      const min = Math.min(...samples);
      const max = Math.max(...samples);
      const avg = samples.reduce((a, b) => a + b, 0) / samples.length;

      let diffSum = 0;
      for (let i = 1; i < samples.length; i++) {
        diffSum += Math.abs(samples[i] - samples[i - 1]);
      }
      const jitter = samples.length > 1 ? diffSum / (samples.length - 1) : 0;

      setPingResult({ samples, min, avg, max, jitter });
      onPingResult(avg);
    } catch {
      setPingError('Gagal mengukur ping. Periksa apakah koneksi internet HP sedang aktif.');
    } finally {
      setPingTesting(false);
    }
  };

  let fpsVerdict = 'Jalankan simulasi 10 detik untuk melihat kestabilan frame perangkat Anda.';
  let fpsVerdictClass = 'text-slate-400';
  if (stats) {
    if (stats.avgFps >= 52 && stats.low1PercentFps >= 38) {
      fpsVerdict = 'Stabil untuk 60 FPS — gunakan grafik Rendah/Sedang agar suhu tetap terjaga.';
      fpsVerdictClass = 'text-emerald-400';
    } else if (stats.avgFps >= 35) {
      fpsVerdict = 'Cukup lancar, namun rawan drop saat war 5v5. Wajib grafik Rendah (Smooth) & matikan Bayangan.';
      fpsVerdictClass = 'text-amber-400';
    } else {
      fpsVerdict = 'Perangkat mengalami frame drop berat. Setel Grafik Rendah, Frame Rate Sedang, dan Force Stop aplikasi latar.';
      fpsVerdictClass = 'text-rose-400';
    }
  }

  return (
    <section id="performa" className="border-t border-slate-800/80 py-10">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl">
            Uji Performa FPS &amp; Kestabilan Jaringan Nyata
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Mengukur kemampuan render frame perangkat dan lonjakan ping (jitter) sebelum Anda masuk lobby mabar.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-800 bg-[#131A26] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#0B0F17] p-1">
              {(Object.keys(PRESET_CONFIG) as LoadPreset[]).map((key) => {
                const active = preset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isRunning}
                    onClick={() => setPreset(key)}
                    className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed ${
                      active
                        ? 'bg-slate-800 text-slate-100'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {PRESET_CONFIG[key].label}
                  </button>
                );
              })}
            </div>

            {!isRunning ? (
              <button
                type="button"
                onClick={startBenchmark}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Jalankan Uji 10 Detik</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopBenchmark}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-rose-500/50 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/25 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Hentikan</span>
              </button>
            )}
          </div>

          <p className="mt-3 text-xs text-slate-400">{PRESET_CONFIG[preset].description}</p>

          <div className="relative mt-3 overflow-hidden rounded-lg border border-slate-800 bg-[#0B0F17]">
            <canvas
              ref={canvasRef}
              width={640}
              height={220}
              className="block h-[190px] w-full sm:h-[220px]"
            />
            {!isRunning && !stats && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center">
                <span className="text-xs text-slate-400">
                  Klik &ldquo;Jalankan Uji 10 Detik&rdquo; untuk memulai simulasi beban partikel teamfight
                </span>
              </div>
            )}
          </div>

          {stats && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4 border-t border-slate-800 pt-4 sm:grid-cols-4">
                <div>
                  <div className="text-xs text-slate-400">FPS Rata-rata</div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-slate-100 tabular-nums">
                    {stats.avgFps.toFixed(1)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">1% Low FPS</div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-slate-100 tabular-nums">
                    {stats.low1PercentFps.toFixed(1)}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Frame Time</div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-slate-100 tabular-nums">
                    {stats.avgFrameMs.toFixed(1)} ms
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Frame Patah (&gt;33ms)</div>
                  <div className="mt-0.5 font-mono text-xl font-bold text-slate-100 tabular-nums">
                    {stats.droppedFrames}
                  </div>
                </div>
              </div>

              {fpsHistory.length > 0 && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                    <span>Grafik Kestabilan FPS</span>
                    <span className="font-mono tabular-nums">
                      {stats.elapsedSec.toFixed(1)}s / {TEST_DURATION_SEC}s
                    </span>
                  </div>
                  <div className="flex h-10 items-end gap-1 rounded-md bg-[#0B0F17] p-1.5">
                    {fpsHistory.map((val, i) => {
                      const heightPct = Math.max(12, Math.min(100, (val / 65) * 100));
                      const barColor =
                        val >= 48
                          ? 'bg-emerald-500'
                          : val >= 30
                            ? 'bg-amber-500'
                            : 'bg-rose-500';
                      return (
                        <div
                          key={i}
                          className={`flex-1 rounded-xs ${barColor}`}
                          style={{ height: `${heightPct}%` }}
                          title={`${val} FPS`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <p className={`mt-4 border-t border-slate-800 pt-3 text-xs font-medium ${fpsVerdictClass}`}>
            {fpsVerdict}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#131A26] p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-100">Tes Kestabilan Ping &amp; Jitter</h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Mengirim 8 paket uji beruntun untuk mendeteksi lag jaringan
                </p>
              </div>
              <button
                type="button"
                onClick={runPingTest}
                disabled={pingTesting}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-slate-500 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wifi className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                <span>{pingTesting ? 'Mengukur...' : 'Cek Ping'}</span>
              </button>
            </div>

            {pingError && (
              <p className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                {pingError}
              </p>
            )}

            {pingResult ? (
              <div className="mt-5 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div className="border-b border-slate-800 pb-3">
                    <div className="text-xs text-slate-400">Ping Rata-rata</div>
                    <div className="mt-0.5 font-mono text-2xl font-bold text-slate-100 tabular-nums">
                      {Math.round(pingResult.avg)} ms
                    </div>
                  </div>
                  <div className="border-b border-slate-800 pb-3">
                    <div className="text-xs text-slate-400">Jitter (Lonjakan)</div>
                    <div className="mt-0.5 font-mono text-2xl font-bold text-slate-100 tabular-nums">
                      {Math.round(pingResult.jitter)} ms
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex justify-between text-xs text-slate-400 tabular-nums">
                    <span>8 Sampel Latensi</span>
                    <span>
                      Min {pingResult.min} ms · Maks {pingResult.max} ms
                    </span>
                  </div>
                  <div className="grid grid-cols-8 gap-1.5">
                    {pingResult.samples.map((ms, idx) => {
                      const tone =
                        ms <= 75
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : ms <= 140
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            : 'bg-rose-500/20 text-rose-300 border-rose-500/30';
                      return (
                        <div
                          key={idx}
                          className={`rounded border py-2 text-center font-mono text-[11px] font-semibold tabular-nums ${tone}`}
                        >
                          {ms}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="text-xs leading-relaxed text-slate-300">
                  {pingResult.jitter <= 18 && pingResult.avg <= 90 ? (
                    <span className="text-emerald-400">
                      Koneksi stabil. Jitter rendah berarti pergerakan hero dan skill shot responsif.
                    </span>
                  ) : (
                    <span className="text-amber-400">
                      Terdeteksi lonjakan jitter atau latensi tinggi. Aktifkan Mode Speed di MLBB dan hindari jaringan
                      Wi-Fi yang sedang dipakai mengunduh/streaming perangkat lain.
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-3 text-xs leading-relaxed text-slate-400">
                <p>
                  Banyak pemain mengira HP lag padahal yang terjadi adalah <strong className="text-slate-200">jitter jaringan</strong>{' '}
                  (ping naik-turun mendadak dari 25 ms ke 180 ms saat ada notifikasi atau sinkronisasi latar).
                </p>
                <p>
                  Klik <strong className="text-slate-200">Cek Ping</strong> untuk menguji kestabilan jalur jaringan HP Anda
                  saat ini sebelum menerima undangan squad teman.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-slate-800 pt-3 text-xs text-slate-400">
            Catatan: Pengukuran ini menghubungi server aplikasi saat ini; ping ke server game Moonton biasanya lebih
            rendah atau sedikit berbeda tergantung rute ISP.
          </div>
        </div>
      </div>
    </section>
  );
}
