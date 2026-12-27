import { useEffect, useState } from 'react';
import { Search, Plus, Pencil, Trash2, X } from 'lucide-react';

import api from '../../services/api';

function Medecins() {
    const [medecins, setMedecins] = useState([]);
    const [recherche, setRecherche] = useState('');
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState('');
    const [message, setMessage] = useState('');

    const [modalOuverte, setModalOuverte] = useState(false);
    const [medecinSelectionne, setMedecinSelectionne] = useState(null);

    const [formData, setFormData] = useState({
        nom: '',
        specialite: '',
        telephone: '',
        adresseCabinet: ''
    });

    const [saving, setSaving] = useState(false);

    const chargerMedecins = async () => {
        try {
            setLoading(true);
            setErreur('');

            const response = await api.get('/medecins');
            setMedecins(response.data.medecins || []);
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de charger les médecins.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        chargerMedecins();
    }, []);

    const ouvrirAjout = () => {
        setMedecinSelectionne(null);

        setFormData({
            nom: '',
            specialite: '',
            telephone: '',
            adresseCabinet: ''
        });

        setErreur('');
        setMessage('');
        setModalOuverte(true);
    };

    const ouvrirModification = (medecin) => {
        setMedecinSelectionne(medecin);

        setFormData({
            nom: medecin.nom || '',
            specialite: medecin.specialite || '',
            telephone: medecin.telephone || '',
            adresseCabinet: medecin.adresseCabinet || ''
        });

        setErreur('');
        setMessage('');
        setModalOuverte(true);
    };

    const fermerModal = () => {
        setModalOuverte(false);
        setMedecinSelectionne(null);
        setErreur('');
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setErreur('');
            setMessage('');

            if (medecinSelectionne) {
                await api.put(
                    `/medecins/${medecinSelectionne._id}`,
                    formData
                );

                setMessage('Médecin modifié avec succès.');
            } else {
                await api.post('/medecins', formData);

                setMessage('Médecin ajouté avec succès.');
            }

            setModalOuverte(false);
            setMedecinSelectionne(null);

            await chargerMedecins();
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Une erreur est survenue.'
            );
        } finally {
            setSaving(false);
        }
    };

    const supprimerMedecin = async (medecin) => {
        const confirmation = window.confirm(
            `Voulez-vous vraiment supprimer le médecin ${medecin.nom} ?`
        );

        if (!confirmation) return;

        try {
            setErreur('');
            setMessage('');

            await api.delete(`/medecins/${medecin._id}`);

            setMessage('Médecin supprimé avec succès.');
            await chargerMedecins();
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de supprimer ce médecin.'
            );
        }
    };

    const medecinsFiltres = medecins.filter((medecin) => {
        const terme = recherche.toLowerCase();

        return (
            medecin.nom?.toLowerCase().includes(terme) ||
            medecin.specialite?.toLowerCase().includes(terme)
        );
    });

    return (
        <div className="patients-page">

            {/* En-tête */}
            <div className="page-header">
                <div>
                    <h1>Gestion des médecins</h1>
                    <p>Consulter et gérer les médecins du cabinet.</p>
                </div>

                <button
                    className="add-button"
                    onClick={ouvrirAjout}
                >
                    <Plus size={18} />
                    Ajouter un médecin
                </button>
            </div>

            {/* Statistique */}
            <div className="patients-summary">
                <div>
                    <span>Total des médecins</span>
                    <strong>{medecins.length}</strong>
                </div>
            </div>

            {/* Recherche */}
            <div className="patients-toolbar">
                <div className="search-box">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Rechercher par nom ou spécialité..."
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

            {/* Liste des médecins */}
            <div className="patients-table-container">

                <div className="patients-list-header">
                    <h2>Liste des médecins ({medecins.length})</h2>
                </div>

                <table className="patients-table">
                    <thead>
                        <tr>
                            <th>Nom</th>
                            <th>Spécialité</th>
                            <th>Téléphone</th>
                            <th>Adresse du cabinet</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="table-message">
                                    Chargement des médecins...
                                </td>
                            </tr>
                        ) : medecinsFiltres.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="table-message">
                                    Aucun médecin trouvé.
                                </td>
                            </tr>
                        ) : (
                            medecinsFiltres.map((medecin) => (
                                <tr key={medecin._id}>
                                    <td>
                                        <strong>{medecin.nom}</strong>
                                    </td>

                                    <td>{medecin.specialite}</td>

                                    <td>{medecin.telephone}</td>

                                    <td>{medecin.adresseCabinet}</td>

                                    <td>
                                        <div className="table-actions">
                                            <button
                                                className="edit-button"
                                                title="Modifier"
                                                onClick={() => ouvrirModification(medecin)}
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                className="delete-button"
                                                title="Supprimer"
                                                onClick={() => supprimerMedecin(medecin)}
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

            {/* Ajout / Modification */}
            {modalOuverte && (
                <div className="modal-overlay">
                    <div className="patient-modal">

                        <div className="modal-header">
                            <div>
                                <h2>
                                    {medecinSelectionne
                                        ? 'Modifier le médecin'
                                        : 'Ajouter un médecin'}
                                </h2>

                                <p>
                                    {medecinSelectionne
                                        ? 'Mettre à jour les informations du médecin.'
                                        : 'Saisir les informations du nouveau médecin.'}
                                </p>
                            </div>

                            <button
                                className="close-modal"
                                onClick={fermerModal}
                                type="button"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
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
                                <label>Spécialité</label>
                                <input
                                    type="text"
                                    name="specialite"
                                    value={formData.specialite}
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
                                <label>Adresse du cabinet</label>
                                <input
                                    type="text"
                                    name="adresseCabinet"
                                    value={formData.adresseCabinet}
                                    onChange={handleChange}
                                    required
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
                                    onClick={fermerModal}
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
                                        : medecinSelectionne
                                            ? 'Enregistrer'
                                            : 'Ajouter'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Medecins;