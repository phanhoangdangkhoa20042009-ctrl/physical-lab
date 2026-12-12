import { useState, useEffect, useCallback, useRef } from 'react';

interface UseDockCollapseOptions {
  autoCollapseMs?: number;   // default: 8000ms
  defaultCollapsed?: boolean; // default: false
}

export function useDockCollapse(opts: UseDockCollapseOptions = {}) {
  const { autoCollapseMs = 8000, defaultCollapsed = false } = opts;
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const resetIdleTimer = useCallback(() => {
    clearTimer();
    setIsCollapsed(false);
    timerRef.current = setTimeout(() => setIsCollapsed(true), autoCollapseMs);
  }, [autoCollapseMs]);

  const toggleCollapse = useCallback(() => {
    clearTimer();
    setIsCollapsed(prev => !prev);
  }, []);

  const expand = useCallback(() => {
    clearTimer();
    setIsCollapsed(false);
    timerRef.current = setTimeout(() => setIsCollapsed(true), autoCollapseMs);
  }, [autoCollapseMs]);

  useEffect(() => {
    // Auto-collapse after initial load
    timerRef.current = setTimeout(() => setIsCollapsed(true), autoCollapseMs);
    return clearTimer;
  }, [autoCollapseMs]);

  return { isCollapsed, toggleCollapse, resetIdleTimer, expand };
}
