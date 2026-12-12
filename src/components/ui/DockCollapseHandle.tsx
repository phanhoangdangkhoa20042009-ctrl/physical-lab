import React from 'react';
import { ChevronDown, Download } from 'lucide-react';

interface DockCollapseHandleProps {
  isCollapsed: boolean;
  onToggle: () => void;
  moduleLabel: string;
  summaryContent?: React.ReactNode; // Mini-bar content khi collapsed
  onExport?: () => void; // Optional export handler
  exportLabel?: string; // Optional export label
}

export const DockCollapseHandle: React.FC<DockCollapseHandleProps> = ({
  isCollapsed, onToggle, moduleLabel, summaryContent, onExport, exportLabel = "Export"
}) => (
  <div
    className={`h-12 shrink-0 bg-[#0a0f18] border-t border-white/10 flex items-center
                justify-between px-4 z-30 transition-colors duration-200 group`}
  >
    {/* Left: summary khi collapsed, label khi expanded */}
    <div 
        role="button"
        aria-label={isCollapsed ? 'Mở rộng control dock' : 'Thu gọn control dock'}
        onClick={onToggle}
        className="flex items-center gap-3 overflow-hidden flex-1 cursor-pointer h-full"
    >
      {isCollapsed && summaryContent
        ? summaryContent
        : <span className="text-[10px] text-slate-600 uppercase tracking-widest font-bold">{moduleLabel}</span>
      }
    </div>

    {/* Right: Export button & animated chevron */}
    <div className="flex items-center gap-4 shrink-0">
        {onExport && (
            <button
                onClick={(e) => {
                    e.stopPropagation(); // Prevent toggling dock when clicking export
                    onExport();
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-900/30 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-900/50 transition-colors text-[10px] font-bold uppercase tracking-widest"
                aria-label="Export Telemetry"
            >
                <Download size={14} />
                <span>{exportLabel}</span>
            </button>
        )}
        <div 
            role="button"
            onClick={onToggle}
            className="cursor-pointer p-1"
        >
            <ChevronDown
              size={16}
              className={`text-slate-500 group-hover:text-slate-300 transition-all duration-300
                          ${isCollapsed ? 'rotate-180' : 'rotate-0'}`}
            />
        </div>
    </div>
  </div>
);
