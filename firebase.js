import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getDatabase, ref, get, set, update, push, onValue, runTransaction, serverTimestamp }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
import { placeInCap } from './logic.js';

// ★ Firebase 콘솔 > 프로젝트 설정 > 웹 앱의 설정값으로 교체하세요. (로그인 기능은 쓰지 않습니다)
const config = {
  apiKey: 'YOUR_API_KEY', authDomain: 'YOUR_PROJECT.firebaseapp.com',
  databaseURL: 'https://YOUR_PROJECT-default-rtdb.firebaseio.com',
  projectId: 'YOUR_PROJECT', appId: 'YOUR_APP_ID',
};
export const GAME = new URLSearchParams(location.search).get('g') || 'class1'; // 반마다 ?g=3-2 처럼 분리
const app = initializeApp(config);
export const db = getDatabase(app);
export const R = (path) => ref(db, `games/${GAME}/${path}`);   // 반별 데이터
export const G = (path) => ref(db, path);                       // 전체 공통 데이터(관리자 PIN)
export const login = async () => ''; // 로그인 없음 (다른 파일과의 호환용)
export { get, set, update, push, onValue, runTransaction, serverTimestamp };

let offset = 0;
onValue(ref(db, '.info/serverTimeOffset'), (s) => (offset = s.val() || 0));
export const now = () => Date.now() + offset;
export const startTimer = (sec) => set(R('timer'), { endAt: now() + sec * 1000, sec });
export const stopTimer = () => set(R('timer'), null);
export const remaining = (t) => (t ? Math.max(0, Math.ceil((t.endAt - now()) / 1000)) : 0);

export async function chooseSide(round, uid, side, cap) {
  let result;
  await runTransaction(R(`rounds/${round}/counts`), (cur) => { result = placeInCap(cur, side, cap); return result.counts; });
  await set(R(`rounds/${round}/choices/${uid}`), { side: result.assigned, forced: result.forced, at: serverTimestamp() });
  return result;
}
