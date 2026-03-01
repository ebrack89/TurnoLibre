/* ==========================================================================
   TurnoLibre — Card Component
   ========================================================================== */

import React from 'react';
import './Card.css';

interface CardProps {
    variant?: 'default' | 'warm' | 'dark' | 'outlined';
    padding?: 'sm' | 'md' | 'lg';
    className?: string;
    style?: React.CSSProperties;
    children: React.ReactNode;
    onClick?: () => void;
    hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
    variant = 'default',
    padding = 'md',
    className = '',
    style,
    children,
    onClick,
    hoverable = false,
}) => {
    return (
        <div
            className={`card card--${variant} card--pad-${padding} ${hoverable ? 'card--hoverable' : ''} ${className}`}
            style={style}
            onClick={onClick}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick ? 0 : undefined}
        >
            {children}
        </div>
    );
};

export const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = '',
}) => <div className={`card__header ${className}`}>{children}</div>;

export const CardBody: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = '',
}) => <div className={`card__body ${className}`}>{children}</div>;

export const CardFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = '',
}) => <div className={`card__footer ${className}`}>{children}</div>;
