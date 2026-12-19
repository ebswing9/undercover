// 단계 상태머신: 앱은 절대 혼자 넘기지 않고, 교사가 next/prev를 누를 때만 이동합니다.
export const PHASES = [
  'lobby', 'apply', 'rolesReveal',
  'r1_question', 'r1_choose', 'r1_speak', 'r1_reveal', 'r1_vote', 'r1_execute',
  'night1', 'morning1',
  'r2_question', 'r2_choose', 'r2_huddle', 'r2_speak', 'r2_jury', 'r2_execute',
  'night2', 'morning2',
  'r3_speak', 'r3_vote', 'result',
];
export const PHASE_LABEL = {
  lobby: '대기', apply: '역할 신청', rolesReveal: '역할 공개',
  r1_question: '1R 문제', r1_choose: '1R 선택', r1_speak: '1R 발표', r1_reveal: '1R 정답 공개',
  r1_vote: '1R 투표', r1_execute: '1R 처형', night1: '밤 1', morning1: '아침 1',
  r2_question: '2R 문제', r2_choose: '2R 선택', r2_huddle: '2R 작전타임', r2_speak: '2R 발표',
  r2_jury: '2R 배심원 판정', r2_execute: '2R 처형', night2: '밤 2', morning2: '아침 2',
  r3_speak: '3R 발표', r3_vote: '3R 최종 투표', result: '결과',
};
// 교사 참고용 권장값 (앱 동작에는 영향 없음, 설정에서 변경)
export const GUIDE = {
  r1_speak: '권장 진영별 3명 · 1인 30초 · 약 3분',
  r2_huddle: '권장 30초',
  r2_speak: '권장 진영별 3명 · 1인 30초 · 약 3분',
  r3_speak: '생존자 수에 맞춰 1인 약 45초',
  night1: '권장 1분', night2: '권장 1분',
};
export const idx = (p) => PHASES.indexOf(p);
export const nextPhase = (p) => PHASES[Math.min(idx(p) + 1, PHASES.length - 1)];
export const prevPhase = (p) => PHASES[Math.max(idx(p) - 1, 0)];
