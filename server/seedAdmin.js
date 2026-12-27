
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import Utilisateur from './models/Utilisateur.js';

const creerAdmin = async () => {
    try {
        if (!process.env.MONGO_URI ||
            !process.env.ADMIN_EMAIL ||
            !process.env.ADMIN_PASSWORD) {
            throw new Error('Variables manquantes dans .env');
        }

        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();

        const adminExistant = await Utilisateur.findOne({
            email
        });

        if (adminExistant) {
            if (adminExistant.role !== 'admin') {
                throw new Error('Cet email appartient déjà à un autre compte.');
            }

            console.log('Le compte Admin existe déjà.');
            return;
        }

        const motDePasseHash = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        await Utilisateur.create({
            nom: 'Administrateur',
            email,
            motDePasse: motDePasseHash,
            role: 'admin'
        });

        console.log('Compte Admin créé avec succès.');

    } catch (error) {
        console.error('Erreur :', error.message);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

creerAdmin();
