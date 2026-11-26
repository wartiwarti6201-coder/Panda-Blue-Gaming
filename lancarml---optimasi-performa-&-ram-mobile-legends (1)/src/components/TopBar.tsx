import { Activity, Cpu, Settings2, Smartphone } from 'lucide-react';

export type NavSection = 'ringkasan' | 'performa' | 'setting' | 'panduan';

interface TopBarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onStartQuickTest: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'performa', label: 'Tes Performa' },
  { id: 'setting', label: 'Setting MLBB' },
  { id: 'panduan', label: 'Panduan HP' },
];

export function TopBar({ activeSection, onNavigate, onStartQuickTest }: TopBarProps) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#0B0F17]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <a
            href="#ringkasan"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('ringkasan');
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500"
          >
            Panda Bule Gaming
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500 ${
                    isActive
                      ? 'border-sky-500 text-slate-100'
                      : 'border-transparent hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onStartQuickTest}
              className="min-h-[40px] rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Mulai Tes FPS
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Navigasi cepat seluler"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-14 grid-cols-4 border-t border-slate-800 bg-[#0B0F17]/95 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => onNavigate('ringkasan')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeSection === 'ringkasan' ? 'text-sky-400' : 'text-slate-400'
          }`}
        >
          <Cpu className="h-4 w-4" aria-hidden="true" />
          <span>Ringkasan</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('performa')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeSection === 'performa' ? 'text-sky-400' : 'text-slate-400'
          }`}
        >
          <Activity className="h-4 w-4" aria-hidden="true" />
          <span>Tes FPS</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('setting')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeSection === 'setting' ? 'text-sky-400' : 'text-slate-400'
          }`}
        >
          <Settings2 className="h-4 w-4" aria-hidden="true" />
          <span>Setting</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('panduan')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeSection === 'panduan' ? 'text-sky-400' : 'text-slate-400'
          }`}
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          <span>Panduan</span>
        </button>
      </nav>
    </>
  );
}
