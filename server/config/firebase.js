const admin = require('firebase-admin');
require('dotenv').config();

// Service Account JSON can be passed via environment variable path
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

if (serviceAccountPath) {
    const serviceAccount = require(serviceAccountPath);
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET
    });
    console.log('Firebase Admin Initialized');
} else {
    console.log('Firebase Service Account path not provided, Firebase features may be limited');
}

module.exports = admin;
