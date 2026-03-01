import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '..', '.env');
dotenv.config({ path: envPath });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

console.log('Using URL:', SUPABASE_URL);

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function debug() {
    const now = new Date();
    const tStart = new Date(now.getTime() + (9.5 * 60 * 60 * 1000));
    const tEnd = new Date(now.getTime() + (10.5 * 60 * 60 * 1000));

    console.log('Now: ', now.toISOString());
    console.log('Search Window: ', tStart.toISOString(), ' to ', tEnd.toISOString());

    const { data: res, error } = await supabase
        .from('reservations')
        .select(`
            id, 
            user_id, 
            start_time,
            profiles:user_id ( full_name, whatsapp )
        `)
        .eq('space_type', 'quincho')
        .eq('status', 'active');

    if (error) console.error('Query error:', error);

    console.log('Found ', res?.length, ' reservations');
    res?.forEach(r => {
        const isMatch = r.start_time >= tStart.toISOString() && r.start_time <= tEnd.toISOString();
        const profile = Array.isArray(r.profiles) ? r.profiles[0] : r.profiles;
        console.log(`- ${r.id} at ${r.start_time} | Match: ${isMatch} | Phone: ${profile?.whatsapp}`);
    });
}
debug();
