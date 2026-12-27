
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';

import api from '../../services/api';
import { loginSuccess } from '../../store/authSlice';

function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        motDePasse: ''
    });

    const [erreur, setErreur] = useState('');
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
        setLoading(true);

        try {
            const response = await api.post('/auth/login', formData);

            const utilisateur = response.data.utilisateur;
            const token = response.data.token;

            if (!utilisateur || !token) {
                throw new Error('Réponse du serveur invalide.');
            }

            dispatch(loginSuccess({
                user: utilisateur,
                token: token
            }));

            if (utilisateur.role === 'admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/patient/dashboard');
            }

        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                error.message ||
                'Erreur lors de la connexion.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <form className="login-form" onSubmit={handleSubmit}>
                <h1>MediCare</h1>
                <p>Connectez-vous à votre compte</p>

                {erreur && (
                    <div className="error-message">
                        {erreur}
                    </div>
                )}

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Votre email"
                    required
                />

                <label htmlFor="motDePasse">Mot de passe</label>
                <input
                    id="motDePasse"
                    type="password"
                    name="motDePasse"
                    value={formData.motDePasse}
                    onChange={handleChange}
                    placeholder="Votre mot de passe"
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Connexion...' : 'Se connecter'}
                </button>

                <div className="login-register-link">
                    Vous n'avez pas de compte ?
                    <Link to="/register"> Créer un compte</Link>
                </div>
            </form>
        </div>
    );
}

export default Login;
