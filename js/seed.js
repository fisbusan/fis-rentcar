import { db } from './firebase-config.js';
import {
  doc, setDoc, collection, addDoc, getDocs, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const CENTERS = [
  { id: 'daejeon',   name: '대전', location: '대전광역시', order: 1 },
  { id: 'daegu',     name: '대구', location: '대구광역시', order: 2 },
  { id: 'gwangju',   name: '광주', location: '광주광역시', order: 3 },
  { id: 'gangneung', name: '강릉', location: '강원특별자치도 강릉시', order: 4 },
  { id: 'busan',     name: '부산', location: '부산광역시', order: 5 },
];

export async function seedData(onProgress) {
  // 이미 데이터가 있으면 중단
  const existing = await getDocs(collection(db, 'centers'));
  if (!existing.empty) {
    throw new Error('이미 초기 데이터가 존재합니다.');
  }

  for (const center of CENTERS) {
    onProgress?.(`센터 생성 중: ${center.name}`);
    await setDoc(doc(db, 'centers', center.id), {
      name: center.name,
      location: center.location,
      order: center.order,
      createdAt: serverTimestamp()
    });

    for (let i = 1; i <= 2; i++) {
      onProgress?.(`  차량 ${i} 생성 중`);
      await addDoc(collection(db, 'vehicles'), {
        centerId: center.id,
        centerName: center.name,
        plateNumber: '',
        vehicleType: '',
        modelYear: '',
        status: 'active',
        createdAt: serverTimestamp()
      });
    }
  }
  onProgress?.('완료!');
}
