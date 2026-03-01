require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Faltan credenciales de Supabase en .env');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createProgrammer() {
    console.log('Creando usuario Programador...');
    const { data, error } = await supabase.auth.signUp({
        email: 'user@user.com',
        password: 'superuser',
        options: {
            data: {
                role: 'admin',
                full_name: 'Programador',
                floor: 'PB',
                apartment: '0'
            }
        }
    });

    if (error) {
        console.error('Error creando usuario:', error.message);
    } else {
        console.log('Usuario creado con éxito:', data.user?.email);
    }
}

createProgrammer();
