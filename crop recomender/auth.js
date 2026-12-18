import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  RecaptchaVerifier, signInWithPhoneNumber, onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBNmqhHwpqlJ3wJWMZ50C9RyCQTNaPAyiU",
  authDomain: "crop-recomender-e68fd.firebaseapp.com",
  projectId: "crop-recomender-e68fd",
  storageBucket: "crop-recomender-e68fd.firebasestorage.app",
  messagingSenderId: "1099160533020",
  appId: "1:1099160533020:web:96ba59b654924a48c707d9",
  measurementId: "G-KXG6TNKT35"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Email
export const emailSignUp = (email, pw) => createUserWithEmailAndPassword(auth, email, pw);
export const emailLogin = (email, pw) => signInWithEmailAndPassword(auth, email, pw);

// Phone (OTP)
let confirmation;
export function setupRecaptcha(containerId) {
  window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, { size: "invisible" });
}
export async function sendOtp(phone) {           // phone like "+919876543210"
  confirmation = await signInWithPhoneNumber(auth, phone, window.recaptchaVerifier);
}
export const verifyOtp = (code) => confirmation.confirm(code);

// Session helpers
export const logout = () => signOut(auth);
export const watchUser = (cb) => onAuthStateChanged(auth, cb);