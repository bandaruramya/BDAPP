// firebase-config.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCqCsfDuZd3g1MkM3Y0hd02cp5Mm1TPxsM",
  authDomain: "lifedrop-dc2e0.firebaseapp.com",
  projectId: "lifedrop-dc2e0",
  storageBucket: "lifedrop-dc2e0.appspot.com",
  messagingSenderId: "664990997125",
  appId: "1:664990997125:web:b9249b3fcc5bbd88e4a7ec"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
