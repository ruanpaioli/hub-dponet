// Ícones em traço de 24px, coloridos por currentColor
const paths = {
  true:'<path d="m5 12 4 4L19 6"/>', false:'<path d="m6 6 12 12M18 6 6 18"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',play:'<path d="m9 5 10 7-10 7Z"/>',
  // Bônus
  skip:'<path d="M4 12h12M12 6l6 6-6 6M20 5v14"/>',
  life:'<rect x="2" y="4" width="20" height="12" rx="3" fill="currentColor" stroke="none"/><path d="M6 8h2m3 0h2m3 0h2" stroke="#ffffff"/><circle cx="6" cy="19" r="2" fill="currentColor"/><circle cx="18" cy="19" r="2" fill="currentColor"/>',
  time:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  coal:'<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M12 2v3"/>',
  route:'<path d="M12 2 20.7 7v10L12 22l-8.7-5V7Z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  express:'<path d="m13 2-8 12h6l-1 8 9-13h-7Z" fill="currentColor" stroke="none"/>',
  shield:'<path d="m12 2 9 4v6q-1 7-9 10Q4 19 3 12V6Z" fill="currentColor"/><path d="m7 12 3 3 7-7" stroke="#ffffff"/>',
  turbo:'<path d="M2 9 12 4l10 5-10 5Z"/><path d="M6 11v5q6 4 12 0v-5M22 9v6"/>',
  both:'<path d="m3 12 4 4 7-8M10 16l1 1 10-11"/>',
  double:'<rect x="1" y="5" width="9" height="12" rx="2"/><rect x="14" y="5" width="9" height="12" rx="2"/><path d="M10 12h4M3 20h5m8 0h5"/>',
  clover:'<path d="M9 2h6v3h4v6h-3v4h3v6H5v-6h3v-4H5V5h4Z"/><path d="M12 9v6M9 12h6"/>',
  // Temas
  conceitos:'<path d="M4 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4ZM20 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6Z"/>',
  direitos:'<circle cx="12" cy="7" r="4"/><path d="M4 21q0-7 8-7t8 7"/>',
  bases:'<path d="M12 3v18M7 21h10M4 7h16M7 7l-3 7a3 3 0 0 0 6 0Zm10 0-3 7a3 3 0 0 0 6 0Z"/>',
  seguranca:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  golpes:'<path d="M2 12q6-7 13-2l6-4v12l-6-4q-7 5-13-2Z"/><circle cx="7" cy="11" r="1" fill="currentColor"/>',
  incidentes:'<path d="M12 3 2 20h20Z"/><path d="M12 10v4M12 17v.1"/>',
  anpd:'<path d="M3 21h18M5 18V10m5 8v-8m4 8v-8m5 8V10M2 8l10-5 10 5Z"/>',
  diaadia:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18"/>',
  novembroazul:'<path d="M12 11c-2-2-5-2-6 0-1 2-3 3-5 2 1 4 6 5 9 2l2-2 2 2c3 3 8 2 9-2-2 1-4 0-5-2-1-2-4-2-6 0Z" fill="currentColor" stroke-width="1.5"/>',
  // Interface
  sound:'<path d="m3 9 4 0 5-5v16l-5-5H3ZM16 8q5 4 0 8M19 4q9 8 0 16"/>',
  mute:'<path d="m3 9 4 0 5-5v16l-5-5H3ZM17 8l6 8m0-8-6 8"/>',
  settings:'<path d="M20 10 22.5 10.3V13.7L20 14 19 16.2 20.6 18.2 18.2 20.6 16.2 19 14 20 13.7 22.5H10.3L10 20 7.8 19 5.8 20.6 3.4 18.2 5 16.2 4 14 1.5 13.7V10.3L4 10 5 7.8 3.4 5.8 5.8 3.4 7.8 5 10 4 10.3 1.5H13.7L14 4 16.2 5 18.2 3.4 20.6 5.8 19 7.8Z" stroke-width="2"/><circle cx="12" cy="12" r="3.3" stroke-width="2"/>',
  trophy:'<path d="M7 3h10v7q0 7-5 7t-5-7ZM7 5H3q0 8 5 8M17 5h4q0 8-5 8M12 17v4M7 22h10"/>',
  share:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  help:'<circle cx="12" cy="12" r="10"/><path d="M9 8c0-4 8-4 7 1 0 2-4 2-4 6M12 18v.1"/>',
  newsletter:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
};
// Cores da marca DPOnet e tons de apoio
export const COLORS = {life:'#243155',skip:'#0763a0',time:'#b8860b',coal:'#8a5a3c',route:'#0763a0',express:'#ba2980',shield:'#0763a0',turbo:'#5b8a1e',both:'#7a4fa0',double:'#243155',clover:'#ba2980',
  conceitos:'#0763a0',direitos:'#ba2980',bases:'#7a4fa0',seguranca:'#243155',golpes:'#c2571a',incidentes:'#b3261e',anpd:'#4a5a78',diaadia:'#5b8a1e',novembroazul:'#0763a0'};
export function icon(id,cls='') {
  const drawing=id==='life'&&cls.includes('lost')?'<rect x="2" y="4" width="20" height="12" rx="3"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>':paths[id]||paths.conceitos;
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawing}</svg>`;
}
