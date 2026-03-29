// js/auth.js

import { auth, db } from "./firebase-config.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail   // ✅ ADDED
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import {
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";


// ===============================
// SIGNUP FUNCTION
// ===============================
export async function signupUser(email, password, role, extraData) {
  try {
    console.log("Signup started");

    const userCredential =
      await createUserWithEmailAndPassword(auth, email, password);

    const userId = userCredential.user.uid;

    // ✅ Store ONLY in role collection
    await setDoc(doc(db, role + "s", userId), {
      ...extraData,
      userId: userId,
      email: email,
      role: role,
      createdAt: new Date()
    });

    alert("Account created successfully!");

    // 🔄 Redirect
    redirectUser(role);

  } catch (error) {
    if (error.code === "auth/email-already-in-use") {
      alert("This email is already registered. Please login instead.");
    } else {
      alert(error.message);
    }
    console.error(error);
  }
}


// ===============================
// LOGIN FUNCTION
// ===============================
export async function loginUser(email, password) {
  try {
    const userCredential =
      await signInWithEmailAndPassword(auth, email, password);

    const userId = userCredential.user.uid;

    // 🔍 Detect role from database
    await redirectBasedOnDatabase(userId);

  } catch (error) {
    alert(error.message);
    console.error(error);
  }
}


// ===============================
// GOOGLE SIGN-IN
// ===============================
export async function signInWithGoogle(role) {
  try {
    const provider = new GoogleAuthProvider();

    const result = await signInWithPopup(auth, provider);

    const user = result.user;
    const userId = user.uid;

    // 🔍 Check if already exists
    const donorDoc = await getDoc(doc(db, "donors", userId));
    const requesterDoc = await getDoc(doc(db, "requesters", userId));
    const hospitalDoc = await getDoc(doc(db, "hospitals", userId));

    // ✅ If NEW user → store with selected role
    if (!donorDoc.exists() && !requesterDoc.exists() && !hospitalDoc.exists()) {
      await setDoc(doc(db, role + "s", userId), {
        name: user.displayName,
        email: user.email,
        role: role,
        userId: userId,
        createdAt: new Date()
      });

      // 🔄 Redirect based on selected role
      redirectUser(role);
    } else {
      // ✅ Existing user → detect role automatically
      await redirectBasedOnDatabase(userId);
    }

  } catch (error) {
    alert(error.message);
    console.error(error);
  }
}


// ===============================
// 🔥 FORGOT PASSWORD FUNCTION
// ===============================
export async function forgotPassword(email) {
  try {
    if (!email) {
      alert("Please enter your email first");
      return;
    }

    await sendPasswordResetEmail(auth, email);

    alert("Password reset email sent! Check your inbox.");

  } catch (error) {
    alert(error.message);
    console.error(error);
  }
}


// ===============================
// HELPER: REDIRECT BY ROLE
// ===============================
function redirectUser(role) {
  if (role === "donor") {
    window.location.href = "../dashboards/donor-dashboard.html";
  } else if (role === "requester") {
    window.location.href = "../dashboards/requester-dashboard.html";
  } else if (role === "hospital") {
    window.location.href = "../dashboards/hospital-dashboard.html";
  }
}


// ===============================
// HELPER: FIND ROLE FROM DATABASE
// ===============================
async function redirectBasedOnDatabase(userId) {

  const donorDoc = await getDoc(doc(db, "donors", userId));
  const requesterDoc = await getDoc(doc(db, "requesters", userId));
  const hospitalDoc = await getDoc(doc(db, "hospitals", userId));

  if (donorDoc.exists()) {
    redirectUser("donor");
  } else if (requesterDoc.exists()) {
    redirectUser("requester");
  } else if (hospitalDoc.exists()) {
    redirectUser("hospital");
  } else {
    alert("User role not found!");
  }
}