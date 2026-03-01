// whatsapp-reminder.js
import { createClient } from '@supabase/supabase-js';
import twilio from 'twilio';
import cron from 'node-cron';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load variables relative to the script location
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

console.log("🚀 Starting TurnoLibre WhatsApp Reminder Service...");

// --- Configuration ---
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_WHATSAPP_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER; // e.g., 'whatsapp:+14155238886'

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error("❌ ERROR: Missing Supabase credentials in .env");
    console.error("Make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set.");
    process.exit(1);
}

if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_WHATSAPP_NUMBER) {
    console.warn("⚠️ WARNING: Missing Twilio credentials. Script will run in DRY-RUN mode (no messages will be sent).");
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const twilioClient = TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN
    ? twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
    : null;

// The message template exactly as requested
const MESSAGE_TEMPLATE = `NOTIFICACIÓN AUTOMÁTICA: Próxima reserva de instalaciones

Se le informa que cuenta con una reserva activa para el sector de QUINCHO.

Cancelaciones: En caso de no asistir, por favor realice la cancelación correspondiente para habilitar el cupo a la comunidad.

Mantenimiento: Es responsabilidad del usuario dejar las instalaciones limpias y ordenadas tras su utilización.

Agradecemos su colaboración para una mejor convivencia.`;


/**
 * Core function to check and send reminders
 */
async function processReminders() {
    console.log(`[${new Date().toISOString()}] 🔍 Checking for upcoming Quincho reservations...`);

    // We want reservations starting between 9.5 and 10.5 hours from now
    const now = new Date();
    const targetStart = new Date(now.getTime() + (9.5 * 60 * 60 * 1000));
    const targetEnd = new Date(now.getTime() + (10.5 * 60 * 60 * 1000));

    try {
        // 1. Fetch upcoming active quincho reservations
        const { data: reservations, error: resError } = await supabase
            .from('reservations')
            .select(`
                id, 
                user_id, 
                start_time,
                profiles!user_id ( full_name, whatsapp )
            `)
            .eq('space_type', 'quincho')
            .eq('status', 'active')
            .gte('start_time', targetStart.toISOString())
            .lte('start_time', targetEnd.toISOString());

        if (resError) throw resError;

        if (!reservations || reservations.length === 0) {
            console.log(`[${new Date().toISOString()}] 😴 No upcoming reservations found in the target window.`);
            return;
        }

        console.log(`[${new Date().toISOString()}] 📋 Found ${reservations.length} reservation(s) in the 10-hour window.`);

        // 2. Process each reservation
        for (const res of reservations) {
            // Because we used an inner join alias `profiles!user_id`, we expect it to be an object or array. 
            // Depending on your Supabase relationship map, it might be an array or single object.
            const profile = Array.isArray(res.profiles) ? res.profiles[0] : res.profiles;

            if (!profile || !profile.whatsapp) {
                console.log(`   ⏭️ Skipping reservation ${res.id} - User ${profile?.full_name || res.user_id} has no WhatsApp registered.`);
                continue;
            }

            const cleanPhone = formatPhoneNumber(profile.whatsapp);

            console.log(`   📨 Sending reminder to ${profile.full_name} (${cleanPhone}) for reservation ${res.id}`);

            if (twilioClient) {
                try {
                    const message = await twilioClient.messages.create({
                        body: MESSAGE_TEMPLATE,
                        from: TWILIO_WHATSAPP_NUMBER,
                        to: `whatsapp:${cleanPhone}`
                    });
                    console.log(`   ✅ Message sent! Twilio SID: ${message.sid}`);

                    // Optional: Mark as sent in DB to prevent duplicates if you ran the cron more frequently
                    // await supabase.from('reservations').update({ reminder_sent: true }).eq('id', res.id);

                } catch (twError) {
                    console.error(`   ❌ Failed to send WhatsApp to ${cleanPhone}:`, twError.message);
                }
            } else {
                console.log(`   🛑 [DRY RUN] Would send WhatsApp exactly here to ${cleanPhone}`);
            }
        }

    } catch (error) {
        console.error("❌ Critical error during processReminders:", error);
    }
}

/**
 * Format local Argentine numbers or other formats into E.164 required by Twilio
 */
function formatPhoneNumber(phone) {
    // Basic cleanup: remove spaces, dashes, parentheses, dots
    let cleaned = phone.replace(/[\s\-\(\)\.]/g, '');

    // If it starts with '+', just return it as is (Twilio likes E.164)
    if (cleaned.startsWith('+')) {
        return cleaned;
    }

    // If it starts with '549' and has 13 digits, just add +
    if (cleaned.startsWith('549') && cleaned.length === 13) {
        return `+${cleaned}`;
    }

    // If it has 10 digits (Arg local), prepend +549
    if (cleaned.length === 10) {
        return `+549${cleaned}`;
    }

    // If it starts with '15' (Arg mobile prefix) and has 12 digits total
    if (cleaned.startsWith('15') && cleaned.length === 12) {
        return `+549${cleaned.substring(2)}`;
    }

    // Fallback: if it's just numbers, prepend +
    return `+${cleaned}`;
}

// --- Cron Schedule ---
// Run exactly at minute 0 past every hour: '0 * * * *'
console.log("🕒 Cron scheduled: '0 * * * *' (Every hour at minute 0)");
cron.schedule('0 * * * *', () => {
    processReminders();
});

// Run once immediately on startup just to test
processReminders();
