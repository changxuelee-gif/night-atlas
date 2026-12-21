import { useEffect } from 'react';
import { AlertTriangle, Check, Info, X } from 'lucide-react';
import { useNightAtlas } from '../hooks/useAppStore';

export function ToastHost() {
  const { state, dispatch } = useNightAtlas();
  const toast = state.toast;

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => dispatch({ type: 'dismiss-toast' }), 4600);
    return () => window.clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast) return null;

  const Icon = toast.kind === 'success' ? Check : toast.kind === 'error' ? AlertTriangle : Info;

  return (
    <div className={`toast toast--${toast.kind}`} role="status" aria-live="polite">
      <Icon size={16} aria-hidden="true" />
      <span>{toast.message}</span>
      <button
        type="button"
        className="icon-button icon-button--ghost"
        onClick={() => dispatch({ type: 'dismiss-toast' })}
        aria-label="关闭提示"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

export function StorageBanner() {
  const { state, dispatch } = useNightAtlas();
  if (!state.storageError) return null;
  return (
    <div className="storage-banner" role="alert">
      <AlertTriangle size={15} aria-hidden="true" />
      <span>{state.storageError}</span>
      <button
        type="button"
        className="icon-button icon-button--ghost"
        onClick={() => dispatch({ type: 'storage-error', message: null })}
        aria-label="关闭存储提示"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
