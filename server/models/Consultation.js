
import mongoose from 'mongoose';

const consultationSchema = new mongoose.Schema({
    rendezVous: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'RendezVous',
        required: true,
        unique: true
    },
    diagnostic: {
        type: String,
        required: true,
        trim: true
    },
    traitement: {
        type: String,
        required: true,
        trim: true
    },
    observations: {
        type: String,
        trim: true
    },
    ordonnance: [{
        medicament: {
            type: String,
            required: true,
            trim: true
        },
        posologie: {
            type: String,
            required: true,
            trim: true
        }
    }]
}, { timestamps: true });

const Consultation = mongoose.model('Consultation', consultationSchema);

export default Consultation;
