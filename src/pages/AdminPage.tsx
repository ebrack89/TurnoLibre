/* ==========================================================================
   TurnoLibre — Admin Page (P-08)
   Reservations table with filters + user management + monthly reports
   ========================================================================== */

import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useReservationStore } from '../stores/reservationStore';
import { SpaceType, ReservationStatus } from '../lib/database.types';
import { MOCK_USERS } from '../lib/mockData';
import { generateMonthlyReport, printMonthlyReport, downloadReportCSV } from '../services/reportService';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Input';
import { showToast } from '../components/ui/Toast';
import { supabase } from '../lib/supabaseClient';
import { Profile } from '../lib/database.types';
import './AdminPage.css';

const STATUS_BADGE: Record<ReservationStatus, { variant: 'success' | 'default' | 'danger'; label: string }> = {
    active: { variant: 'success', label: 'Activa' },
    completed: { variant: 'default', label: 'Completada' },
    cancelled: { variant: 'danger', label: 'Cancelada' },
};

export const AdminPage: React.FC = () => {
    const { reservations, cancelReservation } = useReservationStore();
    const [filterSpace, setFilterSpace] = useState<SpaceType | 'all'>('all');
    const [filterStatus, setFilterStatus] = useState<ReservationStatus | 'all'>('all');
    const [activeSection, setActiveSection] = useState<'reservations' | 'users' | 'reports'>('reservations');

    const now = new Date();
    const [reportMonth, setReportMonth] = useState(now.getMonth());
    const [reportYear, setReportYear] = useState(now.getFullYear());
    const [reportSpace, setReportSpace] = useState<'all' | 'pool' | 'quincho'>('all');

    const [users, setUsers] = useState<Profile[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(false);

    // Load users on mount and periodically or when section changes
    React.useEffect(() => {
        fetchUsers();
    }, [activeSection]);

    const pendingRequests = useMemo(() => users.filter(u => u.editStatus === 'pending'), [users]);

    const fetchUsers = async () => {
        setLoadingUsers(true);
        try {
            const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
            if (error) throw error;
            setUsers(data.map((u) => ({
                id: u.id,
                email: u.email || '', // Fallback if missing
                fullName: u.full_name,
                floor: u.floor,
                apartment: u.apartment,
                role: u.role,
                editStatus: u.edit_status,
                createdAt: u.created_at || new Date().toISOString()
            })));
        } catch (error) {
            console.error(error);
            showToast('error', 'Error cargando usuarios');
        } finally {
            setLoadingUsers(false);
        }
    };

    const handleEditPermission = async (userId: string, status: 'granted' | 'none') => {
        try {
            const { error } = await supabase.from('profiles').update({ edit_status: status }).eq('id', userId);
            if (error) throw error;
            showToast('success', status === 'granted' ? 'Permiso de edición otorgado' : 'Permiso denegado/reseteado');
            fetchUsers(); // Refresh list
        } catch (error) {
            showToast('error', 'Error actualizando permiso');
        }
    };

    const filteredReservations = reservations
        .filter((r) => filterSpace === 'all' || r.spaceType === filterSpace)
        .filter((r) => filterStatus === 'all' || r.status === filterStatus)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const report = useMemo(
        () => generateMonthlyReport(reservations, reportYear, reportMonth, reportSpace),
        [reservations, reportYear, reportMonth, reportSpace]
    );

    const handleCancel = async (id: string) => {
        await cancelReservation(id);
        showToast('info', 'Reserva cancelada por administrador');
    };

    const handlePrint = () => {
        printMonthlyReport(report);
    };

    const handleDownloadCSV = () => {
        downloadReportCSV(report);
        showToast('success', 'CSV descargado');
    };

    /* Month options for the selector */
    const monthOptions = Array.from({ length: 12 }, (_, i) => ({
        value: String(i),
        label: format(new Date(2026, i, 1), 'MMMM', { locale: es }),
    }));

    return (
        <div className="admin-page">
            <div className="admin-page__header animate-slide-up">
                <h1 className="admin-page__title">⚙️ Administración</h1>
                <p className="admin-page__subtitle">Panel de gestión del edificio</p>
            </div>

            {/* Pending Requests Notification (Persistent) */}
            {pendingRequests.length > 0 && (
                <Card padding="md" variant="warm" className="admin-page__pending-section animate-slide-up" style={{ animationDelay: '120ms', marginBottom: '2rem', border: '2px solid var(--color-warning-400)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: '1rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>⚠️</span>
                        <h2 style={{ fontSize: 'var(--font-size-lg)', fontWeight: 'bold', margin: 0 }}>Peticiones de Cambio de Datos ({pendingRequests.length})</h2>
                    </div>
                    <div className="admin-page__table-wrapper">
                        <table className="admin-page__table">
                            <thead>
                                <tr>
                                    <th>Residente</th>
                                    <th>Piso/Depto</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingRequests.map((u) => (
                                    <tr key={u.id}>
                                        <td className="admin-page__user-name">{u.fullName}</td>
                                        <td>{u.floor}-{u.apartment}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <Button size="sm" variant="primary" onClick={() => handleEditPermission(u.id, 'granted')}>Aprobar</Button>
                                                <Button size="sm" variant="danger" onClick={() => handleEditPermission(u.id, 'none')}>Rechazar</Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

            {/* Section tabs */}
            <div className="admin-page__section-tabs animate-slide-up" style={{ animationDelay: '100ms' }}>
                <button
                    className={`admin-page__section-tab ${activeSection === 'reservations' ? 'admin-page__section-tab--active' : ''}`}
                    onClick={() => setActiveSection('reservations')}
                >
                    Reservas
                </button>
                <button
                    className={`admin-page__section-tab ${activeSection === 'users' ? 'admin-page__section-tab--active' : ''}`}
                    onClick={() => setActiveSection('users')}
                >
                    Usuarios
                </button>
                <button
                    className={`admin-page__section-tab ${activeSection === 'reports' ? 'admin-page__section-tab--active' : ''}`}
                    onClick={() => setActiveSection('reports')}
                >
                    📋 Reportes
                </button>
            </div>

            {/* ==================== RESERVATIONS TAB ==================== */}
            {activeSection === 'reservations' && (
                <>
                    <Card padding="md" className="admin-page__filters animate-slide-up" style={{ animationDelay: '150ms' }}>
                        <div className="admin-page__filter-group">
                            <label className="admin-page__filter-label">Espacio:</label>
                            <div className="admin-page__filter-btns">
                                {(['all', 'pool', 'quincho'] as const).map((v) => (
                                    <button key={v}
                                        className={`admin-page__filter-btn ${filterSpace === v ? 'admin-page__filter-btn--active' : ''}`}
                                        onClick={() => setFilterSpace(v)}
                                    >
                                        {v === 'all' ? 'Todos' : v === 'pool' ? '🏊‍♀️ Piscina' : '🔥 Quincho'}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="admin-page__filter-group">
                            <label className="admin-page__filter-label">Estado:</label>
                            <div className="admin-page__filter-btns">
                                {(['all', 'active', 'completed', 'cancelled'] as const).map((v) => (
                                    <button key={v}
                                        className={`admin-page__filter-btn ${filterStatus === v ? 'admin-page__filter-btn--active' : ''}`}
                                        onClick={() => setFilterStatus(v)}
                                    >
                                        {v === 'all' ? 'Todos' : STATUS_BADGE[v].label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </Card>

                    <Card padding="sm" className="admin-page__table-card animate-slide-up" style={{ animationDelay: '200ms' }}>
                        <div className="admin-page__table-wrapper">
                            <table className="admin-page__table">
                                <thead>
                                    <tr>
                                        <th>Espacio</th>
                                        <th>Residente</th>
                                        <th>Piso/Depto</th>
                                        <th>Fecha</th>
                                        <th>Horario</th>
                                        <th>Estado</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredReservations.map((r) => {
                                        const statusInfo = STATUS_BADGE[r.status];
                                        return (
                                            <tr key={r.id}>
                                                <td>
                                                    <span className="admin-page__space-cell">
                                                        {r.spaceType === 'pool' ? '🏊‍♀️' : '🔥'}
                                                        {r.spaceType === 'pool' ? 'Piscina' : 'Quincho'}
                                                    </span>
                                                </td>
                                                <td>{r.userName || '—'}</td>
                                                <td>{r.userFloor ? `${r.userFloor}-${r.userApartment}` : '—'}</td>
                                                <td>{format(new Date(r.startTime), 'd MMM yyyy', { locale: es })}</td>
                                                <td>{format(new Date(r.startTime), 'HH:mm')} - {format(new Date(r.endTime), 'HH:mm')}</td>
                                                <td>
                                                    <Badge variant={r.status === 'active' && new Date(r.endTime) < new Date() ? 'default' : statusInfo.variant} size="sm">
                                                        {r.status === 'active'
                                                            ? (new Date(r.endTime) < new Date() ? 'Completada' : (r.checkinAt ? 'Ocupado' : 'Disponible'))
                                                            : statusInfo.label}
                                                    </Badge>
                                                </td>
                                                <td>
                                                    {r.status === 'active' && new Date(r.endTime) >= new Date() && (
                                                        <Button size="sm" variant="danger" onClick={() => handleCancel(r.id)}>
                                                            Cancelar
                                                        </Button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        {filteredReservations.length === 0 && (
                            <div className="admin-page__no-data">No hay reservas con estos filtros</div>
                        )}
                    </Card>
                </>
            )}

            {/* ==================== USERS TAB ==================== */}
            {activeSection === 'users' && (
                <Card padding="sm" className="admin-page__table-card animate-slide-up" style={{ animationDelay: '150ms' }}>
                    <div className="admin-page__table-wrapper">
                        {loadingUsers ? <p style={{ padding: '1rem', textAlign: 'center' }}>Cargando usuarios reales...</p> : (
                            <table className="admin-page__table">
                                <thead>
                                    <tr>
                                        <th>Nombre</th>
                                        <th>Piso/Depto</th>
                                        <th>Rol</th>
                                        <th>Permiso Edición Perfil</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((u) => (
                                        <tr key={u.id}>
                                            <td className="admin-page__user-name">{u.fullName}</td>
                                            <td>{u.floor}-{u.apartment}</td>
                                            <td>
                                                <Badge variant={u.role === 'admin' ? 'primary' : 'default'} size="sm">
                                                    {u.role === 'admin' ? 'Admin' : 'Residente'}
                                                </Badge>
                                            </td>
                                            <td>
                                                {u.editStatus === 'pending' && <Badge variant="warning" size="sm">Solicita Permiso</Badge>}
                                                {u.editStatus === 'granted' && <Badge variant="success" size="sm">Habilitado</Badge>}
                                                {(!u.editStatus || u.editStatus === 'none') && <span style={{ color: '#aaa', fontSize: '0.8rem' }}>Bloqueado</span>}
                                            </td>
                                            <td>
                                                {u.editStatus === 'pending' && (
                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                        <Button size="sm" variant="primary" onClick={() => handleEditPermission(u.id, 'granted')}>Aprobar</Button>
                                                        <Button size="sm" variant="danger" onClick={() => handleEditPermission(u.id, 'none')}>Rechazar</Button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {users.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', padding: '1rem' }}>No hay usuarios</td></tr>}
                                </tbody>
                            </table>
                        )}
                    </div>
                </Card>
            )}

            {/* ==================== REPORTS TAB ==================== */}
            {activeSection === 'reports' && (
                <>
                    {/* Month / Year selector */}
                    <Card padding="md" className="admin-page__filters animate-slide-up" style={{ animationDelay: '150ms' }}>
                        <div className="admin-page__report-controls">
                            <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                                <Select
                                    label="Mes"
                                    value={reportMonth}
                                    onChange={(e) => setReportMonth(Number(e.target.value))}
                                    options={monthOptions}
                                />
                                <Select
                                    label="Año"
                                    value={reportYear}
                                    onChange={(e) => setReportYear(Number(e.target.value))}
                                    options={[2025, 2026, 2027].map(y => ({ value: String(y), label: String(y) }))}
                                />
                                <Select
                                    label="Espacio"
                                    value={reportSpace}
                                    onChange={(e) => setReportSpace(e.target.value as 'all' | 'pool' | 'quincho')}
                                    options={[
                                        { value: 'all', label: 'Todos' },
                                        { value: 'pool', label: '🏊‍♀️ Piscina' },
                                        { value: 'quincho', label: '🔥 Quincho' }
                                    ]}
                                />
                            </div>
                            <div className="admin-page__report-actions">
                                <Button variant="primary" onClick={handlePrint}>
                                    🖨️ Imprimir / PDF
                                </Button>
                                <Button variant="outline" onClick={handleDownloadCSV}>
                                    📥 Descargar CSV
                                </Button>
                            </div>
                        </div>
                    </Card>

                    {/* Report stats */}
                    <div className="admin-page__report-stats animate-slide-up" style={{ animationDelay: '200ms' }}>
                        <Card variant="warm" padding="md" className="admin-page__report-stat">
                            <div className="admin-page__report-stat-value">{report.totalReservations}</div>
                            <div className="admin-page__report-stat-label">Total Reservas</div>
                        </Card>
                        <Card padding="md" className="admin-page__report-stat">
                            <div className="admin-page__report-stat-value">{report.totalPool}</div>
                            <div className="admin-page__report-stat-label">🏊‍♀️ Piscina</div>
                        </Card>
                        <Card padding="md" className="admin-page__report-stat">
                            <div className="admin-page__report-stat-value">{report.totalQuincho}</div>
                            <div className="admin-page__report-stat-label">🔥 Quincho</div>
                        </Card>
                    </div>

                    {/* Report preview table */}
                    <Card padding="sm" className="admin-page__table-card animate-slide-up" style={{ animationDelay: '250ms' }}>
                        <div className="admin-page__report-title">
                            <h3>📋 Reporte — <span style={{ textTransform: 'capitalize' }}>{report.monthLabel}</span></h3>
                            <Badge variant="default" size="sm">Generado: {report.generatedAt}</Badge>
                        </div>
                        <div className="admin-page__table-wrapper">
                            <table className="admin-page__table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Nombre</th>
                                        <th>Unidad</th>
                                        <th>Espacio</th>
                                        <th>Fecha</th>
                                        <th>Horario</th>
                                        <th>Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {report.rows.map((r, i) => (
                                        <tr key={i}>
                                            <td>{i + 1}</td>
                                            <td className="admin-page__user-name">{r.residentName}</td>
                                            <td>{r.unit}</td>
                                            <td>{r.spaceType}</td>
                                            <td style={{ textTransform: 'capitalize' }}>{r.date}</td>
                                            <td>{r.schedule}</td>
                                            <td>{r.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {report.rows.length === 0 && (
                            <div className="admin-page__no-data">Sin reservas en este período</div>
                        )}
                    </Card>
                </>
            )}
        </div>
    );
};
