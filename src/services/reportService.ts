/* ==========================================================================
   TurnoLibre — Report Service
   Generates monthly reservation reports
   ========================================================================== */

import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { es } from 'date-fns/locale';
import { Reservation } from '../lib/database.types';

export interface ReportRow {
  residentName: string;
  unit: string;
  spaceType: string;
  date: string;
  schedule: string;
  status: string;
}

export interface MonthlyReport {
  monthLabel: string;
  generatedAt: string;
  totalReservations: number;
  totalPool: number;
  totalQuincho: number;
  rows: ReportRow[];
}

/**
 * Filters reservations for a given month/year and maps them
 * into a flat report structure with name, unit, and schedules.
 */
export function generateMonthlyReport(
  reservations: Reservation[],
  year: number,
  month: number,
  spaceType: 'all' | 'pool' | 'quincho' = 'all'
): MonthlyReport {
  const refDate = new Date(year, month, 1);
  const interval = {
    start: startOfMonth(refDate),
    end: endOfMonth(refDate),
  };

  const monthReservations = reservations
    .filter((r) =>
      isWithinInterval(new Date(r.startTime), interval) &&
      (spaceType === 'all' || r.spaceType === spaceType)
    )
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const statusLabels: Record<string, string> = {
    active: 'Activa',
    completed: 'Completada',
    cancelled: 'Cancelada',
  };

  const now = new Date();

  const getRowStatus = (r: Reservation) => {
    if (r.status === 'active' && new Date(r.endTime) < now) {
      return statusLabels['completed'];
    }
    return statusLabels[r.status] || r.status;
  };

  const rows: ReportRow[] = monthReservations.map((r) => ({
    residentName: r.userName || '—',
    unit: r.userFloor != null ? `Piso ${r.userFloor} - Depto ${r.userApartment}` : '—',
    spaceType: r.spaceType === 'pool' ? 'Piscina' : 'Quincho',
    date: format(new Date(r.startTime), "EEEE d 'de' MMMM", { locale: es }),
    schedule: `${format(new Date(r.startTime), 'HH:mm')} — ${format(new Date(r.endTime), 'HH:mm')}`,
    status: getRowStatus(r),
  }));

  return {
    monthLabel: format(refDate, 'MMMM yyyy', { locale: es }),
    generatedAt: format(new Date(), "d 'de' MMMM yyyy, HH:mm", { locale: es }),
    totalReservations: rows.length,
    totalPool: rows.filter((r) => r.spaceType === 'Piscina').length,
    totalQuincho: rows.filter((r) => r.spaceType === 'Quincho').length,
    rows,
  };
}

/**
 * Builds a printable HTML string from the report data.
 * Opens a new window and triggers print.
 */
export function printMonthlyReport(report: MonthlyReport): void {
  const html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Reporte Mensual — ${report.monthLabel}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', Arial, sans-serif; padding: 40px; color: #1a1814; }
    h1 { font-size: 22px; margin-bottom: 4px; }
    .subtitle { color: #6b6456; font-size: 14px; margin-bottom: 24px; }
    .stats { display: flex; gap: 24px; margin-bottom: 24px; }
    .stat { background: #fef3c7; padding: 12px 20px; border-radius: 8px; text-align: center; }
    .stat-value { font-size: 24px; font-weight: 700; }
    .stat-label { font-size: 12px; color: #6b6456; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #2d2a22; color: #fff; padding: 10px 12px; text-align: left; font-weight: 600; }
    td { padding: 8px 12px; border-bottom: 1px solid #e8e4dc; }
    tr:nth-child(even) td { background: #faf9f7; }
    .footer { margin-top: 32px; font-size: 11px; color: #8c8474; text-align: right; }
    @media print {
      body { padding: 20px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <h1>📋 Reporte de Reservas — ${report.monthLabel}</h1>
  <p class="subtitle">Generado: ${report.generatedAt}</p>

  <div class="stats">
    <div class="stat">
      <div class="stat-value">${report.totalReservations}</div>
      <div class="stat-label">Total Reservas</div>
    </div>
    <div class="stat">
      <div class="stat-value">${report.totalPool}</div>
      <div class="stat-label">Piscina</div>
    </div>
    <div class="stat">
      <div class="stat-value">${report.totalQuincho}</div>
      <div class="stat-label">Quincho</div>
    </div>
  </div>

  <table>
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
      ${report.rows.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${r.residentName}</td>
          <td>${r.unit}</td>
          <td>${r.spaceType}</td>
          <td style="text-transform:capitalize">${r.date}</td>
          <td>${r.schedule}</td>
          <td>${r.status}</td>
        </tr>
      `).join('')}
      ${report.rows.length === 0 ? '<tr><td colspan="7" style="text-align:center;padding:32px;color:#8c8474;">Sin reservas en este período</td></tr>' : ''}
    </tbody>
  </table>

  <p class="footer">TurnoLibre — Sistema de Reserva de Turnos</p>
</body>
</html>`;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 300);
  }
}

/**
 * Generates a CSV string from the report for download.
 */
export function downloadReportCSV(report: MonthlyReport): void {
  const header = 'Nombre,Unidad,Espacio,Fecha,Horario,Estado';
  const csvRows = report.rows.map((r) =>
    [r.residentName, r.unit, r.spaceType, r.date, r.schedule, r.status]
      .map((v) => `"${v}"`)
      .join(',')
  );
  const csv = [header, ...csvRows].join('\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `reporte_reservas_${report.monthLabel.replace(' ', '_')}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
