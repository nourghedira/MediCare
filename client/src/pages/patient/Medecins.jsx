
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search,
    Stethoscope,
    Phone,
    MapPin,
    CalendarDays,
    RefreshCw,
    AlertCircle
} from 'lucide-react';
import api from '../../services/api';

function Medecins() {
    const navigate = useNavigate();

    const [medecins, setMedecins] = useState([]);
    const [recherche, setRecherche] = useState('');
    const [specialiteSelectionnee, setSpecialiteSelectionnee] = useState('Toutes');
    const [loading, setLoading] = useState(true);
    const [erreur, setErreur] = useState('');

    const chargerMedecins = async () => {
        try {
            setLoading(true);
            setErreur('');

            const response = await api.get('/medecins');

            setMedecins(response.data.medecins || []);
        } catch (error) {
            setErreur(
                error.response?.data?.message ||
                'Impossible de charger la liste des médecins.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        chargerMedecins();
    }, []);

    const specialites = useMemo(() => {
        return [
            'Toutes',
            ...new Set(
                medecins
                    .map((medecin) => medecin.specialite)
                    .filter(Boolean)
            )
        ];
    }, [medecins]);

    const medecinsFiltres = useMemo(() => {
        return medecins.filter((medecin) => {
            const correspondRecherche =
                medecin.nom?.toLowerCase().includes(recherche.toLowerCase()) ||
                medecin.specialite?.toLowerCase().includes(recherche.toLowerCase());

            const correspondSpecialite =
                specialiteSelectionnee === 'Toutes' ||
                medecin.specialite === specialiteSelectionnee;

            return correspondRecherche && correspondSpecialite;
        });
    }, [medecins, recherche, specialiteSelectionnee]);

    const prendreRendezVous = (medecin) => {
        navigate('/patient/prendre-rendez-vous', {
            state: { medecin }
        });
    };

    return (
        <div className="patient-doctors-page">
            <div className="patient-doctors-header">
                <div>
                    <h1>Nos médecins</h1>
                    <p>
                        Consultez les médecins disponibles et prenez
                        rendez-vous avec le spécialiste de votre choix.
                    </p>
                </div>

                <button
                    type="button"
                    className="patient-doctors-refresh"
                    onClick={chargerMedecins}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Actualiser
                </button>
            </div>

            <div className="patient-doctors-summary">
                <div className="patient-doctors-summary-icon">
                    <Stethoscope size={24} />
                </div>
                <div>
                    <strong>{medecins.length}</strong>
                    <span>Médecins disponibles</span>
                </div>
            </div>

            <div className="patient-doctors-toolbar">
                <div className="patient-doctors-search">
                    <Search size={19} />
                    <input
                        type="text"
                        placeholder="Rechercher par nom ou spécialité..."
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                    />
                </div>

                <select
                    value={specialiteSelectionnee}
                    onChange={(e) => setSpecialiteSelectionnee(e.target.value)}
                >
                    {specialites.map((specialite) => (
                        <option key={specialite} value={specialite}>
                            {specialite}
                        </option>
                    ))}
                </select>
            </div>

            {erreur && (
                <div className="patient-doctors-alert">
                    <AlertCircle size={18} />
                    <span>{erreur}</span>
                </div>
            )}

            {loading ? (
                <div className="patient-doctors-empty">
                    Chargement des médecins...
                </div>
            ) : medecinsFiltres.length === 0 ? (
                <div className="patient-doctors-empty">
                    <Stethoscope size={35} />
                    <h3>Aucun médecin trouvé</h3>
                    <p>
                        Aucun médecin ne correspond à votre recherche.
                    </p>
                </div>
            ) : (
                <div className="patient-doctors-grid">
                    {medecinsFiltres.map((medecin) => (
                        <div className="patient-doctor-card" key={medecin._id}>
                            <div className="patient-doctor-card-top">
                                <div className="patient-doctor-avatar">
                                    <Stethoscope size={27} />
                                </div>

                                <span className="patient-doctor-available">
                                    Disponible
                                </span>
                            </div>

                            <div className="patient-doctor-info">
                                <h3>{medecin.nom}</h3>
                                <p className="patient-doctor-speciality">
                                    {medecin.specialite}
                                </p>
                            </div>

                            <div className="patient-doctor-details">
                                {medecin.telephone && (
                                    <div>
                                        <Phone size={16} />
                                        <span>{medecin.telephone}</span>
                                    </div>
                                )}

                                {medecin.adresseCabinet && (
                                    <div>
                                        <MapPin size={16} />
                                        <span>{medecin.adresseCabinet}</span>
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                className="patient-doctor-book-button"
                                onClick={() => prendreRendezVous(medecin)}
                            >
                                <CalendarDays size={17} />
                                Prendre un rendez-vous
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Medecins;
