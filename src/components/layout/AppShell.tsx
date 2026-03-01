/* ==========================================================================
   TurnoLibre — AppShell Layout
   Main wrapper with sidebar + content area
   ========================================================================== */

import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { FloatingWhatsApp } from '../ui/FloatingWhatsApp';
import './AppShell.css';

export const AppShell: React.FC = () => {
    return (
        <div className="app-shell">
            <Sidebar />
            <main className="app-shell__content">
                <Outlet />
            </main>
            <FloatingWhatsApp />
        </div>
    );
};
