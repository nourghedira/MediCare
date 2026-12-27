
import Patient from '../models/Patient.js';
import Medecin from '../models/Medecin.js';
import RendezVous from '../models/RendezVous.js';

export const obtenirStatistiques = async (req, res) => {
    try {
        const maintenant = new Date();

        const debutJour = new Date(maintenant);
        debutJour.setHours(0, 0, 0, 0);

        const finJour = new Date(maintenant);
        finJour.setHours(23, 59, 59, 999);

        const [
            nombrePatients,
            nombreMedecins,
            rendezVousJour
        ] = await Promise.all([
            Patient.countDocuments(),
            Medecin.countDocuments(),
            RendezVous.countDocuments({
                date: {
                    $gte: debutJour,
                    $lte: finJour
                }
            })
        ]);

        return res.status(200).json({
            nombrePatients,
            nombreMedecins,
            rendezVousJour
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur lors de la récupération des statistiques.'
        });
    }
};
