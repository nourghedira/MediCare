
import { useEffect, useState } from 'react';
import {
    UserCircle,
    Mail,
    CalendarDays,
    Phone,
    MapPin,
    Pencil,
    Save,
    X,
    RefreshCw,
    AlertCircle,
    CheckCircle
} from 'lucide-react';
import api from '../../services/api';

function Profil() {
    const [profil, setProfil] = useState(null);
    const [formulaire, setFormulaire] = useState({
        nom: '',
        email: '',
        dateNaissance: '',
        telephone: '',
        adresse: ''
    });

    const [modeModification, setModeModification] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [erreur, setErreur] = useState('');
    const [message, setMessage] = useState('');

    const formaterDateInput = (date) => {
        if (!date) return '';

        const d = new Date(date);

        const annee = d.getFullYear();
        const mois = String(d.getMonth() + 1).padStart(2, '0');
        const jour = String(d.getDate()).padStart(2, '0');

        return `${annee}-${mois}-${jour}`;
    };

    const chargerProfil = async () => {
        try {
            setLoading(true);
            setErreur('');

            const response = await api.get('/patients/me');
            const patient = response.data;

            setProfil(patient);

            setFormulaire({
                nom: patient.utilisateur?.nom || '',
                email: patient.utilisateur?.email || '',
                dateNaissance: formaterDateInput(patient.dateNaissance),
                telephone: patient.telephone || '',
                adresse: patient.adresse || ''
            });

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de charger votre profil.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        chargerProfil();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormulaire((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const annulerModification = () => {
        if (profil) {
            setFormulaire({
                nom: profil.utilisateur?.nom || '',
                email: profil.utilisateur?.email || '',
                dateNaissance: formaterDateInput(profil.dateNaissance),
                telephone: profil.telephone || '',
                adresse: profil.adresse || ''
            });
        }

        setModeModification(false);
        setErreur('');
        setMessage('');
    };

    const enregistrerProfil = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setErreur('');
            setMessage('');

            const response = await api.put(
                '/patients/me',
                formulaire
            );

            const patientModifie = response.data.patient;

            setProfil(patientModifie);

            setFormulaire({
                nom: patientModifie.utilisateur?.nom || '',
                email: patientModifie.utilisateur?.email || '',
                dateNaissance: formaterDateInput(patientModifie.dateNaissance),
                telephone: patientModifie.telephone || '',
                adresse: patientModifie.adresse || ''
            });

            setModeModification(false);
            setMessage(response.data.message);

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Erreur lors de la modification du profil.'
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="profil-loading">
                <RefreshCw size={22} />
                <span>Chargement du profil...</span>
            </div>
        );
    }

    if (!profil && erreur) {
        return (
            <div className="profil-page">
                <div className="profil-alert error">
                    <AlertCircle size={18} />
                    {erreur}
                </div>
                <button
                    type="button"
                    className="profil-retry-button"
                    onClick={chargerProfil}
                >
                    Réessayer
                </button>
            </div>
        );
    }

    const champs = [
        {
            name: 'nom',
            label: 'Nom complet',
            icon: UserCircle,
            type: 'text'
        },
        {
            name: 'email',
            label: 'Adresse email',
            icon: Mail,
            type: 'email'
        },
        {
            name: 'dateNaissance',
            label: 'Date de naissance',
            icon: CalendarDays,
            type: 'date'
        },
        {
            name: 'telephone',
            label: 'Téléphone',
            icon: Phone,
            type: 'tel'
        }
    ];

    return (
        <div className="profil-page">

            <div className="profil-header">
                <div>
                    <h1>Mon profil</h1>
                    <p>Consultez et gérez vos informations personnelles.</p>
                </div>

                {!modeModification && (
                    <button
                        type="button"
                        className="profil-edit-button"
                        onClick={() => {
                            setModeModification(true);
                            setErreur('');
                            setMessage('');
                        }}
                    >
                        <Pencil size={17} />
                        Modifier mon profil
                    </button>
                )}
            </div>

            <div className="profil-card">
                <div className="profil-avatar">
                    <UserCircle size={48} />
                </div>

                <div className="profil-identity">
                    <h2>{profil?.utilisateur?.nom}</h2>
                    <p>{profil?.utilisateur?.email}</p>
                    <span>Patient</span>
                </div>
            </div>

            {message && (
                <div className="profil-alert success">
                    <CheckCircle size={18} />
                    {message}
                </div>
            )}

            {erreur && (
                <div className="profil-alert error">
                    <AlertCircle size={18} />
                    {erreur}
                </div>
            )}

            <div className="profil-form-card">
                <div className="profil-form-header">
                    <h2>Informations personnelles</h2>
                    <p>
                        {modeModification
                            ? 'Modifiez les informations souhaitées.'
                            : 'Vos informations enregistrées dans MediCare.'}
                    </p>
                </div>

                <form onSubmit={enregistrerProfil}>
                    <div className="profil-fields-grid">

                        {champs.map((champ) => {
                            const Icon = champ.icon;

                            return (
                                <div className="profil-field" key={champ.name}>
                                    <label htmlFor={champ.name}>
                                        <Icon size={16} />
                                        {champ.label}
                                    </label>

                                    <input
                                        id={champ.name}
                                        name={champ.name}
                                        type={champ.type}
                                        value={formulaire[champ.name]}
                                        onChange={handleChange}
                                        disabled={!modeModification}
                                        required
                                    />
                                </div>
                            );
                        })}

                        <div className="profil-field profil-address-field">
                            <label htmlFor="adresse">
                                <MapPin size={16} />
                                Adresse
                            </label>

                            <textarea
                                id="adresse"
                                name="adresse"
                                value={formulaire.adresse}
                                onChange={handleChange}
                                disabled={!modeModification}
                                rows={3}
                                placeholder="Votre adresse..."
                            />
                        </div>

                    </div>

                    {modeModification && (
                        <div className="profil-form-actions">
                            <button
                                type="button"
                                className="profil-cancel-button"
                                onClick={annulerModification}
                                disabled={saving}
                            >
                                <X size={17} />
                                Annuler
                            </button>

                            <button
                                type="submit"
                                className="profil-save-button"
                                disabled={saving}
                            >
                                <Save size={17} />
                                {saving ? 'Enregistrement...' : 'Enregistrer'}
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
}

export default Profil;
