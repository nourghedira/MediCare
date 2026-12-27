
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    Search,
    Pencil,
    Trash2,
    RefreshCw,
    Check,
    X,
    ClipboardPlus
} from 'lucide-react';

import api from '../../services/api';

function RendezVous() {
    const navigate = useNavigate();

    const [rendezVous, setRendezVous] = useState([]);
    const [recherche, setRecherche] = useState('');
    const [filtreStatut, setFiltreStatut] = useState('Tous');

    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState('');
    const [message, setMessage] = useState('');

    const [rendezVousSelectionne, setRendezVousSelectionne] = useState(null);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        date: '',
        heure: '',
        motif: ''
    });

    // Charger les rendez-vous
    const chargerRendezVous = async () => {
        try {
            setLoading(true);
            setErreur('');

            const response = await api.get('/rendez-vous');

            setRendezVous(response.data.rendezVous || []);

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de récupérer les rendez-vous.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        chargerRendezVous();
    }, []);

    // Formater la date
    const formaterDate = (date) => {
        if (!date) return 'Non renseignée';

        return new Date(date).toLocaleDateString('fr-FR');
    };

    // Ouvrir la modification
    const ouvrirModification = (rdv) => {
        setRendezVousSelectionne(rdv);

        setFormData({
            date: rdv.date
                ? new Date(rdv.date).toISOString().slice(0, 10)
                : '',
            heure: rdv.heure || '',
            motif: rdv.motif || ''
        });

        setErreur('');
        setMessage('');
    };

    // Fermer la modification
    const fermerModification = () => {
        setRendezVousSelectionne(null);
        setErreur('');
    };

    // Modifier les champs
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Modifier un rendez-vous
    const modifierRendezVous = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setErreur('');
            setMessage('');

            await api.put(
                `/rendez-vous/${rendezVousSelectionne._id}`,
                formData
            );

            setMessage('Rendez-vous modifié avec succès.');
            setRendezVousSelectionne(null);

            await chargerRendezVous();

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Erreur lors de la modification du rendez-vous.'
            );
        } finally {
            setSaving(false);
        }
    };

    // Modifier le statut
    const modifierStatut = async (rdv, statut) => {
        const confirmation = window.confirm(
            `Voulez-vous vraiment changer le statut en "${statut}" ?`
        );

        if (!confirmation) return;

        try {
            setErreur('');
            setMessage('');

            await api.patch(
                `/rendez-vous/${rdv._id}/statut`,
                { statut }
            );

            setMessage(`Statut modifié : ${statut}.`);

            await chargerRendezVous();

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de modifier le statut.'
            );
        }
    };

    // Supprimer un rendez-vous
    const supprimerRendezVous = async (rdv) => {
        const confirmation = window.confirm(
            'Voulez-vous vraiment supprimer ce rendez-vous ?'
        );

        if (!confirmation) return;

        try {
            setErreur('');
            setMessage('');

            await api.delete(`/rendez-vous/${rdv._id}`);

            setMessage('Rendez-vous supprimé avec succès.');

            await chargerRendezVous();

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de supprimer ce rendez-vous.'
            );
        }
    };

    // Ouvrir la création d'une consultation
    const ouvrirConsultation = (rdv) => {
        navigate('/admin/consultations', {
            state: {
                rendezVous: rdv
            }
        });
    };

    // Recherche et filtre
    const rendezVousFiltres = rendezVous.filter((rdv) => {
        const nomPatient = rdv.patient?.utilisateur?.nom || '';
        const nomMedecin = rdv.medecin?.nom || '';
        const terme = recherche.toLowerCase();

        const correspondRecherche =
            nomPatient.toLowerCase().includes(terme) ||
            nomMedecin.toLowerCase().includes(terme) ||
            rdv.motif?.toLowerCase().includes(terme);

        const correspondStatut =
            filtreStatut === 'Tous' || rdv.statut === filtreStatut;

        return correspondRecherche && correspondStatut;
    });

    // Classe CSS du statut
    const classeStatut = (statut) => {
        switch (statut) {
            case 'Confirmé':
                return 'status-confirmed';
            case 'En attente':
                return 'status-pending';
            case 'Annulé':
                return 'status-cancelled';
            case 'Terminé':
                return 'status-completed';
            default:
                return '';
        }
    };

    return (
        <div className="patients-page">

            {/* En-tête */}
            <div className="page-header">
                <div>
                    <h1>Gestion des rendez-vous</h1>
                    <p>Consulter et gérer les rendez-vous du cabinet.</p>
                </div>

                <button
                    className="refresh-button"
                    onClick={chargerRendezVous}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Actualiser
                </button>
            </div>

            {/* Statistique */}
            <div className="patients-summary">
                <div>
                    <span>Total des rendez-vous</span>
                    <strong>{rendezVous.length}</strong>
                </div>
            </div>

            {/* Recherche et filtre */}
            <div className="patients-toolbar rendezvous-toolbar">
                <div className="search-box">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Rechercher par patient, médecin ou motif..."
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                    />
                </div>

                <select
                    className="status-filter"
                    value={filtreStatut}
                    onChange={(e) => setFiltreStatut(e.target.value)}
                >
                    <option value="Tous">Tous les statuts</option>
                    <option value="En attente">En attente</option>
                    <option value="Confirmé">Confirmé</option>
                    <option value="Annulé">Annulé</option>
                    <option value="Terminé">Terminé</option>
                </select>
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

            {/* Liste des rendez-vous */}
            <div className="patients-table-container">

                <div className="patients-list-header">
                    <h2>
                        Liste des rendez-vous ({rendezVousFiltres.length})
                    </h2>
                </div>

                <div className="table-responsive">
                    <table className="patients-table">
                        <thead>
                            <tr>
                                <th>Patient</th>
                                <th>Médecin</th>
                                <th>Date</th>
                                <th>Heure</th>
                                <th>Motif</th>
                                <th>Statut</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="table-message">
                                        Chargement des rendez-vous...
                                    </td>
                                </tr>
                            ) : rendezVousFiltres.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="table-message">
                                        Aucun rendez-vous trouvé.
                                    </td>
                                </tr>
                            ) : (
                                rendezVousFiltres.map((rdv) => (
                                    <tr key={rdv._id}>
                                        <td>
                                            <strong>
                                                {rdv.patient?.utilisateur?.nom ||
                                                    'Non renseigné'}
                                            </strong>
                                        </td>

                                        <td>
                                            {rdv.medecin?.nom || 'Non renseigné'}
                                        </td>

                                        <td>{formaterDate(rdv.date)}</td>

                                        <td>{rdv.heure}</td>

                                        <td>{rdv.motif || 'Non renseigné'}</td>

                                        <td>
                                            <span
                                                className={`status-badge ${classeStatut(rdv.statut)}`}
                                            >
                                                {rdv.statut}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="table-actions">

                                                {/* Actions pour rendez-vous non terminés et non annulés */}
                                                {!['Annulé', 'Terminé'].includes(rdv.statut) && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className="edit-button"
                                                            title="Modifier"
                                                            onClick={() =>
                                                                ouvrirModification(rdv)
                                                            }
                                                        >
                                                            <Pencil size={17} />
                                                        </button>

                                                        {rdv.statut === 'En attente' && (
                                                            <button
                                                                type="button"
                                                                className="confirm-button"
                                                                title="Confirmer"
                                                                onClick={() =>
                                                                    modifierStatut(
                                                                        rdv,
                                                                        'Confirmé'
                                                                    )
                                                                }
                                                            >
                                                                <Check size={17} />
                                                            </button>
                                                        )}

                                                        <button
                                                            type="button"
                                                            className="delete-button"
                                                            title="Annuler"
                                                            onClick={() =>
                                                                modifierStatut(
                                                                    rdv,
                                                                    'Annulé'
                                                                )
                                                            }
                                                        >
                                                            <X size={17} />
                                                        </button>
                                                    </>
                                                )}

                                                {/* Créer une consultation uniquement si confirmé */}
                                                {rdv.statut === 'Confirmé' && (
                                                    <button
                                                        type="button"
                                                        className="consultation-action-button"
                                                        title="Créer une consultation"
                                                        onClick={() =>
                                                            ouvrirConsultation(rdv)
                                                        }
                                                    >
                                                        <ClipboardPlus size={17} />
                                                    </button>
                                                )}

                                                {/* Supprimer */}
                                                <button
                                                    type="button"
                                                    className="delete-button"
                                                    title="Supprimer"
                                                    onClick={() =>
                                                        supprimerRendezVous(rdv)
                                                    }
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

            {/* Fenêtre de modification */}
            {rendezVousSelectionne && (
                <div className="modal-overlay">
                    <div className="patient-modal">

                        <div className="modal-header">
                            <div>
                                <h2>Modifier le rendez-vous</h2>
                                <p>Mettre à jour la date, l'heure et le motif.</p>
                            </div>

                            <button
                                className="close-modal"
                                onClick={fermerModification}
                                type="button"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={modifierRendezVous}>
                            <div className="form-group">
                                <label>Date</label>
                                <input
                                    type="date"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Heure</label>
                                <input
                                    type="time"
                                    name="heure"
                                    value={formData.heure}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Motif</label>
                                <input
                                    type="text"
                                    name="motif"
                                    value={formData.motif}
                                    onChange={handleChange}
                                />
                            </div>

                            {erreur && (
                                <div className="patients-alert error">
                                    {erreur}
                                </div>
                            )}

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={fermerModification}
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
                                        : 'Enregistrer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default RendezVous;
