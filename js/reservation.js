import { db } from './firebase-config.js';
import {
  collection, doc, getDocs, addDoc, updateDoc,
  query, where, orderBy, runTransaction, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { isOverlapping } from './timeslot.js';

export async function getReservationsByVehicleDate(vehicleId, date) {
  const snap = await getDocs(query(
    collection(db, 'reservations'),
    where('vehicleId', '==', vehicleId),
    where('date', '==', date)
  ));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getReservationsByCenterDate(centerId, date) {
  const snap = await getDocs(query(
    collection(db, 'reservations'),
    where('centerId', '==', centerId),
    where('date', '==', date)
  ));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getMyReservations(userId) {
  const snap = await getDocs(query(
    collection(db, 'reservations'),
    where('userId', '==', userId),
    orderBy('date', 'desc'),
    orderBy('startHour', 'desc')
  ));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getAllReservations() {
  const snap = await getDocs(query(
    collection(db, 'reservations'),
    orderBy('date', 'desc')
  ));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function createReservation({ vehicleId, centerId, userId, userEmail, userName, date, startHour, endHour, purpose, vehicleLabel, centerName }) {
  await runTransaction(db, async (tx) => {
    const q = query(
      collection(db, 'reservations'),
      where('vehicleId', '==', vehicleId),
      where('date', '==', date),
      where('status', '==', 'confirmed')
    );
    const snap = await getDocs(q);
    const existing = snap.docs.map(d => ({ id: d.id, ...d.data() }));

    if (isOverlapping(existing, startHour, endHour)) {
      throw new Error('선택한 시간에 이미 예약이 있습니다. 다른 시간을 선택해주세요.');
    }

    const ref = doc(collection(db, 'reservations'));
    tx.set(ref, {
      vehicleId, centerId, userId, userEmail, userName,
      date, startHour, endHour,
      purpose: purpose || '',
      vehicleLabel, centerName,
      status: 'confirmed',
      createdAt: serverTimestamp()
    });
  });
}

export async function cancelReservation(reservationId) {
  await updateDoc(doc(db, 'reservations', reservationId), {
    status: 'cancelled',
    cancelledAt: serverTimestamp()
  });
}
