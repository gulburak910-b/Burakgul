import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { type AppView } from '../types';
import { BrandLogo } from './BrandLogo';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isSignedIn: boolean;
  onSignIn: () => void;
  onOpenAddBook: () => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'discover', label: 'Keşfet' },
  { id: 'library', label: 'Kütüphanem' },
  { id: 'notes', label: 'Notlarım' },
  { id: 'stats', label: 'İstatistik' },
];

export function TopBar({
  activeView,
  onNavigate,
  isSignedIn,
  onSignIn,
  onOpenAddBook,
}: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6E6E1] bg-[#F9F9F7]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 md:px-10">
        {/* Zone 1: Brand mark with B monogram */}
        <button
          type="button"
          onClick={() => handleNav('discover')}
          className="inline-flex items-center gap-2.5 font-serif text-xl font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandLogo />
          <span>Sahife</span>
        </button>

        {/* Zone 2: 4 single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Ana gezinme">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'font-semibold text-[#141413]'
                    : 'font-medium text-[#5C5C58] hover:text-[#141413]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-[19px] h-[2px] bg-[#141413]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={isSignedIn ? onOpenAddBook : onSignIn}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#141413] px-4 py-2 text-xs font-medium text-white hover:bg-[#2A2A27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSignedIn ? 'Kitap Ekle' : 'Giriş Yap'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex md:hidden items-center justify-center rounded-lg p-2 text-[#141413] hover:bg-black/5 cursor-pointer"
            aria-label={mobileOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E6E6E1] bg-[#F9F9F7] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm cursor-pointer ${
                    active
                      ? 'bg-[#141413]/5 font-semibold text-[#141413]'
                      : 'text-[#5C5C58] hover:text-[#141413]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (isSignedIn) onOpenAddBook();
                else onSignIn();
              }}
              className="mt-2 w-full rounded-lg bg-[#141413] px-4 py-2.5 text-center text-sm font-medium text-white cursor-pointer"
            >
              {isSignedIn ? 'Kitap Ekle' : 'Giriş Yap'}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
