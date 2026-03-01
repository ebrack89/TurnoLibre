/* ==========================================================================
   TurnoLibre — Input Component
   ========================================================================== */

import React, { useState } from 'react';
import './Input.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    helperText?: string;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    helperText,
    id,
    className = '',
    ...props
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || `input-${label.toLowerCase().replace(/\s+/g, '-')}`;

    // Determine the actual type to render
    const actualType = props.type === 'password' && showPassword ? 'text' : props.type;
    const isPasswordField = props.type === 'password';

    return (
        <div className={`input-group ${error ? 'input-group--error' : ''} ${className}`}>
            <label htmlFor={inputId} className="input-group__label">
                {label}
            </label>
            <div className="input-group__input-wrapper">
                <input
                    id={inputId}
                    className={`input-group__input ${isPasswordField ? 'input-group__input--password' : ''}`}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${inputId}-error` : undefined}
                    {...props}
                    type={actualType}
                />
                {isPasswordField && (
                    <button
                        type="button"
                        className="input-group__toggle-password"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                        {showPassword ? (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                        ) : (
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                <line x1="1" y1="1" x2="23" y2="23"></line>
                            </svg>
                        )}
                    </button>
                )}
            </div>
            {error && (
                <span id={`${inputId}-error`} className="input-group__error" role="alert">
                    {error}
                </span>
            )}
            {helperText && !error && (
                <span className="input-group__helper">{helperText}</span>
            )}
        </div>
    );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    error?: string;
    options: Array<{ value: string; label: string }>;
}

export const Select: React.FC<SelectProps> = ({
    label,
    error,
    options,
    id,
    className = '',
    ...props
}) => {
    const selectId = id || `select-${label.toLowerCase().replace(/\s+/g, '-')}`;
    return (
        <div className={`input-group ${error ? 'input-group--error' : ''} ${className}`}>
            <label htmlFor={selectId} className="input-group__label">
                {label}
            </label>
            <select id={selectId} className="input-group__input input-group__select" {...props}>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && (
                <span className="input-group__error" role="alert">
                    {error}
                </span>
            )}
        </div>
    );
};
