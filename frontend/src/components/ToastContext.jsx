import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

// App-wide toast notifications. Usage anywhere in the app:
//   const toast = useToast();
//   toast.success('Booking confirmed ✓');
//   toast.error('Something went wrong');
// Toasts stack bottom-right and dismiss themselves after 3.5s (click to close).
const ToastContext = createContext(null);

let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    clearTimeout(timers.current[id]);
    delete timers.current[id];
  }, []);

  const push = useCallback((message, variant) => {
    const id = nextId++;
    setToasts((list) => [...list, { id, message, variant }]);
    timers.current[id] = setTimeout(() => remove(id), 3500);
  }, [remove]);

  // Memoised so the context value is stable across renders — otherwise every
  // consumer re-renders on each toast, and `toast` is unusable in a dependency array.
  const api = useMemo(() => ({
    success: (msg) => push(msg, 'success'),
    error: (msg) => push(msg, 'error'),
    info: (msg) => push(msg, 'info'),
  }), [push]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast toast-${t.variant}`}
            onClick={() => remove(t.id)}
            role="status"
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
