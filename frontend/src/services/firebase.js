import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBODUmirl_ntW5rwulmY6CDn5myQNYKAcc",
  authDomain: "medical-ai-assistant-adfe0.firebaseapp.com",
  projectId: "medical-ai-assistant-adfe0",
  storageBucket: "medical-ai-assistant-adfe0.firebasestorage.app",
  messagingSenderId: "464706202228",
  appId: "1:464706202228:web:9836ab10b2b3db5144bf21"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);