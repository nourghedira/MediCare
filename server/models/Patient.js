
import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema({
    utilisateur: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Utilisateur',
        required: true,
        unique: true
    },
    dateNaissance: {
        type: Date,
        required: true
    },
    telephone: {
        type: String,
        required: true
    },
    adresse: {
        type: String,
        trim: true
    },
    medecins: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Medecin'
    }]
}, { timestamps: true });

const Patient = mongoose.model('Patient', patientSchema);

export default Patient;
