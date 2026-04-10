import { auth, db, emailjsConfig, APP_SALT } from './firebase-config.js';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  doc, getDoc, setDoc, deleteDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const ALLOWED_DOMAIN = '@fis.kr';

export function validateDomain(email) {
  return email.toLowerCase().endsWith(ALLOWED_DOMAIN);
}

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function getFirebasePassword(email) {
  return sha256(email.toLowerCase() + APP_SALT);
}

function emailToKey(email) {
  return btoa(email.toLowerCase()).replace(/=/g, '');
}

export async function sendOTP(email) {
  if (!validateDomain(email)) throw new Error(`${ALLOWED_DOMAIN} 이메일만 사용 가능합니다.`);

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const hashedOTP = await sha256(otp);
  const expiry = Date.now() + 10 * 60 * 1000; // 10분

  await setDoc(doc(db, 'otps', emailToKey(email)), {
    hashedOTP,
    expiry,
    createdAt: serverTimestamp()
  });

  // EmailJS로 발송
  await emailjs.send(
    emailjsConfig.serviceId,
    emailjsConfig.templateId,
    { to_email: email, otp_code: otp, valid_minutes: 10 },
    emailjsConfig.publicKey
  );
}

export async function verifyOTPAndLogin(email, otp) {
  const key = emailToKey(email);
  const otpDoc = await getDoc(doc(db, 'otps', key));

  if (!otpDoc.exists()) throw new Error('인증번호 요청 내역이 없습니다. 다시 요청해주세요.');

  const { hashedOTP, expiry } = otpDoc.data();
  if (Date.now() > expiry) {
    await deleteDoc(doc(db, 'otps', key));
    throw new Error('인증번호가 만료되었습니다. 다시 요청해주세요.');
  }

  const hashedInput = await sha256(otp.trim());
  if (hashedInput !== hashedOTP) throw new Error('인증번호가 올바르지 않습니다.');

  await deleteDoc(doc(db, 'otps', key)); // 일회성 삭제

  const password = await getFirebasePassword(email);
  const normalizedEmail = email.toLowerCase();

  try {
    const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
    await ensureUserProfile(credential.user);
    return credential.user;
  } catch (err) {
    if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
      const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      await setDoc(doc(db, 'users', credential.user.uid), {
        email: normalizedEmail,
        displayName: normalizedEmail.split('@')[0],
        role: 'user',
        createdAt: serverTimestamp()
      });
      return credential.user;
    }
    throw err;
  }
}

async function ensureUserProfile(user) {
  const profileRef = doc(db, 'users', user.uid);
  const snap = await getDoc(profileRef);
  if (!snap.exists()) {
    await setDoc(profileRef, {
      email: user.email,
      displayName: user.email.split('@')[0],
      role: 'user',
      createdAt: serverTimestamp()
    });
  }
}

export async function createUserByAdmin(email) {
  if (!validateDomain(email)) throw new Error(`${ALLOWED_DOMAIN} 이메일만 사용 가능합니다.`);
  const normalizedEmail = email.toLowerCase();
  const password = await getFirebasePassword(normalizedEmail);

  const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
  await setDoc(doc(db, 'users', credential.user.uid), {
    email: normalizedEmail,
    displayName: normalizedEmail.split('@')[0],
    role: 'user',
    createdAt: serverTimestamp()
  });
  // 관리자는 자신의 세션 유지
  return credential.user;
}

export async function logout() {
  await signOut(auth);
}

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { uid, ...snap.data() } : null;
}
