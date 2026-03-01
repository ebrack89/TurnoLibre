
import twilio from 'twilio';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_WHATSAPP_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER;

const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

const MESSAGE = `NOTIFICACIÓN AUTOMÁTICA: Próxima reserva de instalaciones

Se le informa que cuenta con una reserva activa para el sector de QUINCHO.

Cancelaciones: En caso de no asistir, por favor realice la cancelación correspondiente para habilitar el cupo a la comunidad.

Mantenimiento: Es responsabilidad del usuario dejar las instalaciones limpias y ordenadas tras su utilización.

Agradecemos su colaboración para una mejor convivencia.`;

// User's number from the recent screenshot
const TEST_NUMBER = 'whatsapp:+5493816619724';

console.log("📨 Sending test message to:", TEST_NUMBER);

client.messages.create({
    body: MESSAGE,
    from: TWILIO_WHATSAPP_NUMBER,
    to: TEST_NUMBER
})
    .then(message => console.log("✅ SUCCESS! Message SID:", message.sid))
    .catch(err => console.error("❌ FAILED:", err.message));
