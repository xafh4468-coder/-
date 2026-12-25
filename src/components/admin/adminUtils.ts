import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export async function logAdminAction(
  adminId: string,
  adminEmail: string,
  action: string,
  targetType: string,
  targetId = '',
  details = ''
) {
  try {
    await addDoc(collection(db, 'activity_logs'), {
      adminId: adminId.slice(0, 128),
      adminEmail: adminEmail.slice(0, 200),
      action: action.slice(0, 120),
      targetType: targetType.slice(0, 80),
      targetId: targetId.slice(0, 128),
      details: details.slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Audit write is best-effort alongside primary mutation
  }
}
