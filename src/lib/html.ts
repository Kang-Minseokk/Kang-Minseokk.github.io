// 밖에서 들어온 글자를 HTML에 넣을 때 쓴다. 속성값(따옴표 안)에도 안전하다.
const MAP: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escHtml = (t: unknown) => String(t ?? '').replace(/[&<>"']/g, (c) => MAP[c]);
