
import mongoose from 'mongoose';

import RendezVous from '../models/RendezVous.js';
import Patient from '../models/Patient.js';
import Medecin from '../models/Medecin.js';
import Consultation from '../models/Consultation.js';

const patientAvecNom = {
    path: 'patient',
    populate: {
        path: 'utilisateur',
        select: 'nom email'
    }
};

const heureValide = (heure) =>
    typeof heure === 'string' &&
    /^([01]\d|2[0-3]):([0-5]\d)$/.test(heure);

const estDansLeFutur = (date, heure) => {
    if (Number.isNaN(date.getTime())) return false;

    const jour = date.toISOString().slice(0, 10);

    return new Date(`${jour}T${heure}:00+01:00`) > new Date();
};

const creneauOccupe = (medecin, date, heure, idIgnore = null) =>
    RendezVous.exists({
        _id: { $ne: idIgnore },
        medecin,
        date,
        heure,
        statut: { $in: ['En attente', 'Confirmé'] }
    });

const trouverMonRendezVous = async (req) => {
    if (!mongoose.isValidObjectId(req.params.id)) return null;

    const patient = await Patient.findOne({
        utilisateur: req.user.id
    });

    if (!patient) return null;

    return RendezVous.findOne({
        _id: req.params.id,
        patient: patient._id
    });
};

// 1. Demander un rendez-vous
export const creerRendezVous = async (req, res) => {
    try {
        const { medecin, date, heure, motif } = req.body;

        if (!medecin || !date || !heure) {
            return res.status(400).json({
                message: 'Veuillez remplir les champs obligatoires.'
            });
        }

        if (!mongoose.isValidObjectId(medecin)) {
            return res.status(400).json({
                message: 'Identifiant médecin invalide.'
            });
        }

        if (!heureValide(heure)) {
            return res.status(400).json({
                message: 'Format heure invalide. Utilisez HH:mm.'
            });
        }

        const dateRendezVous = new Date(date);

        if (!estDansLeFutur(dateRendezVous, heure)) {
            return res.status(400).json({
                message: 'La date du rendez-vous doit être dans le futur.'
            });
        }

        const patient = await Patient.findOne({
            utilisateur: req.user.id
        });

        if (!patient) {
            return res.status(404).json({
                message: 'Profil patient introuvable.'
            });
        }

        if (!(await Medecin.exists({ _id: medecin }))) {
            return res.status(404).json({
                message: 'Médecin introuvable.'
            });
        }

        if (await creneauOccupe(medecin, dateRendezVous, heure)) {
            return res.status(409).json({
                message: 'Ce créneau est déjà réservé.'
            });
        }

        const rendezVous = await RendezVous.create({
            patient: patient._id,
            medecin,
            date: dateRendezVous,
            heure,
            motif
        });

        return res.status(201).json({
            message: 'Rendez-vous demandé.',
            rendezVous
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur lors de la création du rendez-vous.'
        });
    }
};

// 2. Tous les rendez-vous (Admin)
export const obtenirRendezVous = async (req, res) => {
    try {
        const rendezVous = await RendezVous.find()
            .populate(patientAvecNom)
            .populate('medecin', 'nom specialite')
            .sort({ date: 1, heure: 1 });

        return res.status(200).json({
            nombre: rendezVous.length,
            rendezVous
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de récupération.'
        });
    }
};

// 3. Mes rendez-vous (Patient)
export const mesRendezVous = async (req, res) => {
    try {
        const patient = await Patient.findOne({
            utilisateur: req.user.id
        });

        if (!patient) {
            return res.status(404).json({
                message: 'Profil patient introuvable.'
            });
        }

        const rendezVous = await RendezVous.find({
            patient: patient._id
        })
            .populate('medecin', 'nom specialite telephone adresseCabinet')
            .sort({ date: 1, heure: 1 });

        return res.status(200).json({
            nombre: rendezVous.length,
            rendezVous
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de récupération de vos rendez-vous.'
        });
    }
};

// 4. Rendez-vous d'un patient (Admin)
export const obtenirRendezVousPatient = async (req, res) => {
    try {
        const { patientId } = req.params;

        if (!mongoose.isValidObjectId(patientId)) {
            return res.status(400).json({
                message: 'Identifiant patient invalide.'
            });
        }

        const rendezVous = await RendezVous.find({
            patient: patientId
        }).populate('medecin', 'nom specialite');

        return res.status(200).json({
            nombre: rendezVous.length,
            rendezVous
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de récupération.'
        });
    }
};

