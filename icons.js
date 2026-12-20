// 공통 SVG 아이콘 (이모지 대신). 글 안에 [[이름]] 또는 [[이름:크기px]] 로 쓰면 hy()가 아이콘으로 바꿔 줍니다.
const P = {
  mask: '<path d="M3 12h18M5.5 12L8 5h8l2.5 7"/><circle cx="8.5" cy="17" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/><path d="M11 17h2"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  scale: '<path d="M12 3v18M6 21h12M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c5 0 8.5 4 10 6-.6.9-1.6 2-2.9 3.1M6.6 6.6C4.4 8 2.9 10 2 12c1.5 2 5 6 10 6 1.5 0 2.8-.3 4-.8M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
};
export const ic = (n, px) => `<svg class="ic" viewBox="0 0 24 24" ${px ? `style="width:${px}px;height:${px}px"` : ''}>${P[n] || ''}</svg>`;
export const hy = (s) => s.replace(/\[\[([\w-]+)(?::(\d+))?\]\]/g, (_, n, z) => ic(n, z));
