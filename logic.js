// 순수 함수 모음 (DB·화면과 무관). 가상 학생 모드와 교사 화면이 함께 씁니다.
export const shuffle = (a, rng = Math.random) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};

/** 역할 배정: 언더커버 3(희망자 우선, 부족하면 플레이어 희망자 중), 의사 1, 더블 에이전트 1(일반 플레이어 중) */
export function assignRoles(ids, wants, rng = Math.random, cfg = {}) {
  const u = cfg.u ?? 3, d = cfg.d ?? 1, a = cfg.a ?? 1;
  const wantU = shuffle(ids.filter((i) => wants[i] === 'U'), rng);
  const rest = shuffle(ids.filter((i) => wants[i] !== 'U'), rng);
  const us = [...wantU, ...rest].slice(0, u);
  const others = shuffle(ids.filter((i) => !us.includes(i)), rng);
  const roles = {};
  us.forEach((i) => (roles[i] = 'undercover'));
  others.forEach((i, k) => (roles[i] = k < d ? 'doctor' : k < d + a ? 'agent' : 'player'));
  return roles;
}

/** 선택 상한. 플레이어 상한 = floor(전체*비율) - 3 (언더커버 3자리를 양쪽에 예약) */
export const playerCap = (total, ratio, u = 3) => Math.max(1, Math.floor(total * ratio) - u);

/** 트랜잭션 안에서 쓰는 함수: counts={A,B} 와 희망 진영 → 새 counts, 배정 결과 */
export function placeInCap(counts, side, cap) {
  const c = { A: counts?.A || 0, B: counts?.B || 0 };
  const other = side === 'A' ? 'B' : 'A';
  let assigned = side, forced = false;
  if (c[side] >= cap) { assigned = other; forced = true; }
  c[assigned]++;
  return { counts: c, assigned, forced };
}

/** 마감 시 미선택자 배정(남은 쪽 우선), 언더커버는 항상 오답 쪽으로 정정 */
export function finalizeChoices({ choices, alive, roles, wrong, cap, counts }, rng = Math.random) {
  const out = { ...choices };
  const c = { A: counts?.A || 0, B: counts?.B || 0 };
  for (const id of shuffle(alive, rng)) {
    if (roles[id] === 'undercover') { out[id] = wrong; continue; }
    if (!out[id]) { const s = c.A <= c.B ? 'A' : 'B'; out[id] = c[s] < cap ? s : (s === 'A' ? 'B' : 'A'); c[out[id]]++; }
  }
  return out;
}

/** 오답자 명단 */
export const wrongList = (final, answer) => Object.keys(final).filter((i) => final[i] !== answer);

/** 밤 지목 취합: 모든 언더커버의 1순위 → 2순위 → 3순위 순으로 중복 제거, 부족하면 무작위 */
export function mergePicks(picks, undercoverAlive, candidates, rng = Math.random) {
  const out = [];
  for (let r = 0; r < 3; r++)
    for (const u of undercoverAlive) {
      const t = picks[u]?.[r];
      if (t && candidates.includes(t) && !out.includes(t) && out.length < 3) out.push(t);
    }
  const pool = shuffle(candidates.filter((c) => !out.includes(c)), rng);
  while (out.length < 3 && pool.length) out.push(pool.pop());
  return out;
}

/** 밤 결과: 의사가 지목 대상 중 1명을 고르면 그 사람은 생존 */
export function resolveNight(targets, doctorPicks) { // 의사가 여러 명이면 각자 한 명씩 구조
  const picks = [].concat(doctorPicks).filter(Boolean).map(String);
  const savedL = targets.filter((t) => picks.includes(String(t)));
  return { targets, saved: savedL.length ? savedL : null, dead: targets.filter((t) => !savedL.includes(t)) };
}

/** 생존 언더커버 수별 지목 칸 수 */
export const picksPerUndercover = (n) => (n > 0 ? Math.ceil(3 / n) : 0); // 밤에 총 3명이 되도록 나눠 지목

/** 투표 집계: votes={투표자:[대상...]} → 득표 순 정렬 + 커트라인 동점 */
export function tally(votes, n) {
  const cnt = {};
  Object.values(votes).flat().forEach((t) => (cnt[t] = (cnt[t] || 0) + 1));
  const rank = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
  if (rank.length <= n) return { rank, winners: rank.map((r) => r[0]), tied: [] };
  const cut = rank[n - 1][1];
  const sure = rank.filter((r) => r[1] > cut).map((r) => r[0]);
  const edge = rank.filter((r) => r[1] === cut).map((r) => r[0]);
  return sure.length + edge.length <= n
    ? { rank, winners: [...sure, ...edge], tied: [] }
    : { rank, winners: sure, tied: edge, need: n - sure.length }; // 교사가 동점 결정
}

/** 발표자 추첨: 이전 발표자를 우선 제외 */
export function pickSpeakers(pool, history, n, rng = Math.random) {
  const fresh = shuffle(pool.filter((i) => !history.includes(i)), rng);
  const old = shuffle(pool.filter((i) => history.includes(i)), rng);
  return [...fresh, ...old].slice(0, n);
}

/** 각성 필요 여부: 언더커버 전원 사망 + 더블 에이전트 생존 + 아직 미각성 → 교사 화면 알림용 */
export const needAwaken = (g) =>
  !g.awakened && g.agentAlive && g.undercoverAlive === 0;

/** 최종 판정 */
export function finalResult({ caught, awakened, agentCaught, total = 3 }) {
  if (awakened) return agentCaught ? 'players' : 'undercover';
  if (caught >= total) return 'players';
  if (total >= 3 && caught === total - 1) return 'draw';
  return 'undercover';
}

/** 3라운드 1인 발표 시간(참고용) */
export const r3PerPerson = (secLeft, alive) => Math.floor(secLeft / Math.max(alive, 1));
