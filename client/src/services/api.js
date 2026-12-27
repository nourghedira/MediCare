
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Intercepteur de requête : ajouter automatiquement le JWT
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Intercepteur de réponse : gérer les erreurs d'authentification
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url || '';

        // Ne pas déconnecter l'utilisateur si le login échoue
        const isLoginRequest = url.includes('/auth/login');

        if (status === 401 && !isLoginRequest) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            window.location.href = '/login';
        }

        return Promise.reject(error);
    }
);

export default api;
