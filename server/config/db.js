
import mongoose from 'mongoose';

const connecterDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB Atlas connecté avec succès.');
    } catch (erreur) {
        console.error('Erreur de connexion MongoDB :', erreur.message);
        process.exit(1);
    }
};

export default connecterDB;
