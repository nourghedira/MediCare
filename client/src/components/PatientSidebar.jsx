
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Stethoscope,
    CalendarDays,
    ClipboardList,
    UserCircle,
    HeartPulse
} from 'lucide-react';

function PatientSidebar() {
    const liens = [
        {
            nom: 'Dashboard',
            chemin: '/patient/dashboard',
            icone: LayoutDashboard
        },
        {
            nom: 'Médecins',
            chemin: '/patient/medecins',
            icone: Stethoscope
        },
        {
            nom: 'Mes rendez-vous',
            chemin: '/patient/rendez-vous',
            icone: CalendarDays
        },
        {
            nom: 'Mes consultations',
            chemin: '/patient/consultations',
            icone: ClipboardList
        },
        {
            nom: 'Mon profil',
            chemin: '/patient/profil',
            icone: UserCircle
        }
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <HeartPulse size={28} />
                <h2>MediCare</h2>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-title">ESPACE PATIENT</p>

                <nav className="sidebar-nav">
                    {liens.map((lien) => {
                        const Icone = lien.icone;

                        return (
                            <NavLink
                                key={lien.chemin}
                                to={lien.chemin}
                                className={({ isActive }) =>
                                    isActive
                                        ? 'sidebar-link active'
                                        : 'sidebar-link'
                                }
                            >
                                <Icone size={20} />
                                <span>{lien.nom}</span>
                            </NavLink>
                        );
                    })}
                </nav>
            </div>
        </aside>
    );
}

export default PatientSidebar;
