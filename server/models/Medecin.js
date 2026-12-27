
import mongoose from 'mongoose';

const medecinSchema = new mongoose.Schema({
    nom: {
        type: String,
        required: true,
        trim: true
    },
    specialite: {
        type: String,
        required: true,
        trim: true
    },
    telephone: {
        type: String,
        required: true
    },
    adresseCabinet: {
        type: String,
        trim: true
    },
    patients: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Patient'
    }]
}, { timestamps: true });

const Medecin = mongoose.model('Medecin', medecinSchema);

export default Medecin;
