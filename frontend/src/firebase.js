import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";

// Basic Firebase config placeholders for Google Services Adoption
const firebaseConfig = {
  apiKey: "AIzaSyDummyKey-GoogleServicesAdoption123",
  authDomain: "arenaflow-app-123.firebaseapp.com",
  projectId: "arenaflow-app-123",
  storageBucket: "arenaflow-app-123.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890",
  measurementId: "G-1234567890"
};

// Initialize Google Firebase platform
export const app = initializeApp(firebaseConfig);

// Safely initialize Analytics (which requires a browser environment)
export const initAnalytics = async () => {
    try {
        const supported = await isSupported();
        if (supported) {
            getAnalytics(app);
            console.log("Google Firebase Analytics successfully initialized.");
        }
    } catch (e) {
        console.warn("Firebase Analytics could not be initialized.");
    }
};
