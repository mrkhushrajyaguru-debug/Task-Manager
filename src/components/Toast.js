import { useEffect } from 'react';

/**
 * Toast – short notification with an optional action (e.g. "Undo").
 * useEffect starts a timer when the toast appears and CLEARS it in the
 * cleanup function, so no timer fires after the toast is gone.
 */
export default function Toast({ toast, onClose, duration = 5000 }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [toast, onClose, duration]);

  if (!toast) return null;

  return (
    <div className="toast" role="status">
      <span>{toast.message}</span>
      {toast.actionLabel && (
        <button
          type="button"
          className="toast-action"
          onClick={() => {
            toast.onAction();
            onClose();
          }}
        >
          {toast.actionLabel}
        </button>
      )}
    </div>
  );
}
