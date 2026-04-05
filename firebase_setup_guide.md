# 🔥 HEAL QUEUE: Firebase Setup Guide

This guide details the steps to connect your project with **Firebase** for industry-standard **Authentication**, **Storage**, and **Push Notifications**.

---

## 1. Firebase Console Setup

1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Click **"Add Project"** and name it `HEAL-QUEUE`.
3.  **Authentication**:
    *   Enable **Email/Password** and **Google** (or Phone) providers in the "Build > Authentication" section.
4.  **Storage**:
    *   Enable Firebase Storage in the "Build > Storage" section.
    *   Set up your bucket location (e.g., `us-central1`).
5.  **Project Settings**:
    *   Navigate to **Project Settings > Service Accounts**.
    *   Click **"Generate New Private Key"**.
    *   **CRITICAL**: Save this `.json` file as `firebaseServiceAccount.json` inside your `server/config/` folder.

---

## 2. Server Configuration (`.env`)

Update your `server/.env` file with your specific Firebase details:

```env
# Path to your JSON service account file (relative to server root)
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebaseServiceAccount.json

# Your unique Firebase Storage Bucket URL
FIREBASE_STORAGE_BUCKET=heal-queue.appspot.com
```

---

## 3. How the Backend Connects

Your backend already has the logic in `server/config/firebase.js`:

```javascript
const admin = require('firebase-admin');
const serviceAccount = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET
});
```

---

## 4. Frontend Integration (Client-Side)

To connect your **React Frontend** to this backend using Firebase Auth:

1.  **Install Firebase Client SDK**:
    ```bash
    npm install firebase
    ```
2.  **Authentication Flow**:
    *   Initialize Firebase in React with your Client Config (found in Firebase Project Settings).
    *   Use `signInWithEmailAndPassword` or `signInWithPopup` in React.
    *   Get the **ID Token**:
        ```javascript
        const idToken = await user.getIdToken();
        ```
    *   **Send to Backend**: Include this token in the header of your API requests:
        ```javascript
        const res = await axios.get('/api/auth/me', {
            headers: { Authorization: `Bearer ${idToken}` }
        });
        ```

---

## 5. Security Checklist
*   ✅ Never commit your `firebaseServiceAccount.json` to GitHub (Add it to `.gitignore`).
*   ✅ Ensure Firebase Storage rules allow access to authenticated users only.
*   ✅ Regularly rotate your JWT secret and Firebase keys.

---

**You are now fully connected to Firebase!**
