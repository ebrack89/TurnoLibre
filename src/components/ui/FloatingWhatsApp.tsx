import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { supabase } from '../../lib/supabaseClient';
import './FloatingWhatsApp.css';

export const FloatingWhatsApp: React.FC = () => {
    const { user } = useAuthStore();
    const isAdmin = user?.role === 'admin';
    const [adminWhatsapp, setAdminWhatsapp] = useState<string | null>(null);

    useEffect(() => {
        const fetchAdminWhatsapp = async () => {
            if (isAdmin) {
                setAdminWhatsapp(user?.whatsapp || null);
                return;
            }

            // For residents, fetch the admin's WhatsApp
            const { data } = await supabase
                .from('profiles')
                .select('whatsapp')
                .eq('role', 'admin')
                .limit(1)
                .single();

            if (data?.whatsapp) {
                setAdminWhatsapp(data.whatsapp);
            }
        };

        fetchAdminWhatsapp();
    }, [isAdmin, user?.whatsapp]);

    if (!adminWhatsapp) return null;

    const formattedNumber = adminWhatsapp.replace(/\D/g, '');

    return (
        <a
            href={`https://wa.me/${formattedNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="floating-whatsapp"
            title="Contactar al Administrador por WhatsApp"
        >
            <svg viewBox="0 0 32 32" className="floating-whatsapp__icon" fill="currentColor">
                <path d="M16.035 2.146C8.36 2.146 2.128 8.378 2.128 16.053c0 2.453.64 4.847 1.859 6.953L2 30l7.151-1.875c2.046 1.107 4.364 1.693 6.883 1.693 7.674 0 13.906-6.233 13.906-13.908s-6.232-13.908-13.906-13.908zm0 24.314c-2.071 0-4.102-.556-5.882-1.611l-.422-.25-4.367 1.146 1.166-4.256-.275-.436c-1.161-1.836-1.774-3.957-1.774-6.143 0-6.37 5.184-11.554 11.554-11.554 6.37 0 11.554 5.184 11.554 11.554 0 6.37-5.184 11.554-11.554 11.554zm6.337-8.667c-.347-.174-2.053-1.014-2.371-1.131-.318-.116-.549-.174-.781.174-.232.348-.897 1.131-1.099 1.363-.202.232-.405.26-.752.086-2.583-1.296-4.593-3.003-5.698-5.717-.116-.304.304-.268.974-1.617.116-.232.058-.435-.029-.609-.087-.174-.781-1.884-1.07-2.58-.283-.68-.57-.588-.781-.599-.193-.01-.424-.01-.655-.01s-.608.087-.926.435c-.318.348-1.215 1.188-1.215 2.898s1.244 3.362 1.417 3.594c.174.232 2.451 3.743 5.939 5.251.83.359 1.478.574 1.983.734.832.264 1.589.227 2.188.138.67-.099 2.053-.84 2.343-1.652.289-.812.289-1.507.202-1.652-.087-.145-.318-.232-.665-.406z" />
            </svg>
        </a>
    );
};
