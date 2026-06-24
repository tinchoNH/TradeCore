import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning';

interface ToastProps {
  message: string;
  type?: ToastType;
  onClose: () => void;
}

export function Toast({ message, type = 'success', onClose }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const config = {
    success: { icon: CheckCircle, bg: 'bg-emerald-900/90 border-emerald-700', text: 'text-emerald-200' },
    error: { icon: XCircle, bg: 'bg-red-900/90 border-red-700', text: 'text-red-200' },
    warning: { icon: AlertCircle, bg: 'bg-amber-900/90 border-amber-700', text: 'text-amber-200' },
  }[type];

  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border backdrop-blur-sm shadow-xl ${config.bg} animate-in slide-in-from-bottom-4`}>
      <Icon size={18} className={config.text} />
      <span className={`text-sm font-medium ${config.text}`}>{message}</span>
      <button onClick={onClose} className="ml-2 text-gray-400 hover:text-white transition-colors">
        <X size={14} />
      </button>
    </div>
  );
}

// ─── Toast Container (global) ────────────────────────────────────────────────

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

let listeners: ((toasts: ToastItem[]) => void)[] = [];
let toastList: ToastItem[] = [];

function emit() {
  listeners.forEach((fn) => fn([...toastList]));
}

export const toast = {
  show(message: string, type: ToastType = 'success') {
    const id = Math.random().toString(36).slice(2);
    toastList = [...toastList, { id, message, type }];
    emit();
  },
  success(message: string) { this.show(message, 'success'); },
  error(message: string) { this.show(message, 'error'); },
  warning(message: string) { this.show(message, 'warning'); },
};

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    listeners.push(setToasts);
    return () => {
      listeners = listeners.filter((l) => l !== setToasts);
    };
  }, []);

  const remove = (id: string) => {
    toastList = toastList.filter((t) => t.id !== id);
    emit();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => remove(t.id)} />
      ))}
    </div>
  );
}
