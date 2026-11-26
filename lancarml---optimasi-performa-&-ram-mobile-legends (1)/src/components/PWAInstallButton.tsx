import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>Instal Aplikasi di HP</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-700 bg-[#131A26] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:bg-slate-800/80 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
      >
        <Smartphone className="h-4 w-4 text-sky-400" aria-hidden="true" />
        <span>Cara Instal di HP</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-700 bg-[#131A26] p-5 text-slate-100">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3">
              <h3 id="pwa-guide-title" className="text-base font-semibold text-slate-100">
                {isIOS ? 'Instal di iPhone / iPad' : 'Instal Aplikasi di Android'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Tutup panduan instalasi"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2 text-sm text-slate-300 list-decimal pl-5">
                <li>Ketuk ikon <strong>Bagikan (Share)</strong> di bilah bawah Safari.</li>
                <li>Gulir ke bawah dan pilih <strong>Tambahkan ke Layar Utama</strong>.</li>
                <li>Ketuk <strong>Tambah</strong> agar aplikasi terbuka penuh tanpa bilah browser.</li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2 text-sm text-slate-300 list-decimal pl-5">
                <li>Buka halaman ini langsung lewat <strong>Google Chrome Android</strong> (bukan browser dalam aplikasi seperti WhatsApp).</li>
                <li>Ketuk menu <strong>titik tiga (&#8942;)</strong> di pojok kanan atas Chrome.</li>
                <li>Pilih <strong>Tambahkan ke Layar Utama</strong> lalu pilih <strong>Instal</strong> (bukan sekadar buat pintasan).</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400 cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </>
  );
}
