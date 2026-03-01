import twilio from 'twilio';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '..', '.env');
dotenv.config({ path: envPath });

console.log('--- Twilio Diagnostic ---');
console.log('Account SID:', process.env.TWILIO_ACCOUNT_SID);
// Log length of auth token to verify it's not empty/weird
console.log('Auth Token length:', process.env.TWILIO_AUTH_TOKEN?.length);

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

async function test() {
    try {
        console.log('Attempting to fetch account details...');
        const account = await client.api.v2010.accounts(process.env.TWILIO_ACCOUNT_SID).fetch();
        console.log('✅ Success! Account Name:', account.friendlyName);
        console.log('Account Status:', account.status);
    } catch (e) {
        console.error('❌ Twilio Error Details:');
        console.error('Message:', e.message);
        console.error('Code:', e.code);
        console.error('Status:', e.status);
    }
}
test();
