
import mongoose from 'mongoose';

const rendezVousSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient',
        required: true
    },
    medecin: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Medecin',
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    heure: {
        type: String,
        required: true
    },
    motif: {
        type: String,
        trim: true
    },
    statut: {
        type: String,
        enum: ['En attente', 'Confirmé', 'Annulé', 'Terminé'],
        default: 'En attente'
    }
}, { timestamps: true });

const RendezVous = mongoose.model('RendezVous', rendezVousSchema);

export default RendezVous;