// 5. Modifier un rendez-vous (Admin)
export const modifierRendezVous = async (req, res) => {
    try {
        const { id } = req.params;
        const { date, heure, motif } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant invalide.'
            });
        }

        const rendezVous = await RendezVous.findById(id);

        if (!rendezVous) {
            return res.status(404).json({
                message: 'Rendez-vous introuvable.'
            });
        }

        if (['Annulé', 'Terminé'].includes(rendezVous.statut)) {
            return res.status(400).json({
                message: 'Ce rendez-vous ne peut plus être modifié.'
            });
        }

        const nouvelleDate = date !== undefined
            ? new Date(date)
            : rendezVous.date;

        const nouvelleHeure = heure !== undefined
            ? heure
            : rendezVous.heure;

        if (!heureValide(nouvelleHeure) ||
            !estDansLeFutur(nouvelleDate, nouvelleHeure)) {
            return res.status(400).json({
                message: 'Date ou heure invalide.'
            });
        }

        if (await creneauOccupe(
            rendezVous.medecin,
            nouvelleDate,
            nouvelleHeure,
            id
        )) {
            return res.status(409).json({
                message: 'Ce créneau est déjà réservé.'
            });
        }

        rendezVous.date = nouvelleDate;
        rendezVous.heure = nouvelleHeure;

        if (motif !== undefined) rendezVous.motif = motif;

        await rendezVous.save();

        return res.status(200).json({
            message: 'Rendez-vous modifié.',
            rendezVous
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de modification.'
        });
    }
};

// 6. Confirmer ou refuser un rendez-vous (Admin)
export const modifierStatutRendezVous = async (req, res) => {
    try {
        const { id } = req.params;
        const { statut } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant invalide.'
            });
        }

        if (!['En attente', 'Confirmé', 'Annulé'].includes(statut)) {
            return res.status(400).json({
                message: 'Statut invalide.'
            });
        }

        const rendezVous = await RendezVous.findById(id);

        if (!rendezVous) {
            return res.status(404).json({
                message: 'Rendez-vous introuvable.'
            });
        }

        if (['Annulé', 'Terminé'].includes(rendezVous.statut)) {
            return res.status(400).json({
                message: 'Ce rendez-vous est déjà clôturé.'
            });
        }

        if (statut === 'Confirmé' &&
            await creneauOccupe(
                rendezVous.medecin,
                rendezVous.date,
                rendezVous.heure,
                rendezVous._id
            )) {
            return res.status(409).json({
                message: 'Ce créneau est déjà réservé.'
            });
        }

        rendezVous.statut = statut;
        await rendezVous.save();

        if (statut === 'Confirmé') {
            await Medecin.updateOne(
                { _id: rendezVous.medecin },
                { $addToSet: { patients: rendezVous.patient } }
            );

            await Patient.updateOne(
                { _id: rendezVous.patient },
                { $addToSet: { medecins: rendezVous.medecin } }
            );
        }

        return res.status(200).json({
            message: 'Statut modifié.',
            rendezVous
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de modification du statut.'
        });
    }
};

// 7. Supprimer un rendez-vous (Admin)
export const supprimerRendezVous = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Identifiant invalide.'
            });
        }

        if (await Consultation.exists({ rendezVous: id })) {
            return res.status(409).json({
                message: 'Ce rendez-vous possède une consultation.'
            });
        }

        const rendezVous = await RendezVous.findByIdAndDelete(id);

        if (!rendezVous) {
            return res.status(404).json({
                message: 'Rendez-vous introuvable.'
            });
        }

        return res.status(200).json({
            message: 'Rendez-vous supprimé.'
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de suppression.'
        });
    }
};

// 8. Modifier mon rendez-vous (Patient)
export const modifierMonRendezVous = async (req, res) => {
    try {
        const rendezVous = await trouverMonRendezVous(req);

        if (!rendezVous) {
            return res.status(404).json({
                message: 'Rendez-vous introuvable.'
            });
        }

        if (['Annulé', 'Terminé'].includes(rendezVous.statut)) {
            return res.status(400).json({
                message: 'Ce rendez-vous ne peut plus être modifié.'
            });
        }

        const { date, heure, motif } = req.body;

        const nouvelleDate = date !== undefined
            ? new Date(date)
            : rendezVous.date;

        const nouvelleHeure = heure !== undefined
            ? heure
            : rendezVous.heure;

        if (!heureValide(nouvelleHeure) ||
            !estDansLeFutur(nouvelleDate, nouvelleHeure)) {
            return res.status(400).json({
                message: 'Date ou heure invalide.'
            });
        }

        if (await creneauOccupe(
            rendezVous.medecin,
            nouvelleDate,
            nouvelleHeure,
            rendezVous._id
        )) {
            return res.status(409).json({
                message: 'Ce créneau est déjà réservé.'
            });
        }

        rendezVous.date = nouvelleDate;
        rendezVous.heure = nouvelleHeure;

        if (motif !== undefined) rendezVous.motif = motif;

        rendezVous.statut = 'En attente';

        await rendezVous.save();

        return res.status(200).json({
            message: 'Rendez-vous modifié. En attente de confirmation.',
            rendezVous
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur de modification.'
        });
    }
};

// 9. Annuler mon rendez-vous (Patient)
export const annulerMonRendezVous = async (req, res) => {
    try {
        const rendezVous = await trouverMonRendezVous(req);

        if (!rendezVous) {
            return res.status(404).json({
                message: 'Rendez-vous introuvable.'
            });
        }

        if (['Annulé', 'Terminé'].includes(rendezVous.statut)) {
            return res.status(400).json({
                message: 'Ce rendez-vous est déjà clôturé.'
            });
        }

        rendezVous.statut = 'Annulé';
        await rendezVous.save();

        return res.status(200).json({
            message: 'Rendez-vous annulé.',
            rendezVous
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Erreur d’annulation.'
        });
    }
};
