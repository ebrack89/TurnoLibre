/* ==========================================================================
   TurnoLibre — Badge Component
   ========================================================================== */

import React from 'react';
import './Badge.css';

interface BadgeProps {
    variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'primary';
    size?: 'sm' | 'md';
    children: React.ReactNode;
    className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
    variant = 'default',
    size = 'md',
    children,
    className = '',
}) => {
    return (
        <span className={`badge badge--${variant} badge--${size} ${className}`}>
            {children}
        </span>
    );
};
