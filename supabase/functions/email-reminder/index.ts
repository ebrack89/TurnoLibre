import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.39.3";
import nodemailer from "npm:nodemailer";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const GMAIL_SMTP_USER = "laspiedras297@gmail.com";
const GMAIL_SMTP_PASSWORD = "sichuwdcbakjdzdt";


const MESSAGE_HTML = `
<h2>NOTIFICACIÓN AUTOMÁTICA: Próxima reserva de instalaciones</h2>
<p>Se le informa que cuenta con una reserva activa para el sector de <strong>QUINCHO</strong>.</p>
<p><strong>Cancelaciones:</strong> En caso de no asistir, por favor realice la cancelación correspondiente para habilitar el cupo a la comunidad.</p>
<p><strong>Mantenimiento:</strong> Es responsabilidad del usuario dejar las instalaciones limpias y ordenadas tras su utilización.</p>
<p>Agradecemos su colaboración para una mejor convivencia.</p>
`;

// Convert UTC dates to America/Argentina/Buenos_Aires for accurate logic
function getArgentineDate(dateStr: string | Date | number): Date {
    const d = new Date(dateStr);
    const offset = d.getTimezoneOffset();
    const argOffset = 180; // UTC-3 = 180 mins
    // Since node/deno environments usually run in UTC, we adjust the hours directly to represent Argentine local time for comparison.
    return new Date(d.getTime() + (d.getTimezoneOffset() - 180) * 60 * 1000);
}

function shouldSendReminder(reservationStartTimeUTC: string, nowUTC: Date): boolean {
    const start = new Date(reservationStartTimeUTC);
    if (start.getTime() < nowUTC.getTime()) {
        return false; // Reservation is in the past
    }

    // Convert to Argentine Time representation for 10:00 and 19:00 checks
    const startArg = getArgentineDate(start);
    const nowArg = getArgentineDate(nowUTC);

    // We only care about the hour string (e.g. 10 or 19) for the rules
    const startHour = startArg.getHours();

    const diffMs = start.getTime() - nowUTC.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    // RULE 1: If reservation is at 10:00 AM, send at 23:59 day before (practically, right around 00:00 AM).
    // In terms of hours: if reservation is at 10:00, and we are within 11 hours (i.e. between 23:00 previous day and 10:00 day of).
    if (startHour === 10) {
        // Technically, "23:59 the day before" means between 10 to 11 hours prior.
        // We will trigger if we are between 0 and 11 hours before the event.
        if (diffHours <= 11) {
            return true;
        }
    }

    // RULE 2: If reservation is at 19:00 PM, send at 09:00 AM the same day.
    // That means 10 hours before the event.
    if (startHour === 19) {
        if (diffHours <= 10) {
            return true;
        }
    }

    // RULE 3: Last-minute bookings (diff is already less than 10 hours for e.g. 19:00, or they booked within hours of exactly start time)
    // Send 1 hour prior. 
    // Actually, if diffHours <= 1 (meaning it's 1 hour or less until the event), we definitely send it.
    if (diffHours <= 1.5) {
        return true;
    }

    // Default: if it doesn't match the triggers above, wait.
    return false;
}

Deno.serve(async (req: Request) => {
    const debugLogs: string[] = [];
    const log = (msg: string) => { console.log(msg); debugLogs.push(msg); };
    const err = (msg: string) => { console.error(msg); debugLogs.push("ERROR: " + msg); };

    log(`[${new Date().toISOString()}] 🔍 Evaluating Quincho Temporal Rules...`);

    const nowUTC = new Date();

    try {
        const { data: reservations, error: resError } = await supabase
            .from('reservations')
            .select(`
                id, 
                user_id, 
                start_time,
                reminder_sent,
                profiles!user_id ( full_name, email )
            `)
            .eq('space_type', 'quincho')
            .eq('status', 'active')
            .is('reminder_sent', false)
            .gte('start_time', nowUTC.toISOString());

        if (resError) throw resError;

        if (!reservations || reservations.length === 0) {
            log(`[${new Date().toISOString()}] 😴 No eligible future reservations found.`);
            return new Response(JSON.stringify({ message: "No upcoming reservations", debug: debugLogs }), {
                headers: { "Content-Type": "application/json" }
            });
        }

        let processedCount = 0;

        for (const res of reservations) {
            if (!shouldSendReminder(res.start_time, nowUTC)) {
                continue;
            }

            processedCount++;
            const profile = Array.isArray(res.profiles) ? res.profiles[0] : res.profiles;

            if (!profile || !profile.email) {
                log(`   ⏭️ Skipping reservation ${res.id} - User has no email registered.`);
                continue;
            }

            const cleanEmail = profile.email;
            log(`   📨 Sending temporal email reminder to ${profile?.full_name} (${cleanEmail}) for reservation ${res.id} - StartTime: ${res.start_time}`);

            if (GMAIL_SMTP_USER && GMAIL_SMTP_PASSWORD) {
                try {
                    const transporter = nodemailer.createTransport({
                        host: 'smtp.gmail.com',
                        port: 465,
                        secure: true, // use TLS
                        auth: {
                            user: GMAIL_SMTP_USER,
                            pass: GMAIL_SMTP_PASSWORD
                        }
                    });

                    log("   ⏳ Dialing SMTP server...");
                    const info = await transporter.sendMail({
                        from: `"TurnoLibre" <${GMAIL_SMTP_USER}>`,
                        to: cleanEmail,
                        subject: 'Recordatorio de Reserva - Quincho',
                        html: MESSAGE_HTML,
                    });

                    log(`   ✅ Email sent via Gmail SMTP! Message ID: ${info.messageId}`);
                    await supabase.from('reservations').update({ reminder_sent: true }).eq('id', res.id);
                } catch (emailError: any) {
                    err(`❌ Failed to send Email to ${cleanEmail}: ${emailError.message}`);
                }
            } else {
                log(`   🛑 [DRY RUN] Would send Email exactly here to ${cleanEmail} (Missing GMAIL_SMTP_USER or GMAIL_SMTP_PASSWORD)`);
                await supabase.from('reservations').update({ reminder_sent: true }).eq('id', res.id);
            }
        }

        return new Response(JSON.stringify({ message: `Evaluation complete. Processed ${processedCount} out of ${reservations.length} reservations.`, debug: debugLogs }), {
            headers: { "Content-Type": "application/json" }
        });

    } catch (error: any) {
        err("❌ Critical error during processReminders: " + error.message);
        return new Response(JSON.stringify({ error: error.message, debug: debugLogs }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
});
