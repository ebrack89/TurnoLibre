/* ==========================================================================
   TurnoLibre — Toast Notification Component
   ========================================================================== */

import React, { useEffect, useState, useCallback } from 'react';
import './Toast.css';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastMessage {
    id: string;
    type: ToastType;
    message: string;
}

let addToastExternal: ((type: ToastType, message: string) => void) | null = null;

/** Call this from anywhere to show a toast */
export function showToast(type: ToastType, message: string) {
    addToastExternal?.(type, message);
}

export const ToastContainer: React.FC = () => {
    const [toasts, setToasts] = useState<ToastMessage[]>([]);

    const addToast = useCallback((type: ToastType, message: string) => {
        const id = `toast-${Date.now()}`;
        setToasts((prev) => [...prev, { id, type, message }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4000);
    }, []);

    useEffect(() => {
        addToastExternal = addToast;
        return () => { addToastExternal = null; };
    }, [addToast]);

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    const iconMap: Record<ToastType, string> = {
        success: '✓',
        error: '✕',
        info: 'ℹ',
        warning: '⚠',
    };

    return (
        <div className="toast-container" aria-live="polite">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`toast toast--${toast.type} animate-slide-down`}
                    role="alert"
                >
                    <span className="toast__icon">{iconMap[toast.type]}</span>
                    <span className="toast__message">{toast.message}</span>
                    <button className="toast__close" onClick={() => removeToast(toast.id)} aria-label="Cerrar">
                        ✕
                    </button>
                </div>
            ))}
        </div>
    );
};
