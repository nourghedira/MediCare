
import { useCallback, useEffect, useState } from 'react';

import {
    ClipboardList,
    CalendarDays,
    Clock,
    Stethoscope,
    FileText,
    Pill,
    ChevronDown,
    ChevronUp,
    AlertCircle,
    RefreshCw
} from 'lucide-react';

import api from '../../services/api';

const formaterDate = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
    });
};

function Consultations() {
    const [consultations, setConsultations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState('');
    const [consultationOuverte, setConsultationOuverte] = useState(null);

    const chargerConsultations = useCallback(async () => {
        try {
            setLoading(true);
            setErreur('');

            const response = await api.get(
                '/consultations/mes-consultations'
            );

            setConsultations(response.data.consultations || []);

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de charger vos consultations.'
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        chargerConsultations();
    }, [chargerConsultations]);

    const afficherDetails = (id) => {
        setConsultationOuverte((ancienne) =>
            ancienne === id ? null : id
        );
    };

    return (
        <div className="patient-consultations-page">

            {/* En-tête */}
            <div className="patient-consultations-header">
                <div>
                    <h1>Mes consultations</h1>
                    <p>
                        Consultez votre historique médical,
                        vos diagnostics et vos ordonnances.
                    </p>
                </div>

                <button
                    type="button"
                    className="patient-consultations-refresh"
                    onClick={chargerConsultations}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Actualiser
                </button>
            </div>

            {/* Statistique */}
            <div className="patient-consultations-summary">
                <div className="patient-consultations-summary-icon">
                    <ClipboardList size={25} />
                </div>

                <div>
                    <p>Total des consultations</p>
                    <h2>{loading ? '...' : consultations.length}</h2>
                </div>
            </div>

            {/* Erreur */}
            {erreur && (
                <div className="patient-consultations-alert">
                    <AlertCircle size={19} />
                    <span>{erreur}</span>
                </div>
            )}

            {/* Liste */}
            <div className="patient-consultations-container">

                <div className="patient-consultations-list-header">
                    <div>
                        <h2>Mon historique médical</h2>
                        <p>
                            Retrouvez les informations de vos consultations.
                        </p>
                    </div>

                    <span>
                        {consultations.length} consultation(s)
                    </span>
                </div>

                {loading ? (
                    <div className="patient-consultations-empty">
                        <RefreshCw size={30} />
                        <p>Chargement de vos consultations...</p>
                    </div>
                ) : erreur ? (
                    <div className="patient-consultations-empty">
                        <AlertCircle size={35} />
                        <h3>Chargement impossible</h3>
                        <p>
                            Vérifiez votre connexion et réessayez.
                        </p>
                        <button
                            type="button"
                            onClick={chargerConsultations}
                        >
                            Réessayer
                        </button>
                    </div>
                ) : consultations.length === 0 ? (
                    <div className="patient-consultations-empty">
                        <ClipboardList size={42} />
                        <h3>Aucune consultation</h3>
                        <p>
                            Vous n'avez pas encore de consultation
                            enregistrée dans votre dossier médical.
                        </p>
                    </div>
                ) : (
                    <div className="patient-consultations-list">

                        {consultations.map((consultation) => {
                            const rdv = consultation.rendezVous;
                            const medecin = rdv?.medecin;
                            const ouverte =
                                consultationOuverte === consultation._id;

                            return (
                                <article
                                    className="patient-consultation-card"
                                    key={consultation._id}
                                >

                                    {/* Informations principales */}
                                    <div className="patient-consultation-main">

                                        <div className="patient-consultation-icon">
                                            <Stethoscope size={25} />
                                        </div>

                                        <div className="patient-consultation-info">
                                            <h3>
                                                Dr. {medecin?.nom || 'Médecin'}
                                            </h3>

                                            <p>
                                                {medecin?.specialite ||
                                                    'Spécialité non renseignée'}
                                            </p>

                                            <span>
                                                <FileText size={15} />
                                                {consultation.diagnostic}
                                            </span>
                                        </div>

                                        <div className="patient-consultation-date">
                                            <div>
                                                <CalendarDays size={16} />
                                                {formaterDate(rdv?.date)}
                                            </div>

                                            <div>
                                                <Clock size={16} />
                                                {rdv?.heure || '-'}
                                            </div>
                                        </div>

                                    </div>

                                    {/* Bouton détails */}
                                    <div className="patient-consultation-footer">
                                        <span className="patient-consultation-status">
                                            Consultation terminée
                                        </span>

                                        <button
                                            type="button"
                                            className="patient-consultation-details-button"
                                            onClick={() =>
                                                afficherDetails(consultation._id)
                                            }
                                        >
                                            {ouverte
                                                ? 'Masquer les détails'
                                                : 'Voir les détails'}

                                            {ouverte
                                                ? <ChevronUp size={17} />
                                                : <ChevronDown size={17} />
                                            }
                                        </button>
                                    </div>

                                    {/* Détails */}
                                    {ouverte && (
                                        <div className="patient-consultation-details">

                                            <div className="patient-consultation-detail-section">
                                                <h4>
                                                    <FileText size={18} />
                                                    Diagnostic
                                                </h4>
                                                <p>{consultation.diagnostic}</p>
                                            </div>

                                            <div className="patient-consultation-detail-section">
                                                <h4>
                                                    <Stethoscope size={18} />
                                                    Traitement
                                                </h4>
                                                <p>{consultation.traitement}</p>
                                            </div>

                                            <div className="patient-consultation-detail-section">
                                                <h4>
                                                    <ClipboardList size={18} />
                                                    Observations
                                                </h4>
                                                <p>
                                                    {consultation.observations ||
                                                        'Aucune observation.'}
                                                </p>
                                            </div>

                                            <div className="patient-consultation-prescription">
                                                <h4>
                                                    <Pill size={19} />
                                                    Mon ordonnance
                                                </h4>

                                                {consultation.ordonnance?.length > 0 ? (
                                                    <div className="patient-prescription-list">
                                                        {consultation.ordonnance.map(
                                                            (item, index) => (
                                                                <div
                                                                    className="patient-prescription-item"
                                                                    key={index}
                                                                >
                                                                    <div>
                                                                        <span>
                                                                            Médicament
                                                                        </span>
                                                                        <strong>
                                                                            {item.medicament}
                                                                        </strong>
                                                                    </div>

                                                                    <div>
                                                                        <span>
                                                                            Posologie
                                                                        </span>
                                                                        <strong>
                                                                            {item.posologie}
                                                                        </strong>
                                                                    </div>
                                                                </div>
                                                            )
                                                        )}
                                                    </div>
                                                ) : (
                                                    <p className="patient-no-prescription">
                                                        Aucun médicament prescrit.
                                                    </p>
                                                )}
                                            </div>

                                        </div>
                                    )}

                                </article>
                            );
                        })}

                    </div>
                )}
            </div>
        </div>
    );
}

export default Consultations;
