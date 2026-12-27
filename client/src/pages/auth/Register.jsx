
import { useState } from 'react';
import { Link } from 'react-router-dom';

import api from '../../services/api';

function Register() {
    const [formData, setFormData] = useState({
        nom: '',
        email: '',
        motDePasse: '',
        dateNaissance: '',
        telephone: '',
        adresse: '',
        confirmationMotDePasse: ''
    });

    const [erreur, setErreur] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setErreur('');
        setMessage('');

        if (formData.motDePasse !== formData.confirmationMotDePasse) {
            setErreur('Les mots de passe ne correspondent pas.');
            return;
        }

        setLoading(true);

        try {
            const { confirmationMotDePasse, ...donneesInscription } = formData;

            const response = await api.post(
                '/auth/register',
                donneesInscription
            );

            setMessage(
                response.data.message || 'Inscription effectuée avec succès.'
            );

            setFormData({
                nom: '',
                email: '',
                motDePasse: '',
                dateNaissance: '',
                telephone: '',
                adresse: '',
                confirmationMotDePasse: ''
            });

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Erreur lors de la création du compte.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">
            <form className="register-form" onSubmit={handleSubmit}>
                <h1>MediCare</h1>
                <p>Créez votre compte patient</p>

                {erreur && (
                    <div className="error-message">
                        {erreur}
                    </div>
                )}

                {message && (
                    <div className="success-message">
                        {message}
                        <p>
                            Vous pouvez maintenant vous connecter à votre compte.
                        </p>
                        <Link to="/login">Se connecter</Link>
                    </div>
                )}

                {!message && (
                    <>
                        <div className="register-fields">
                            <div className="register-field">
                                <label>Nom complet</label>
                                <input
                                    type="text"
                                    name="nom"
                                    value={formData.nom}
                                    onChange={handleChange}
                                    placeholder="Votre nom complet"
                                    required
                                />
                            </div>

                            <div className="register-field">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Votre adresse email"
                                    required
                                />
                            </div>

                            <div className="register-field">
                                <label>Date de naissance</label>
                                <input
                                    type="date"
                                    name="dateNaissance"
                                    value={formData.dateNaissance}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="register-field">
                                <label>Téléphone</label>
                                <input
                                    type="tel"
                                    name="telephone"
                                    value={formData.telephone}
                                    onChange={handleChange}
                                    placeholder="Votre numéro de téléphone"
                                    required
                                />
                            </div>

                            <div className="register-field full-width">
                                <label>Adresse</label>
                                <input
                                    type="text"
                                    name="adresse"
                                    value={formData.adresse}
                                    onChange={handleChange}
                                    placeholder="Votre adresse (facultatif)"
                                />
                            </div>

                            <div className="register-field">
                                <label>Mot de passe</label>
                                <input
                                    type="password"
                                    name="motDePasse"
                                    value={formData.motDePasse}
                                    onChange={handleChange}
                                    placeholder="Votre mot de passe"
                                    required
                                />
                            </div>

                            <div className="register-field">
                                <label>Confirmer le mot de passe</label>
                                <input
                                    type="password"
                                    name="confirmationMotDePasse"
                                    value={formData.confirmationMotDePasse}
                                    onChange={handleChange}
                                    placeholder="Confirmez votre mot de passe"
                                    required
                                />
                            </div>
                        </div>

                        <button type="submit" disabled={loading}>
                            {loading ? 'Inscription...' : 'Créer mon compte'}
                        </button>

                        <div className="register-login-link">
                            Vous avez déjà un compte ?
                            <Link to="/login"> Se connecter</Link>
                        </div>
                    </>
                )}
            </form>
        </div>
    );
}

export default Register;
