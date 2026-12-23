import { Trash2, X } from 'lucide-react';
import { HistoryEntry } from '../utils/arithmetic';

interface HistoryTapeProps {
  entries: HistoryEntry[];
  onRecall: (entry: HistoryEntry) => void;
  onClear: () => void;
  onCloseMobile?: () => void;
}

export function HistoryTape({ entries, onRecall, onClear, onCloseMobile }: HistoryTapeProps) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
            History
          </h2>
          {entries.length > 0 && (
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              · {entries.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {entries.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#B84323] dark:text-slate-400 dark:hover:text-[#F08463] transition-colors px-2 py-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close history"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            No calculations yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-500 max-w-[220px]">
            Completed expressions appear here so you can reuse any result with a click.
          </p>
        </div>
      ) : (
        <ul className="flex-1 overflow-y-auto history-scroll divide-y divide-slate-200/80 dark:divide-white/[0.06] mt-1 pr-1">
          {entries.map((entry) => (
            <li key={entry.id}>
              <button
                type="button"
                onClick={() => onRecall(entry)}
                className="w-full text-right py-3 px-2 -mx-2 rounded-lg hover:bg-slate-200/60 dark:hover:bg-white/[0.04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D95D39] cursor-pointer group"
                title="Click to use this result"
              >
                <div className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 truncate">
                  {entry.expression} =
                </div>
                <div className="mt-0.5 font-mono tabular-nums text-lg font-medium text-slate-900 dark:text-slate-100 group-hover:text-[#B84323] dark:group-hover:text-[#F08463] transition-colors truncate">
                  {entry.result}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
