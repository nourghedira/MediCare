
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import {
    CalendarDays,
    Clock,
    Stethoscope,
    ArrowLeft,
    Send
} from 'lucide-react';

import api from '../../services/api';

// Obtenir la date locale au format YYYY-MM-DD
const obtenirDateMinimum = () => {
    const date = new Date();
    const annee = date.getFullYear();
    const mois = String(date.getMonth() + 1).padStart(2, '0');
    const jour = String(date.getDate()).padStart(2, '0');

    return `${annee}-${mois}-${jour}`;
};

function PrendreRendezVous() {
    const navigate = useNavigate();
    const location = useLocation();

    const medecinPreselectionne = location.state?.medecin || null;

    const [medecins, setMedecins] = useState([]);

    const [formData, setFormData] = useState({
        medecin: medecinPreselectionne?._id || '',
        date: '',
        heure: '',
        motif: ''
    });

    const [loadingMedecins, setLoadingMedecins] = useState(true);
    const [loading, setLoading] = useState(false);
    const [erreur, setErreur] = useState('');
    const [message, setMessage] = useState('');

    // Charger la liste des médecins
    useEffect(() => {
        const chargerMedecins = async () => {
            try {
                const response = await api.get('/medecins');
                setMedecins(response.data.medecins || []);
            } catch (error) {
                setErreur(
                    error.response?.data?.message ||
                    'Impossible de charger la liste des médecins.'
                );
            } finally {
                setLoadingMedecins(false);
            }
        };

        chargerMedecins();
    }, []);

    // Mettre à jour le médecin si la navigation transmet une sélection
    useEffect(() => {
        if (medecinPreselectionne?._id) {
            setFormData((ancienFormulaire) => ({
                ...ancienFormulaire,
                medecin: medecinPreselectionne._id
            }));
        }
    }, [medecinPreselectionne?._id]);

    // Modifier les champs du formulaire
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((ancienFormulaire) => ({
            ...ancienFormulaire,
            [name]: value
        }));
    };

    // Envoyer la demande de rendez-vous
    const handleSubmit = async (e) => {
        e.preventDefault();

        setErreur('');
        setMessage('');

        if (
            !formData.medecin ||
            !formData.date ||
            !formData.heure
        ) {
            setErreur('Veuillez remplir tous les champs obligatoires.');
            return;
        }

        try {
            setLoading(true);

            const response = await api.post(
                '/rendez-vous',
                formData
            );

            setMessage(
                response.data.message ||
                'Votre demande de rendez-vous a été envoyée.'
            );

            setFormData((ancienFormulaire) => ({
                ...ancienFormulaire,
                date: '',
                heure: '',
                motif: ''
            }));

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Une erreur est survenue lors de la demande.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="prendre-rendez-vous-page">

            {/* En-tête */}
            <div className="prendre-rendez-vous-header">
                <div>
                    <h1>Prendre un rendez-vous</h1>
                    <p>
                        Remplissez le formulaire pour demander
                        un rendez-vous avec un médecin.
                    </p>
                </div>

                <button
                    type="button"
                    className="retour-rendez-vous-button"
                    onClick={() => navigate('/patient/medecins')}
                >
                    <ArrowLeft size={17} />
                    Retour
                </button>
            </div>

            {/* Formulaire */}
            <div className="prendre-rendez-vous-container">

                <div className="prendre-rendez-vous-title">
                    <div className="prendre-rendez-vous-icon">
                        <CalendarDays size={25} />
                    </div>

                    <div>
                        <h2>Informations du rendez-vous</h2>
                        <p>
                            Les champs marqués d'un * sont obligatoires.
                        </p>
                    </div>
                </div>

                {erreur && (
                    <div className="prendre-rendez-vous-alert error">
                        {erreur}
                    </div>
                )}

                {message && (
                    <div className="prendre-rendez-vous-alert success">
                        {message}

                        <button
                            type="button"
                            onClick={() => navigate('/patient/rendez-vous')}
                        >
                            Voir mes rendez-vous
                        </button>
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    {/* Médecin */}
                    <div className="rendez-vous-form-group">
                        <label htmlFor="medecin">
                            <Stethoscope size={17} />
                            Médecin *
                        </label>

                        <select
                            id="medecin"
                            name="medecin"
                            value={formData.medecin}
                            onChange={handleChange}
                            required
                            disabled={loadingMedecins || medecins.length === 0}
                        >
                            <option value="">
                                {loadingMedecins
                                    ? 'Chargement des médecins...'
                                    : 'Sélectionnez un médecin'}
                            </option>

                            {medecins.map((medecin) => (
                                <option
                                    key={medecin._id}
                                    value={medecin._id}
                                >
                                    Dr. {medecin.nom} - {medecin.specialite}
                                </option>
                            ))}
                        </select>

                        {!loadingMedecins && medecins.length === 0 && (
                            <small>
                                Aucun médecin disponible actuellement.
                            </small>
                        )}
                    </div>

                    {/* Date et heure */}
                    <div className="rendez-vous-form-row">

                        <div className="rendez-vous-form-group">
                            <label htmlFor="date">
                                <CalendarDays size={17} />
                                Date *
                            </label>

                            <input
                                type="date"
                                id="date"
                                name="date"
                                min={obtenirDateMinimum()}
                                value={formData.date}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="rendez-vous-form-group">
                            <label htmlFor="heure">
                                <Clock size={17} />
                                Heure *
                            </label>

                            <input
                                type="time"
                                id="heure"
                                name="heure"
                                value={formData.heure}
                                onChange={handleChange}
                                required
                            />
                        </div>

                    </div>

                    {/* Motif */}
                    <div className="rendez-vous-form-group">
                        <label htmlFor="motif">
                            Motif de consultation
                        </label>

                        <textarea
                            id="motif"
                            name="motif"
                            rows="4"
                            placeholder="Décrivez brièvement le motif de votre consultation..."
                            value={formData.motif}
                            onChange={handleChange}
                        />
                    </div>

                    {/* Informations */}
                    <div className="rendez-vous-information">
                        Votre demande sera envoyée à l'administration
                        du cabinet. Le rendez-vous sera en attente
                        jusqu'à sa confirmation.
                    </div>

                    {/* Boutons */}
                    <div className="rendez-vous-form-actions">

                        <button
                            type="button"
                            className="rendez-vous-reset-button"
                            onClick={() => {
                                setFormData({
                                    medecin: '',
                                    date: '',
                                    heure: '',
                                    motif: ''
                                });

                                setErreur('');
                                setMessage('');
                            }}
                        >
                            Réinitialiser
                        </button>

                        <button
                            type="submit"
                            className="rendez-vous-submit-button"
                            disabled={loading || loadingMedecins || medecins.length === 0}
                        >
                            <Send size={17} />
                            {loading
                                ? 'Envoi en cours...'
                                : 'Envoyer ma demande'}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
}

export default PrendreRendezVous;
