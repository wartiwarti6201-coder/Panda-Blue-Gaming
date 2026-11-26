import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { OPTIMIZATION_TASKS, PHONE_BRANDS } from '../data/profiles';
import { PhoneBrand } from '../types/optimizer';

type TaskFilter = 'all' | 'todo' | 'done';

interface AndroidTweaksGuideProps {
  selectedBrand: PhoneBrand;
  onChangeBrand: (brand: PhoneBrand) => void;
  completedIds: string[];
  onToggleTask: (id: string) => void;
  onResetTasks: () => void;
}

export function AndroidTweaksGuide({
  selectedBrand,
  onChangeBrand,
  completedIds,
  onToggleTask,
  onResetTasks,
}: AndroidTweaksGuideProps) {
  const [filter, setFilter] = useState<TaskFilter>('all');

  const brandInfo = PHONE_BRANDS.find((b) => b.id === selectedBrand) ?? PHONE_BRANDS[0];

  const filteredTasks = OPTIMIZATION_TASKS.filter((task) => {
    const isDone = completedIds.includes(task.id);
    if (filter === 'todo') return !isDone;
    if (filter === 'done') return isDone;
    return true;
  });

  return (
    <section id="panduan" className="border-t border-slate-800/80 py-10 pb-20 md:pb-12">
      <div className="mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-100 sm:text-2xl">
          Panduan Optimasi Sistem Android &amp; Checklist Sebelum Mabar
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Pilih merek HP Anda untuk melihat jalur menu yang tepat. Centang langkah yang sudah diterapkan—progres
          tersimpan otomatis di browser ini.
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#131A26]">
        <div className="border-b border-slate-800 p-4 sm:px-5">
          <div className="mb-2 text-xs font-medium text-slate-400">Pilih Merek HP Android Anda</div>
          <div className="flex flex-wrap gap-1.5">
            {PHONE_BRANDS.map((brand) => {
              const active = brand.id === selectedBrand;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => onChangeBrand(brand.id)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'bg-[#0B0F17] text-slate-300 hover:bg-slate-800 hover:text-slate-100'
                  }`}
                >
                  {brand.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid divide-y divide-slate-800 md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="p-5">
            <div className="text-xs font-medium text-sky-400">
              Cara Buka Opsi Pengembang ({brandInfo.uiName})
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{brandInfo.devOptionPath}</p>
          </div>
          <div className="p-5">
            <div className="text-xs font-medium text-sky-400">Setelan Game Mode Bawaan</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{brandInfo.gameModeNote}</p>
          </div>
          <div className="p-5">
            <div className="text-xs font-medium text-sky-400">Pengaturan Virtual RAM / Ekspansi</div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{brandInfo.ramExpansionNote}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-slate-800 bg-[#131A26]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-1 rounded-lg bg-[#0B0F17] p-1">
            {(
              [
                { id: 'all', label: `Semua (${OPTIMIZATION_TASKS.length})` },
                {
                  id: 'todo',
                  label: `Belum (${OPTIMIZATION_TASKS.length - completedIds.length})`,
                },
                { id: 'done', label: `Selesai (${completedIds.length})` },
              ] as { id: TaskFilter; label: string }[]
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onResetTasks}
            disabled={completedIds.length === 0}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Checklist</span>
          </button>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-400">
            {filter === 'todo'
              ? 'Semua langkah optimasi sudah selesai dicentang. HP Anda jauh lebih siap untuk mabar.'
              : 'Belum ada langkah yang ditandai selesai.'}
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {filteredTasks.map((task) => {
              const checked = completedIds.includes(task.id);
              const instructionPath = task.getPath ? task.getPath(brandInfo) : task.staticStep;
              return (
                <label
                  key={task.id}
                  className="flex cursor-pointer items-start gap-3.5 px-5 py-4 transition-colors hover:bg-slate-800/35"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleTask(task.id)}
                    className="mt-1 h-4 w-4 shrink-0 rounded border-slate-600 bg-[#0B0F17] accent-sky-500"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-slate-400">
                      <span className="font-medium text-sky-400">{task.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{task.impactLabel}</span>
                    </div>
                    <div
                      className={`mt-1 text-sm font-semibold ${
                        checked ? 'text-slate-400 line-through' : 'text-slate-100'
                      }`}
                    >
                      {task.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{task.description}</p>
                    {instructionPath && (
                      <p className="mt-2 font-mono text-[11px] leading-relaxed text-slate-300">
                        Langkah: {instructionPath}
                      </p>
                    )}
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-slate-800 bg-[#131A26] p-5">
        <h3 className="text-sm font-semibold text-slate-100">
          Catatan Teknis: Kenapa Aplikasi &ldquo;RAM Booster 1-Klik&rdquo; di Play Store Tidak Efektif?
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          Sejak Android 8 hingga Android 14, sistem operasi melarang aplikasi pihak ketiga mematikan proses milik
          aplikasi lain secara permanen. Saat aplikasi RAM booster menekan tombol &ldquo;Boost&rdquo;, sistem Android
          langsung menghidupkan ulang layanan latar belakang tersebut beberapa detik kemudian—yang justru memicu lonjakan
          penggunaan CPU, suhu naik, dan FPS drop saat Anda sedang bertarung di Land of Dawn. Cara paling nyata adalah{' '}
          <strong className="text-slate-100">
            Force Stop manual aplikasi berat sebelum login, hapus paket Skin HD/Arcade yang tidak dipakai, sisakan ruang
            penyimpanan &ge; 20%, dan jaga suhu HP tetap dingin
          </strong>
          .
        </p>
      </div>
    </section>
  );
}
