import { useEffect, useState } from 'react';
import { Search, Pencil, Trash2, X, RefreshCw } from 'lucide-react';

import api from '../../services/api';

function Patients() {
    const [patients, setPatients] = useState([]);
    const [recherche, setRecherche] = useState('');
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState('');
    const [message, setMessage] = useState('');

    const [patientSelectionne, setPatientSelectionne] = useState(null);

    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        dateNaissance: '',
        telephone: '',
        adresse: ''
    });

    const [saving, setSaving] = useState(false);

    const chargerPatients = async () => {
        try {
            setLoading(true);
            setErreur('');

            const response = await api.get('/patients');
            setPatients(response.data.patients || []);
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de récupérer les patients.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        chargerPatients();
    }, []);

    const ouvrirModification = (patient) => {
        setPatientSelectionne(patient);

        setFormData({
            nom: patient.utilisateur?.nom || '',
            email: patient.utilisateur?.email || '',
            dateNaissance: patient.dateNaissance
                ? new Date(patient.dateNaissance).toISOString().slice(0, 10)
                : '',
            telephone: patient.telephone || '',
            adresse: patient.adresse || ''
        });

        setErreur('');
        setMessage('');
    };

    const fermerModification = () => {
        setPatientSelectionne(null);
        setErreur('');
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const modifierPatient = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setErreur('');
            setMessage('');

            await api.put(
                `/patients/${patientSelectionne._id}`,
                formData
            );

            setMessage('Patient modifié avec succès.');
            setPatientSelectionne(null);

            await chargerPatients();
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Erreur lors de la modification du patient.'
            );
        } finally {
            setSaving(false);
        }
    };

    const supprimerPatient = async (patient) => {
        const confirmation = window.confirm(
            `Voulez-vous vraiment supprimer le patient ${patient.utilisateur?.nom || ''} ?`
        );

        if (!confirmation) return;

        try {
            setErreur('');
            setMessage('');

            await api.delete(`/patients/${patient._id}`);

            setMessage('Patient supprimé avec succès.');
            await chargerPatients();
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Erreur lors de la suppression du patient.'
            );
        }
    };

    const patientsFiltres = patients.filter((patient) => {
        const nom = patient.utilisateur?.nom || '';
        const email = patient.utilisateur?.email || '';
        const telephone = patient.telephone || '';

        const terme = recherche.toLowerCase();

        return (
            nom.toLowerCase().includes(terme) ||
            email.toLowerCase().includes(terme) ||
            telephone.toLowerCase().includes(terme)
        );
    });

    const formaterDate = (date) => {
        if (!date) return 'Non renseignée';
        return new Date(date).toLocaleDateString('fr-FR');
    };

    return (
        <div className="patients-page">

            {/* En-tête */}
            <div className="page-header">
                <div>
                    <h1>Gestion des patients</h1>
                    <p>Consulter et gérer les dossiers des patients.</p>
                </div>

                <button
                    className="refresh-button"
                    onClick={chargerPatients}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Actualiser
                </button>
            </div>

            {/* Statistique */}
            <div className="patients-summary">
                <div>
                    <span>Total des patients</span>
                    <strong>{patients.length}</strong>
                </div>
            </div>

            {/* Recherche */}
            <div className="patients-toolbar">
                <div className="search-box">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Rechercher par nom, email ou téléphone..."
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                    />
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

            {/* Liste des patients */}
            <div className="patients-table-container">

                <div className="patients-list-header">
                    <h2>Liste des patients ({patients.length})</h2>
                </div>

                <table className="patients-table">
                    <thead>
                        <tr>
                            <th>Patient</th>
                            <th>Email</th>
                            <th>Date de naissance</th>
                            <th>Téléphone</th>
                            <th>Adresse</th>
                            <th>Médecins associés</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="table-message">
                                    Chargement des patients...
                                </td>
                            </tr>
                        ) : patientsFiltres.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="table-message">
                                    Aucun patient trouvé.
                                </td>
                            </tr>
                        ) : (
                            patientsFiltres.map((patient) => (
                                <tr key={patient._id}>
                                    <td>
                                        <strong>
                                            {patient.utilisateur?.nom || 'Non renseigné'}
                                        </strong>
                                    </td>

                                    <td>
                                        {patient.utilisateur?.email || 'Non renseigné'}
                                    </td>

                                    <td>
                                        {formaterDate(patient.dateNaissance)}
                                    </td>

                                    <td>
                                        {patient.telephone || 'Non renseigné'}
                                    </td>

                                    <td>
                                        {patient.adresse || 'Non renseignée'}
                                    </td>

                                    <td>
                                        {patient.medecins?.length || 0}
                                    </td>

                                    <td>
                                        <div className="table-actions">
                                            <button
                                                className="edit-button"
                                                title="Modifier"
                                                onClick={() => ouvrirModification(patient)}
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                className="delete-button"
                                                title="Supprimer"
                                                onClick={() => supprimerPatient(patient)}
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

            {/* Modification */}
            {patientSelectionne && (
                <div className="modal-overlay">
                    <div className="patient-modal">
                        <div className="modal-header">
                            <div>
                                <h2>Modifier le patient</h2>
                                <p>Mettre à jour les informations du patient.</p>
                            </div>

                            <button
                                className="close-modal"
                                onClick={fermerModification}
                                type="button"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={modifierPatient}>
                            <div className="form-group">
                                <label>Nom complet</label>
                                <input
                                    type="text"
                                    name="nom"
                                    value={formData.nom}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Date de naissance</label>
                                <input
                                    type="date"
                                    name="dateNaissance"
                                    value={formData.dateNaissance}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Téléphone</label>
                                <input
                                    type="text"
                                    name="telephone"
                                    value={formData.telephone}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Adresse</label>
                                <input
                                    type="text"
                                    name="adresse"
                                    value={formData.adresse}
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
                                    {saving ? 'Enregistrement...' : 'Enregistrer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Patients;