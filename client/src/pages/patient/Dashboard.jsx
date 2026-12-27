
import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import {
    CalendarDays,
    Clock,
    CheckCircle,
    Stethoscope,
    ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import api from '../../services/api';

// Formater la date pour l'affichage
const formaterDate = (date) => {
    if (!date) return 'Date inconnue';

    return new Date(date).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
};

// Vérifier si un rendez-vous est encore à venir
const estFutur = (rendezVous) => {
    const date = new Date(rendezVous.date);

    if (Number.isNaN(date.getTime())) return false;

    const [heures, minutes] = rendezVous.heure.split(':');

    date.setHours(Number(heures), Number(minutes), 0, 0);

    return date > new Date();
};

function Dashboard() {
    const user = useSelector((state) => state.auth.user);
    const navigate = useNavigate();

    const [rendezVous, setRendezVous] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState('');

    // Récupérer les rendez-vous du patient connecté
    const chargerRendezVous = useCallback(async () => {
        try {
            setErreur('');

            const response = await api.get(
                '/rendez-vous/mes-rendez-vous'
            );

            setRendezVous(response.data.rendezVous || []);
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de charger vos rendez-vous.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        chargerRendezVous();
    }, [chargerRendezVous]);

    // Calcul des statistiques
    const totalRendezVous = rendezVous.length;

    const rendezVousEnAttente = rendezVous.filter(
        (rdv) => rdv.statut === 'En attente'
    ).length;

    const rendezVousConfirmes = rendezVous.filter(
        (rdv) => rdv.statut === 'Confirmé'
    ).length;

    // Prochains rendez-vous : futurs, non annulés et non terminés
    const prochainsRendezVous = rendezVous
        .filter(
            (rdv) =>
                ['En attente', 'Confirmé'].includes(rdv.statut) &&
                estFutur(rdv)
        )
        .sort((a, b) => {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);

            const [heureA, minuteA] = a.heure.split(':');
            const [heureB, minuteB] = b.heure.split(':');

            dateA.setHours(Number(heureA), Number(minuteA));
            dateB.setHours(Number(heureB), Number(minuteB));

            return dateA - dateB;
        })
        .slice(0, 3);

    return (
        <div className="patient-dashboard">

            <div className="patient-welcome">
                <div>
                    <h1>Bienvenue {user?.nom || 'Patient'} !</h1>
                    <p>
                        Retrouvez toutes vos informations médicales
                        et gérez facilement vos rendez-vous.
                    </p>
                </div>

                <button
                    className="patient-appointment-button"
                    onClick={() => navigate('/patient/rendez-vous')}
                >
                    <CalendarDays size={18} />
                    Prendre un rendez-vous
                </button>
            </div>

            {erreur && (
                <div className="patients-alert">
                    {erreur}
                    <button onClick={chargerRendezVous}>
                        Réessayer
                    </button>
                </div>
            )}

            <div className="patient-statistics">

                <div className="patient-stat-card">
                    <div className="patient-stat-icon blue">
                        <CalendarDays size={25} />
                    </div>

                    <div>
                        <p>Total des rendez-vous</p>
                        <h2>{loading ? '...' : totalRendezVous}</h2>
                    </div>
                </div>

                <div className="patient-stat-card">
                    <div className="patient-stat-icon orange">
                        <Clock size={25} />
                    </div>

                    <div>
                        <p>En attente</p>
                        <h2>{loading ? '...' : rendezVousEnAttente}</h2>
                    </div>
                </div>

                <div className="patient-stat-card">
                    <div className="patient-stat-icon green">
                        <CheckCircle size={25} />
                    </div>

                    <div>
                        <p>Confirmés</p>
                        <h2>{loading ? '...' : rendezVousConfirmes}</h2>
                    </div>
                </div>

            </div>

            <div className="patient-appointments-section">

                <div className="patient-section-header">
                    <div>
                        <h2>Mes prochains rendez-vous</h2>
                        <p>Suivez vos prochains rendez-vous médicaux.</p>
                    </div>

                    <button
                        onClick={() => navigate('/patient/rendez-vous')}
                    >
                        Voir tout
                        <ArrowRight size={17} />
                    </button>
                </div>

                {loading ? (
                    <div className="patient-empty-state">
                        <p>Chargement de vos rendez-vous...</p>
                    </div>
                ) : prochainsRendezVous.length === 0 ? (
                    <div className="patient-empty-state">
                        <Stethoscope size={38} />
                        <h3>Aucun rendez-vous à venir</h3>
                        <p>
                            Vous n'avez pas encore de rendez-vous à venir.
                            Prenez un rendez-vous avec un médecin.
                        </p>
                    </div>
                ) : (
                    <div className="patient-upcoming-list">
                        {prochainsRendezVous.map((rdv) => (
                            <div
                                className="patient-upcoming-card"
                                key={rdv._id}
                            >
                                <div className="patient-upcoming-icon">
                                    <Stethoscope size={22} />
                                </div>

                                <div className="patient-upcoming-info">
                                    <h3>
                                        Dr. {rdv.medecin?.nom || 'Médecin'}
                                    </h3>

                                    <p>
                                        {rdv.medecin?.specialite ||
                                            'Spécialité non renseignée'}
                                    </p>

                                    <span>
                                        {rdv.motif || 'Consultation médicale'}
                                    </span>
                                </div>

                                <div className="patient-upcoming-date">
                                    <strong>
                                        {formaterDate(rdv.date)}
                                    </strong>
                                    <span>{rdv.heure}</span>

                                    <small className={
                                        rdv.statut === 'Confirmé'
                                            ? 'confirmed'
                                            : 'pending'
                                    }>
                                        {rdv.statut}
                                    </small>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>

        </div>
    );
}

export default Dashboard;
