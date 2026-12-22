import {
  initializeApp,
  getApps,
  getApp
} from "firebase/app";

import {
  getFirestore
} from "firebase/firestore";

import {
  getDatabase
} from "firebase/database";

import {
  getAuth
} from "firebase/auth";

import {
  getStorage
} from "firebase/storage";

const firebaseConfig = {
   apiKey: "AIzaSyBciaUGbZ9Dx-AQKrll1kfNuJ-MEb7F6AM",
  authDomain: "snhighway-foodmall.firebaseapp.com",
  databaseURL: "https://snhighway-foodmall-default-rtdb.firebaseio.com",
  projectId: "snhighway-foodmall",
  storageBucket: "snhighway-foodmall.firebasestorage.app",
  messagingSenderId: "974043850914",
  appId: "1:974043850914:web:6bb024d1a55e4c3de1cffb",
  measurementId: "G-TYDDHVE10N"
 
};

const app =
  getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig);

export const db =
  getFirestore(app);

export const realtimeDb =
  getDatabase(app);

export const auth =
  getAuth(app);

export const storage =
  getStorage(app);

export default app;