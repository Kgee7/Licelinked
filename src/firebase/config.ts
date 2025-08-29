import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  "projectId": "licenselink-3isze",
  "appId": "1:640292163795:web:b6856dd8d4f97760e3c426",
  "storageBucket": "licenselink-3isze.firebasestorage.app",
  "apiKey": "AIzaSyBRGGyqv_9ShTwUtjQua6MXKcXtb5g7uxw",
  "authDomain": "licenselink-3isze.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "640292163795"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

export { app, auth };
