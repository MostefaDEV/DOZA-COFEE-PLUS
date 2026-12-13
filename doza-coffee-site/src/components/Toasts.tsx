import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Coffee, Heart, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ease, dur } from '../lib/motion';

type Toast = { id: number; text: string; icon?: 'heart' | 'coffee' };
const Ctx = createContext<(text: string, icon?: Toast['icon']) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((l) => l.filter((x) => x.id !== id)), []);
  const push = useCallback(
    (text: string, icon: Toast['icon'] = 'heart') => {
      const id = ++idRef.current;
      setToasts((l) => [...l.slice(-2), { id, text, icon }]);
      window.setTimeout(() => dismiss(id), 2800);
    },
    [dismiss],
  );
  const value = useMemo(() => push, [push]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[260] flex flex-col items-center gap-2 px-4"
        role="status"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ duration: dur.fast, ease: ease.out }}
              className="pointer-events-auto flex items-center gap-3 rounded-full bg-sign py-2 ps-2 pe-3 text-on-sign shadow-[0_0_0_1px_rgba(255,255,255,.08)]"
            >
              <span className="grid size-8 place-items-center rounded-full bg-accent text-black">
                {toast.icon === 'coffee' ? (
                  <Coffee className="size-4" aria-hidden="true" />
                ) : (
                  <Heart className="size-4" fill="currentColor" aria-hidden="true" />
                )}
              </span>
              <span className="t-small">{toast.text}</span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="grid size-7 place-items-center rounded-full opacity-70 hover:opacity-100"
                aria-label={t('toast.close')}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
