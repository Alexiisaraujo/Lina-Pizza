/* Configuração pública do Firebase da LINA PIZZA.
   Estes dados identificam o projeto web; nunca coloque senhas ou chaves privadas aqui.
   Proteja os dados com Firebase Authentication e regras do Firestore. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCrIiPUVivhy_1vuBWRFUVMHP0UzMifJeA",
  authDomain: "lina-pizza.firebaseapp.com",
  projectId: "lina-pizza",
  storageBucket: "lina-pizza.firebasestorage.app",
  messagingSenderId: "496093456044",
  appId: "1:496093456044:web:e2d6af8e1b82a1933b6109",
  measurementId: "G-6NH6TJ9S7X"
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
