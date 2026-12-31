import { Gauge, ListChecks, ShieldAlert, CalendarClock, Signpost } from 'lucide-react';
import { ActiveTab } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  wrongCount: number;
  daysUntilExam: number;
  onChangeDays: (days: number) => void;
}

const NAV_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  shortLabel: string;
  icon: typeof Gauge;
}> = [
  { id: 'cockpit', label: 'Cockpit', shortLabel: 'Início', icon: Gauge },
  { id: 'simulados', label: '50 Simulados', shortLabel: 'Simulados', icon: ListChecks },
  { id: 'placas', label: 'Placas (146)', shortLabel: 'Placas', icon: Signpost },
  { id: 'pegadinhas', label: 'Pegadinhas', shortLabel: 'Macetes', icon: ShieldAlert },
  { id: 'sprint', label: 'Roteiro', shortLabel: 'Roteiro', icon: CalendarClock },
];

export function Navbar({
  activeTab,
  onSelectTab,
  wrongCount,
  daysUntilExam,
  onChangeDays,
}: NavbarProps) {
  return (
    <>
      {/* Top Bar (Desktop full nav, Mobile compact brand + countdown) */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-obsidian/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
          <button
            type="button"
            onClick={() => onSelectTab('cockpit')}
            className="btn-touch flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amberSignal/40 bg-amberSignal/15 font-mono text-xs font-semibold text-amberSignal">
              PM
            </span>
            <div>
              <p className="font-display text-sm font-semibold leading-tight tracking-tight text-ivory">
                Primeira Marcha
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/50">
                Exame Teórico CNH
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTab(id)}
                  className={`btn-touch flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberSignal ${
                    active
                      ? 'bg-amberSignal text-obsidian'
                      : 'text-ivory/70 hover:bg-white/[0.06] hover:text-ivory'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                  {id === 'simulados' && wrongCount > 0 && (
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular ${
                        active ? 'bg-obsidian/20 text-obsidian' : 'bg-stopRed/20 text-stopRed'
                      }`}
                    >
                      {wrongCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-cockpit px-2.5 py-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ivory/50">
              Prova em
            </span>
            <select
              aria-label="Dias até a prova"
              value={daysUntilExam}
              onChange={(e) => onChangeDays(Number(e.target.value))}
              className="bg-transparent font-mono text-xs font-semibold text-amberSignal focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 7, 14].map((d) => (
                <option key={d} value={d} className="bg-cockpit text-ivory">
                  {d === 1 ? '1 dia' : `${d} dias`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Mobile Native Bottom Tab Bar */}
      <nav
        aria-label="Navegação mobile"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.1] bg-obsidian/95 px-2 pt-1.5 backdrop-blur-xl md:hidden"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map(({ id, shortLabel, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`btn-touch relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium transition-colors ${
                  active ? 'bg-amberSignal/15 text-amberSignal' : 'text-ivory/55 active:bg-white/[0.06]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="truncate">{shortLabel}</span>
                {id === 'simulados' && wrongCount > 0 && (
                  <span className="absolute right-2 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-stopRed px-1 font-mono text-[9px] font-bold text-ivory tabular">
                    {wrongCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
