
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    CalendarDays,
    Clock,
    Stethoscope,
    XCircle,
    CheckCircle,
    AlertCircle
} from 'lucide-react';

import api from '../../services/api';

const formaterDate = (date) => {
    if (!date) return 'Date inconnue';

    return new Date(date).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
};

const obtenirClasseStatut = (statut) => {
    switch (statut) {
        case 'Confirmé':
            return 'confirmed';

        case 'En attente':
            return 'pending';

        case 'Annulé':
            return 'cancelled';

        case 'Terminé':
            return 'completed';

        default:
            return '';
    }
};

function RendezVous() {
    const navigate = useNavigate();

    const [rendezVous, setRendezVous] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState('');
    const [message, setMessage] = useState('');
    const [annulationEnCours, setAnnulationEnCours] = useState(null);

    // Charger les rendez-vous du patient connecté
    const chargerRendezVous = useCallback(async () => {
        try {
            setErreur('');
            setLoading(true);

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

    // Annuler un rendez-vous
    const annulerRendezVous = async (id) => {
        const confirmation = window.confirm(
            'Voulez-vous vraiment annuler ce rendez-vous ?'
        );

        if (!confirmation) return;

        try {
            setAnnulationEnCours(id);
            setErreur('');
            setMessage('');

            const response = await api.patch(
                `/rendez-vous/mes-rendez-vous/${id}/annuler`
            );

            setMessage(
                response.data.message || 'Rendez-vous annulé.'
            );

            await chargerRendezVous();

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible d’annuler ce rendez-vous.'
            );
        } finally {
            setAnnulationEnCours(null);
        }
    };

    // Calcul des statistiques
    const total = rendezVous.length;

    const enAttente = rendezVous.filter(
        (rdv) => rdv.statut === 'En attente'
    ).length;

    const confirmes = rendezVous.filter(
        (rdv) => rdv.statut === 'Confirmé'
    ).length;

    const annules = rendezVous.filter(
        (rdv) => rdv.statut === 'Annulé'
    ).length;

    // Trier les rendez-vous par date décroissante
    const rendezVousTries = [...rendezVous].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
    );

    return (
        <div className="mes-rendez-vous-page">

            {/* En-tête */}
            <div className="mes-rendez-vous-header">

                <div>
                    <h1>Mes rendez-vous</h1>
                    <p>
                        Consultez et gérez vos rendez-vous médicaux.
                    </p>
                </div>

                <button
                    className="rendez-vous-book-button"
                    onClick={() => navigate('/patient/prendre-rendez-vous')}
                >
                    <CalendarDays size={17} />
                    Prendre un rendez-vous
                </button>

            </div>

            {/* Messages */}
            {erreur && (
                <div className="rendez-vous-alert error">
                    <AlertCircle size={18} />
                    {erreur}
                </div>
            )}

            {message && (
                <div className="rendez-vous-alert success">
                    <CheckCircle size={18} />
                    {message}
                </div>
            )}

            {/* Statistiques */}
            <div className="mes-rendez-vous-statistics">

                <div className="mes-rendez-vous-stat-card">
                    <div className="mes-rendez-vous-stat-icon blue">
                        <CalendarDays size={24} />
                    </div>

                    <div>
                        <p>Total des rendez-vous</p>
                        <h2>{loading ? '...' : total}</h2>
                    </div>
                </div>

                <div className="mes-rendez-vous-stat-card">
                    <div className="mes-rendez-vous-stat-icon orange">
                        <Clock size={24} />
                    </div>

                    <div>
                        <p>En attente</p>
                        <h2>{loading ? '...' : enAttente}</h2>
                    </div>
                </div>

                <div className="mes-rendez-vous-stat-card">
                    <div className="mes-rendez-vous-stat-icon green">
                        <CheckCircle size={24} />
                    </div>

                    <div>
                        <p>Confirmés</p>
                        <h2>{loading ? '...' : confirmes}</h2>
                    </div>
                </div>

                <div className="mes-rendez-vous-stat-card">
                    <div className="mes-rendez-vous-stat-icon red">
                        <XCircle size={24} />
                    </div>

                    <div>
                        <p>Annulés</p>
                        <h2>{loading ? '...' : annules}</h2>
                    </div>
                </div>

            </div>

            {/* Liste des rendez-vous */}
            <div className="mes-rendez-vous-list-container">

                <div className="mes-rendez-vous-list-header">
                    <div>
                        <h2>Historique de mes rendez-vous</h2>
                        <p>
                            Retrouvez toutes vos demandes de rendez-vous.
                        </p>
                    </div>
                </div>

                {loading ? (

                    <div className="mes-rendez-vous-empty">
                        <p>Chargement de vos rendez-vous...</p>
                    </div>

                ) : rendezVousTries.length === 0 ? (

                    <div className="mes-rendez-vous-empty">
                        <CalendarDays size={40} />

                        <h3>Aucun rendez-vous</h3>

                        <p>
                            Vous n'avez pas encore effectué de demande
                            de rendez-vous.
                        </p>
                    </div>

                ) : (

                    <div className="mes-rendez-vous-list">

                        {rendezVousTries.map((rdv) => (

                            <div
                                className="mes-rendez-vous-card"
                                key={rdv._id}
                            >

                                <div className="mes-rendez-vous-card-main">

                                    <div className="mes-rendez-vous-doctor-icon">
                                        <Stethoscope size={24} />
                                    </div>

                                    <div className="mes-rendez-vous-info">

                                        <h3>
                                            Dr. {rdv.medecin?.nom || 'Médecin'}
                                        </h3>

                                        <p>
                                            {rdv.medecin?.specialite ||
                                                'Spécialité non renseignée'}
                                        </p>

                                        <span>
                                            Motif : {rdv.motif ||
                                                'Non renseigné'}
                                        </span>

                                    </div>

                                    <div className="mes-rendez-vous-details">

                                        <div>
                                            <CalendarDays size={16} />
                                            {formaterDate(rdv.date)}
                                        </div>

                                        <div>
                                            <Clock size={16} />
                                            {rdv.heure}
                                        </div>

                                    </div>

                                </div>

                                <div className="mes-rendez-vous-card-footer">

                                    <span
                                        className={`rendez-vous-status ${obtenirClasseStatut(rdv.statut)}`}
                                    >
                                        {rdv.statut}
                                    </span>

                                    {['En attente', 'Confirmé'].includes(rdv.statut) && (

                                        <button
                                            className="rendez-vous-cancel-button"
                                            onClick={() => annulerRendezVous(rdv._id)}
                                            disabled={annulationEnCours === rdv._id}
                                        >
                                            <XCircle size={16} />

                                            {annulationEnCours === rdv._id
                                                ? 'Annulation...'
                                                : 'Annuler'}
                                        </button>

                                    )}

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </div>
    );
}

export default RendezVous;
