import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyD5an8ZTF96nAYARIO3_QNytCKM5zsW1Pw",
  authDomain: "immune-tracker-child.firebaseapp.com",
  projectId: "immune-tracker-child",
  storageBucket: "immune-tracker-child.appspot.com",
  messagingSenderId: "417642973727",
  appId: "1:417642973727:web:bcbb507523e9ac0dd4a32a",
  measurementId: "G-XTWEKJ2NMQ",
  databaseURL: "https://immune-tracker-child-default-rtdb.asia-southeast1.firebasedatabase.app/"
};

const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const auth = getAuth(app);
export default app;