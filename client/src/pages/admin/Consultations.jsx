
import { useEffect, useState } from 'react';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Eye,
    X,
    PlusCircle
} from 'lucide-react';

import api from '../../services/api';

function Consultations() {
    const [consultations, setConsultations] = useState([]);
    const [rendezVous, setRendezVous] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [recherche, setRecherche] = useState('');
    const [erreur, setErreur] = useState('');
    const [message, setMessage] = useState('');

    const [modalOuvert, setModalOuvert] = useState(false);
    const [modeEdition, setModeEdition] = useState(false);
    const [consultationSelectionnee, setConsultationSelectionnee] = useState(null);
    const [consultationDetails, setConsultationDetails] = useState(null);

    const [formulaire, setFormulaire] = useState({
        rendezVous: '',
        diagnostic: '',
        traitement: '',
        observations: '',
        ordonnance: []
    });

    // Charger les consultations
    const chargerConsultations = async () => {
        try {
            setLoading(true);
            setErreur('');

            const response = await api.get('/consultations');

            setConsultations(response.data.consultations || []);
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Erreur lors du chargement des consultations.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Charger les rendez-vous
    const chargerRendezVous = async () => {
        try {
            const response = await api.get('/rendez-vous');

            setRendezVous(response.data.rendezVous || []);
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Erreur lors du chargement des rendez-vous.'
            );
        }
    };

    useEffect(() => {
        chargerConsultations();
        chargerRendezVous();
    }, []);

    // Rendez-vous confirmés sans consultation
    const rendezVousDisponibles = rendezVous.filter((rdv) => {
        const dejaUtilise = consultations.some(
            (consultation) =>
                consultation.rendezVous?._id === rdv._id
        );

        return rdv.statut === 'Confirmé' && !dejaUtilise;
    });

    // Recherche
    const consultationsFiltrees = consultations.filter((consultation) => {
        const nomPatient =
            consultation.rendezVous?.patient?.utilisateur?.nom || '';

        const nomMedecin =
            consultation.rendezVous?.medecin?.nom || '';

        const diagnostic = consultation.diagnostic || '';

        const rechercheMin = recherche.toLowerCase();

        return (
            nomPatient.toLowerCase().includes(rechercheMin) ||
            nomMedecin.toLowerCase().includes(rechercheMin) ||
            diagnostic.toLowerCase().includes(rechercheMin)
        );
    });

    // Réinitialiser le formulaire
    const reinitialiserFormulaire = () => {
        setFormulaire({
            rendezVous: '',
            diagnostic: '',
            traitement: '',
            observations: '',
            ordonnance: []
        });

        setConsultationSelectionnee(null);
        setModeEdition(false);
    };

    // Ouvrir le formulaire de création
    const ouvrirCreation = () => {
        setMessage('');
        setErreur('');

        if (rendezVousDisponibles.length === 0) {
            setErreur(
                'Aucun rendez-vous confirmé disponible pour créer une consultation.'
            );
            return;
        }

        reinitialiserFormulaire();
        setModalOuvert(true);
    };

    // Ouvrir le formulaire de modification
    const ouvrirModification = (consultation) => {
        setConsultationSelectionnee(consultation);

        setFormulaire({
            rendezVous: consultation.rendezVous?._id || '',
            diagnostic: consultation.diagnostic || '',
            traitement: consultation.traitement || '',
            observations: consultation.observations || '',
            ordonnance: consultation.ordonnance?.map((medicament) => ({
                medicament: medicament.medicament,
                posologie: medicament.posologie
            })) || []
        });

        setModeEdition(true);
        setMessage('');
        setErreur('');
        setModalOuvert(true);
    };

    // Modifier les champs
    const modifierChamp = (e) => {
        const { name, value } = e.target;

        setFormulaire((ancien) => ({
            ...ancien,
            [name]: value
        }));
    };

    // Ajouter un médicament
    const ajouterMedicament = () => {
        setFormulaire((ancien) => ({
            ...ancien,
            ordonnance: [
                ...ancien.ordonnance,
                { medicament: '', posologie: '' }
            ]
        }));
    };

    // Modifier un médicament
    const modifierMedicament = (index, champ, valeur) => {
        setFormulaire((ancien) => ({
            ...ancien,
            ordonnance: ancien.ordonnance.map((item, i) =>
                i === index
                    ? { ...item, [champ]: valeur }
                    : item
            )
        }));
    };

    // Supprimer un médicament
    const supprimerMedicament = (index) => {
        setFormulaire((ancien) => ({
            ...ancien,
            ordonnance: ancien.ordonnance.filter(
                (_, i) => i !== index
            )
        }));
    };

    // Créer ou modifier une consultation
    const enregistrerConsultation = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setErreur('');
            setMessage('');

            const donnees = {
                diagnostic: formulaire.diagnostic,
                traitement: formulaire.traitement,
                observations: formulaire.observations,
                ordonnance: formulaire.ordonnance.filter(
                    (item) =>
                        item.medicament.trim() &&
                        item.posologie.trim()
                )
            };

            if (modeEdition) {
                await api.put(
                    `/consultations/${consultationSelectionnee._id}`,
                    donnees
                );

                setMessage('Consultation modifiée avec succès.');
            } else {
                await api.post('/consultations', {
                    ...donnees,
                    rendezVous: formulaire.rendezVous
                });

                setMessage('Consultation créée avec succès.');
            }

            setModalOuvert(false);
            reinitialiserFormulaire();

            await chargerConsultations();
            await chargerRendezVous();

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Erreur lors de l’enregistrement de la consultation.'
            );
        } finally {
            setSaving(false);
        }
    };

    // Afficher les détails
    const afficherDetails = async (consultation) => {
        try {
            setErreur('');

            const response = await api.get(
                `/consultations/${consultation._id}`
            );

            setConsultationDetails(response.data);
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de récupérer les détails.'
            );
        }
    };

    // Fermer les détails
    const fermerDetails = () => {
        setConsultationDetails(null);
    };

    // Supprimer une consultation
    const supprimerConsultation = async (id) => {
        const confirmation = window.confirm(
            'Voulez-vous vraiment supprimer cette consultation ? Le rendez-vous associé repassera à Confirmé.'
        );

        if (!confirmation) return;

        try {
            setErreur('');
            setMessage('');

            await api.delete(`/consultations/${id}`);

            setMessage('Consultation supprimée avec succès.');

            await chargerConsultations();
            await chargerRendezVous();

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Erreur lors de la suppression.'
            );
        }
    };

    // Formater la date
    const formaterDate = (date) => {
        if (!date) return '-';

        return new Date(date).toLocaleDateString('fr-FR');
    };

    return (
        <div className="patients-page">

            {/* En-tête */}
            <div className="page-header">
                <div>
                    <h1>Gestion des consultations</h1>
                    <p>
                        Consulter et gérer les dossiers médicaux des patients.
                    </p>
                </div>

                <button
                    type="button"
                    className="add-button"
                    onClick={ouvrirCreation}
                >
                    <Plus size={18} />
                    Ajouter une consultation
                </button>
            </div>

            {/* Nombre total */}
            <div className="patients-summary">
                <div className="summary-card">
                    <div>
                        <p>Total des consultations</p>
                        <h2>{consultations.length}</h2>
                    </div>
                </div>
            </div>

            {/* Messages */}
            {erreur && (
                <div className="patients-alert error">
                    {erreur}
                </div>
            )}

            {message && (
                <div className="patients-alert success">
                    {message}
                </div>
            )}

            {/* Barre de recherche indépendante */}
            <div className="patients-toolbar">
                <div className="search-box">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Rechercher un patient, médecin ou diagnostic..."
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                    />
                </div>
            </div>

            {/* Liste des consultations */}
            <div className="patients-table-container">

                <div className="patients-list-header">
                    <h2>
                        Liste des consultations ({consultationsFiltrees.length})
                    </h2>
                </div>

                <div className="table-responsive">
                    <table className="patients-table">
                        <thead>
                            <tr>
                                <th>Patient</th>
                                <th>Médecin</th>
                                <th>Date</th>
                                <th>Diagnostic</th>
                                <th>Traitement</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="table-message">
                                        Chargement des consultations...
                                    </td>
                                </tr>
                            ) : consultationsFiltrees.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="table-message">
                                        Aucune consultation trouvée.
                                    </td>
                                </tr>
                            ) : (
                                consultationsFiltrees.map((consultation) => (
                                    <tr key={consultation._id}>
                                        <td>
                                            {consultation.rendezVous?.patient?.utilisateur?.nom || '-'}
                                        </td>

                                        <td>
                                            {consultation.rendezVous?.medecin?.nom || '-'}
                                        </td>

                                        <td>
                                            {formaterDate(consultation.rendezVous?.date)}
                                        </td>

                                        <td>
                                            {consultation.diagnostic}
                                        </td>

                                        <td>
                                            {consultation.traitement}
                                        </td>

                                        <td>
                                            <div className="table-actions">

                                                <button
                                                    type="button"
                                                    className="view-button"
                                                    title="Voir les détails"
                                                    onClick={() => afficherDetails(consultation)}
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="edit-button"
                                                    title="Modifier"
                                                    onClick={() => ouvrirModification(consultation)}
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="delete-button"
                                                    title="Supprimer"
                                                    onClick={() => supprimerConsultation(consultation._id)}
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal création / modification */}
            {modalOuvert && (
                <div className="modal-overlay">
                    <div className="patient-modal consultation-modal">

                        <div className="modal-header">
                            <h2>
                                {modeEdition
                                    ? 'Modifier la consultation'
                                    : 'Nouvelle consultation'}
                            </h2>

                            <button
                                type="button"
                                className="close-modal"
                                onClick={() => {
                                    setModalOuvert(false);
                                    reinitialiserFormulaire();
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={enregistrerConsultation}>

                            {!modeEdition && (
                                <div className="form-group">
                                    <label>Rendez-vous confirmé *</label>

                                    <select
                                        name="rendezVous"
                                        value={formulaire.rendezVous}
                                        onChange={modifierChamp}
                                        required
                                    >
                                        <option value="">
                                            Sélectionner un rendez-vous
                                        </option>

                                        {rendezVousDisponibles.map((rdv) => (
                                            <option
                                                key={rdv._id}
                                                value={rdv._id}
                                            >
                                                {rdv.patient?.utilisateur?.nom || 'Patient'} -
                                                {rdv.medecin?.nom || 'Médecin'} -
                                                {formaterDate(rdv.date)} à {rdv.heure}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="form-group">
                                <label>Diagnostic *</label>

                                <textarea
                                    name="diagnostic"
                                    value={formulaire.diagnostic}
                                    onChange={modifierChamp}
                                    placeholder="Saisir le diagnostic..."
                                    rows="3"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Traitement *</label>

                                <textarea
                                    name="traitement"
                                    value={formulaire.traitement}
                                    onChange={modifierChamp}
                                    placeholder="Saisir le traitement..."
                                    rows="3"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Observations</label>

                                <textarea
                                    name="observations"
                                    value={formulaire.observations}
                                    onChange={modifierChamp}
                                    placeholder="Observations complémentaires..."
                                    rows="3"
                                />
                            </div>

                            {/* Ordonnance */}
                            <div className="ordonnance-section">
                                <div className="ordonnance-header">
                                    <h3>Ordonnance</h3>

                                    <button
                                        type="button"
                                        className="add-medicament-button"
                                        onClick={ajouterMedicament}
                                    >
                                        <PlusCircle size={16} />
                                        Ajouter un médicament
                                    </button>
                                </div>

                                {formulaire.ordonnance.map((item, index) => (
                                    <div
                                        className="medicament-item"
                                        key={index}
                                    >
                                        <div className="form-group">
                                            <label>Médicament</label>

                                            <input
                                                type="text"
                                                value={item.medicament}
                                                onChange={(e) =>
                                                    modifierMedicament(
                                                        index,
                                                        'medicament',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Nom du médicament"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Posologie</label>

                                            <input
                                                type="text"
                                                value={item.posologie}
                                                onChange={(e) =>
                                                    modifierMedicament(
                                                        index,
                                                        'posologie',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Ex : 1 comprimé matin et soir"
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            className="remove-medicament-button"
                                            onClick={() => supprimerMedicament(index)}
                                            title="Supprimer ce médicament"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={() => {
                                        setModalOuvert(false);
                                        reinitialiserFormulaire();
                                    }}
                                >
                                    Annuler
                                </button>

                                <button
                                    type="submit"
                                    className="save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Enregistrement...'
                                        : modeEdition
                                            ? 'Enregistrer les modifications'
                                            : 'Créer la consultation'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal détails */}
            {consultationDetails && (
                <div className="modal-overlay">
                    <div className="patient-modal consultation-modal">

                        <div className="modal-header">
                            <h2>Détails de la consultation</h2>

                            <button
                                type="button"
                                className="close-modal"
                                onClick={fermerDetails}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="consultation-details">
                            <p>
                                <strong>Patient :</strong>{' '}
                                {consultationDetails.rendezVous?.patient?.utilisateur?.nom || '-'}
                            </p>

                            <p>
                                <strong>Médecin :</strong>{' '}
                                {consultationDetails.rendezVous?.medecin?.nom || '-'}
                            </p>

                            <p>
                                <strong>Date :</strong>{' '}
                                {formaterDate(consultationDetails.rendezVous?.date)}
                            </p>

                            <p>
                                <strong>Diagnostic :</strong>{' '}
                                {consultationDetails.diagnostic}
                            </p>

                            <p>
                                <strong>Traitement :</strong>{' '}
                                {consultationDetails.traitement}
                            </p>

                            <p>
                                <strong>Observations :</strong>{' '}
                                {consultationDetails.observations || 'Aucune'}
                            </p>

                            <h3>Ordonnance</h3>

                            {consultationDetails.ordonnance?.length > 0 ? (
                                consultationDetails.ordonnance.map((item, index) => (
                                    <div className="ordonnance-detail" key={index}>
                                        <p>
                                            <strong>Médicament :</strong>{' '}
                                            {item.medicament}
                                        </p>

                                        <p>
                                            <strong>Posologie :</strong>{' '}
                                            {item.posologie}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <p>Aucun médicament prescrit.</p>
                            )}
                        </div>

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="cancel-button"
                                onClick={fermerDetails}
                            >
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Consultations;
