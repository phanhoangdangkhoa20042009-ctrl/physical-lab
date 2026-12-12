import { useEffect } from 'react';

export const useLabShortcuts = (actions: {
  togglePlay?: () => void;
  reset?: () => void;
  toggleVectors?: () => void;
}) => {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return; // Không trigger khi user đang typing trong input
      }
      
      if (e.code === 'Space') {
        e.preventDefault();
        actions.togglePlay?.();
      } else if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey) {
        // Chỉ trigger reset nếu không bấm kèm Ctrl/Cmd (để tránh block Ctrl+R reload)
        actions.reset?.();
      } else if (e.code === 'KeyV') {
        actions.toggleVectors?.();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [actions]);
};
