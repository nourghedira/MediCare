
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Stethoscope,
    CalendarDays,
    ClipboardList,
    HeartPulse
} from 'lucide-react';

function Sidebar() {
    const liens = [
        {
            nom: 'Dashboard',
            chemin: '/admin/dashboard',
            icone: LayoutDashboard
        },
        {
            nom: 'Patients',
            chemin: '/admin/patients',
            icone: Users
        },
        {
            nom: 'Médecins',
            chemin: '/admin/medecins',
            icone: Stethoscope
        },
        {
            nom: 'Rendez-vous',
            chemin: '/admin/rendez-vous',
            icone: CalendarDays
        },
        {
            nom: 'Consultations',
            chemin: '/admin/consultations',
            icone: ClipboardList
        }
    ];

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <HeartPulse size={28} />
                <h2>MediCare</h2>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-title">MENU PRINCIPAL</p>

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

export default Sidebar;
