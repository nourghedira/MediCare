
import mongoose from 'mongoose';

const utilisateurSchema = new mongoose.Schema({
    nom: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    motDePasse: {
        type: String,
        required: true
    },
    // admin = administrateur, user = patient
    role: {
        type: String,
        enum: ['admin', 'user'],
        default: 'user'
    }
}, { timestamps: true });

const Utilisateur = mongoose.model('Utilisateur', utilisateurSchema);

export default Utilisateur;
