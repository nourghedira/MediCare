
import { useEffect, useState } from 'react';
import {
    Users,
    Stethoscope,
    CalendarDays,
    RefreshCw
} from 'lucide-react';

import api from '../../services/api';

function Dashboard() {
    const [statistiques, setStatistiques] = useState({
        nombrePatients: 0,
        nombreMedecins: 0,
        rendezVousJour: 0
    });

    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState('');

    const chargerStatistiques = async () => {
        try {
            setErreur('');

            const response = await api.get('/statistiques');

            setStatistiques({
                nombrePatients: response.data.nombrePatients,
                nombreMedecins: response.data.nombreMedecins,
                rendezVousJour: response.data.rendezVousJour
            });
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de charger les statistiques.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        chargerStatistiques();
    }, []);

    const cartes = [
        {
            titre: 'Total Patients',
            valeur: statistiques.nombrePatients,
            icone: Users,
            couleur: 'blue'
        },
        {
            titre: 'Total Médecins',
            valeur: statistiques.nombreMedecins,
            icone: Stethoscope,
            couleur: 'green'
        },
        {
            titre: "Rendez-vous aujourd'hui",
            valeur: statistiques.rendezVousJour,
            icone: CalendarDays,
            couleur: 'orange'
        }
    ];

    return (
        <div className="dashboard-page">
            <div className="dashboard-heading">
                <div>
                    <h1>Dashboard</h1>
                    <p>Vue générale de votre cabinet médical.</p>
                </div>

                <button
                    className="refresh-button"
                    onClick={chargerStatistiques}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Actualiser
                </button>
            </div>

            {erreur && (
                <div className="dashboard-error">
                    {erreur}
                </div>
            )}

            <div className="statistics-grid">
                {cartes.map((carte) => {
                    const Icone = carte.icone;

                    return (
                        <div
                            className="stat-card"
                            key={carte.titre}
                        >
                            <div className={`stat-icon ${carte.couleur}`}>
                                <Icone size={25} />
                            </div>

                            <div className="stat-info">
                                <p>{carte.titre}</p>

                                <h2>
                                    {loading
                                        ? '...'
                                        : carte.valeur ?? 0}
                                </h2>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default Dashboard;
