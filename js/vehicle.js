import { db } from './firebase-config.js';
import {
  collection, doc, getDocs, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

export async function getAllCenters() {
  const snap = await getDocs(query(collection(db, 'centers'), orderBy('order')));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getVehiclesByCenter(centerId) {
  const snap = await getDocs(query(
    collection(db, 'vehicles'),
    where('centerId', '==', centerId),
    orderBy('createdAt')
  ));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getAllVehicles() {
  const snap = await getDocs(query(collection(db, 'vehicles'), orderBy('centerId')));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addVehicle(data) {
  return addDoc(collection(db, 'vehicles'), { ...data, status: 'active', createdAt: serverTimestamp() });
}

export async function updateVehicle(vehicleId, data) {
  await updateDoc(doc(db, 'vehicles', vehicleId), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteVehicle(vehicleId) {
  await deleteDoc(doc(db, 'vehicles', vehicleId));
}
