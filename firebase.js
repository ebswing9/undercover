import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInAnonymously } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getDatabase, ref, get, set, update, push, onValue, runTransaction, serverTimestamp }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js';
import { placeInCap } from './logic.js';

// ★ Firebase 콘솔 > 프로젝트 설정 > 웹 앱의 설정값으로 교체하세요.
const config = {
  apiKey: "AIzaSyDKI-61nIeGTBIB3CzcwX4LqPMAbVYF02g",
  authDomain: "undercover-31b90.firebaseapp.com",
  databaseURL: "https://undercover-31b90-default-rtdb.firebaseio.com",
  projectId: "undercover-31b90",
  appId: "1:619804874930:web:a98563b626a4ba53b351ab"
};
export const GAME = new URLSearchParams(location.search).get('g') || 'class1'; // 반마다 ?g=3-2 처럼 분리

const app = initializeApp(config);
export const auth = getAuth(app);
export const db = getDatabase(app);
export const R = (path) => ref(db, `games/${GAME}/${path}`);
export const login = async () => (auth.currentUser || (await signInAnonymously(auth)).user).uid;
export { get, set, update, push, onValue, runTransaction, serverTimestamp };

// 서버 시각 보정: 모든 기기가 같은 종료 시각으로 타이머를 맞춥니다.
let offset = 0;
onValue(ref(db, '.info/serverTimeOffset'), (s) => (offset = s.val() || 0));
export const now = () => Date.now() + offset;
export const startTimer = (sec) => set(R('timer'), { endAt: now() + sec * 1000, sec });
export const stopTimer = () => set(R('timer'), null);
export const remaining = (t) => (t ? Math.max(0, Math.ceil((t.endAt - now()) / 1000)) : 0);

/** 선택 상한 트랜잭션: 초과하면 반대쪽에 자동 배정 (유일하게 앱이 자동으로 하는 처리) */
export async function chooseSide(round, uid, side, cap) {
  let result;
  await runTransaction(R(`rounds/${round}/counts`), (cur) => {
    const r = placeInCap(cur, side, cap);
    result = r;
    return r.counts;
  });
  await set(R(`rounds/${round}/choices/${uid}`), { side: result.assigned, forced: result.forced, at: serverTimestamp() });
  return result;
}
