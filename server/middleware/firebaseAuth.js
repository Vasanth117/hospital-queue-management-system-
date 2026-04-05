const admin = require('../config/firebase');
const User = require('../models/User');
const crypto = require('crypto');

// Verify Firebase Token
exports.verifyFirebaseToken = async (req, res, next) => {
    let idToken;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
        idToken = req.headers.authorization.split('Bearer ')[1];
    }

    if (!idToken) {
        return res.status(401).json({ success: false, error: 'No Firebase Authentication found' });
    }

    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        const { email, name, picture, uid } = decodedToken;

        // Check if user exists in local DB, if not create/sync
        let user = await User.findOne({ email });

        if (!user) {
            // This can be a placeholder for auto-registration from Firebase
            console.log(`Creating user in MongoDB for Firebase UID: ${uid}`);
            user = await User.create({
                name: name || 'Firebase User',
                email: email,
                password: crypto.randomBytes(16).toString('hex'), // dummy pass
                role: 'patient', // default to patient for Firebase login
                phone: 'N/A' // placeholder
            });
        }

        req.user = user;
        next();
    } catch (err) {
        res.status(401).json({ success: false, error: 'Firebase Auth token invalid' });
    }
};
