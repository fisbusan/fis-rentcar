import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ⚠️ Firebase 콘솔(console.firebase.google.com)에서 발급받은 값으로 교체하세요
export const firebaseConfig = {
  apiKey: "AIzaSyA9QR8udgb0e-XZwpIKmo3KNQ_UiYVkhD8",
  authDomain: "fis-rentcar.firebaseapp.com",
  projectId: "fis-rentcar",
  storageBucket: "fis-rentcar.firebasestorage.app",
  messagingSenderId: "958707614179",
  appId: "1:958707614179:web:f34ca738b4f01027b860d6"
};

// ⚠️ EmailJS 설정 (https://emailjs.com 에서 무료 가입 후 발급)
export const emailjsConfig = {
  serviceId: 'service_yivd39a',
  templateId: 'template_pkd9y01',
  publicKey: 'mK-LTvsnuzEeJzZ7u'
};

// ⚠️ 보안 솔트: 배포 전 반드시 변경하세요 (영문+숫자 20자 이상 권장)
export const APP_SALT = 'FIS@2026!xK9mR3vQpL7nJ2wZ8dY4hT6bN1cE5gA';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
