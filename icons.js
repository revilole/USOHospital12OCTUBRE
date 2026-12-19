/* Dibujos (SVG) · © 2026 Oliver Soria Rubio */
const S=(b)=>'<svg viewBox="0 0 32 32">'+b+'</svg>';
const K='stroke="#1A1918" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
const ICO=Object.assign({},ICO0,{
 book:S(`<path d="M4 7c4-2 8-2 12 1v19c-4-3-8-3-12-1z" fill="#D7191A" ${K}/><path d="M28 7c-4-2-8-2-12 1v19c4-3 8-3 12-1z" fill="#D7191A" ${K}/><path d="M7 12c2-1 4-1 6 0M7 16c2-1 4-1 6 0M19 12c2-1 4-1 6 0M19 16c2-1 4-1 6 0" stroke="#1A1918" stroke-width="1.3" fill="none"/>`),
 city:S(`<rect x="4" y="12" width="10" height="16" fill="#D7191A" ${K}/><rect x="14" y="5" width="14" height="23" fill="#D7191A" ${K}/><path d="M17 9h3M22 9h3M17 13h3M22 13h3M17 17h3M22 17h3M7 16h4M7 20h4" stroke="#FFFFFF" stroke-width="2"/><rect x="19" y="22" width="4" height="6" fill="#FFFFFF" ${K}/>`),
 scale:S(`<path d="M16 4v23M9 28h14" ${K} fill="none" stroke-width="2.4"/><path d="M6 9h20" ${K} stroke-width="2.4"/><path d="M6 9l-4 9h8z" fill="#D7191A" ${K}/><path d="M26 9l-4 9h8z" fill="#D7191A" ${K}/><path d="M2 18a4 3 0 0 0 8 0M22 18a4 3 0 0 0 8 0" fill="#FFFFFF" ${K}/><circle cx="16" cy="5" r="2.5" fill="#D7191A" ${K}/>`),
 coin:S(`<ellipse cx="16" cy="22" rx="11" ry="5" fill="#D7191A" ${K}/><ellipse cx="16" cy="18" rx="11" ry="5" fill="#D7191A" ${K}/><ellipse cx="16" cy="13" rx="11" ry="5" fill="#D7191A" ${K}/><path d="M18.5 10.8c-1-.8-4-.9-4.5.8-.6 2 4.7 1.4 4.6 3.3-.1 1.6-3.2 1.6-4.6.7M16.2 9.3v6.9" stroke="#A50F0E" stroke-width="1.4" fill="none"/>`),
 mic:S(`<rect x="11" y="3" width="10" height="16" rx="5" fill="#D7191A" ${K}/><path d="M7 14a9 9 0 0 0 18 0M16 23v5M11 28h10" fill="none" ${K} stroke-width="2.2"/>`),
 send:S(`<path d="M4 15L28 5 21 28 15 18z" fill="#D7191A" ${K}/><path d="M15 18L28 5" ${K}/>`),
 home:S(`<path d="M4 15L16 5l12 10" fill="none" ${K} stroke-width="2.4"/><path d="M7 13v14h18V13" fill="#D7191A" ${K}/><rect x="13" y="19" width="6" height="8" fill="#D7191A" ${K}/>`),
 pin:S(`<path d="M16 29s-9-9-9-16a9 9 0 0 1 18 0c0 7-9 16-9 16z" fill="#D7191A" ${K}/><circle cx="16" cy="13" r="3.5" fill="#FFFFFF" ${K}/>`),
 how:S(`<circle cx="16" cy="16" r="12" fill="#D7191A" ${K}/><path d="M10 16h9M15 11l5 5-5 5" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
 why:S(`<circle cx="16" cy="16" r="12" fill="#D7191A" ${K}/><path d="M12 12.5a4 4 0 1 1 5.5 3.7c-1 .5-1.5 1.2-1.5 2.3v1" fill="none" stroke="#1A1918" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="23.5" r="1.6" fill="#1A1918"/>`),
 speaker:S(`<path d="M4 12h6l7-6v20l-7-6H4z" fill="#D7191A" ${K}/><path d="M21 11a6 6 0 0 1 0 10M24 7a11 11 0 0 1 0 18" fill="none" ${K} stroke-width="2.2"/>`),
 back:S(`<path d="M20 6L10 16l10 10" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),
 doc:S(`<path d="M7 3h13l6 6v20H7z" fill="#FFFFFF" ${K}/><path d="M20 3v6h6" fill="#FBE3E2" ${K}/><path d="M11 14h11M11 18h11M11 22h8" stroke="#D7191A" stroke-width="2"/>`),
 cross:S(`<rect x="4" y="4" width="24" height="24" rx="6" fill="#FFFFFF" ${K}/><path d="M13 8h6v5h5v6h-5v5h-6v-5H8v-6h5z" fill="#D7191A" ${K}/>`),
 medal:S(`<path d="M10 3l4 9M22 3l-4 9" stroke="#D7191A" stroke-width="4"/><circle cx="16" cy="20" r="8" fill="#D7191A" ${K}/><path d="M16 15l1.6 3.3 3.6.4-2.7 2.4.8 3.5-3.3-1.8-3.3 1.8.8-3.5-2.7-2.4 3.6-.4z" fill="#FFFFFF" stroke="#1A1918" stroke-width="1"/>`),
 gift:S(`<rect x="5" y="13" width="22" height="15" fill="#D7191A" ${K}/><rect x="3" y="9" width="26" height="5" fill="#D7191A" ${K}/><path d="M16 9v19" stroke="#D7191A" stroke-width="3.5"/><path d="M16 9c-3-6-9-4-6 0M16 9c3-6 9-4 6 0" fill="none" ${K}/>`),
 moon:S(`<path d="M22 4a12 12 0 1 0 6 16A10 10 0 0 1 22 4z" fill="#D7191A" ${K}/><circle cx="8" cy="8" r="1.4" fill="#1A1918"/>`),
 mega:S(`<path d="M4 13h5l14-7v20L9 19H4z" fill="#D7191A" ${K}/><path d="M9 19l2 8h4l-2-8" fill="#FFFFFF" ${K}/><path d="M26 12v8" ${K} stroke-width="2.4"/>`),
 door:S(`<rect x="7" y="3" width="18" height="26" fill="#5A5755" ${K}/><rect x="10" y="6" width="12" height="9" fill="#DDD6D4" ${K}/><circle cx="21" cy="19" r="1.6" fill="#D7191A" ${K}/>`),
 shirt:S(`<path d="M11 4l5 3 5-3 7 5-3 5-3-2v16H10V12l-3 2-3-5z" fill="#D7191A" ${K}/><path d="M13 4c1 3 5 3 6 0" fill="none" ${K}/>`),
 baby:S(`<circle cx="16" cy="17" r="11" fill="#D7191A" ${K}/><circle cx="12" cy="16" r="1.6" fill="#1A1918"/><circle cx="20" cy="16" r="1.6" fill="#1A1918"/><path d="M13 21c2 1.5 4 1.5 6 0" fill="none" ${K}/><path d="M14 6c0-3 5-3 4 0" fill="none" ${K}/>`),
 bottle:S(`<rect x="10" y="10" width="12" height="19" rx="4" fill="#FFFFFF" ${K}/><path d="M12 10V7h8v3" fill="#D7191A" ${K}/><path d="M14 7c0-3 4-3 4 0" fill="#D7191A" ${K}/><path d="M10 18h12" stroke="#D7191A" stroke-width="2"/>`),
 warn:S(`<path d="M16 3L30 28H2z" fill="#D7191A" ${K}/><path d="M16 11v9" stroke="#1A1918" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="24" r="1.8" fill="#1A1918"/>`),
 chair:S(`<path d="M8 4h16v12H8z" fill="#D7191A" ${K}/><path d="M6 16h20v4H6zM9 20l-2 8M23 20l2 8" fill="#A50F0E" ${K}/>`),
 swap:S(`<path d="M5 11h19l-5-5M27 21H8l5 5" fill="none" stroke="#D7191A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`),
 table:S(`<rect x="3" y="5" width="26" height="22" rx="3" fill="#FFFFFF" ${K}/><path d="M3 11h26M3 17h26M3 22h26M12 5v22M21 5v22" stroke="#1A1918" stroke-width="1.4"/><rect x="3" y="5" width="26" height="6" rx="2" fill="#D7191A" ${K}/>`),
 old:S(`<path d="M6 4h16l4 4v20H6z" fill="#D7191A" ${K}/><path d="M10 12h12M10 16h12M10 20h8" stroke="#5A5755" stroke-width="2"/>`),
});
const LIMPI=`<svg viewBox="0 0 120 120" class="limpi lp-viva" aria-label="Limpi"><defs><radialGradient id="lbG" cx="36%" cy="30%" r="72%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#D7191A"/><stop offset="1" stop-color="#D7191A"/></radialGradient></defs>
<circle cx="40" cy="22" r="8" fill="#FBE3E2" stroke="#1A1918" stroke-width="2.5"/><circle cx="56" cy="15" r="10" fill="#FBE3E2" stroke="#1A1918" stroke-width="2.5"/><circle cx="71" cy="22" r="7" fill="#FBE3E2" stroke="#1A1918" stroke-width="2.5"/>
<circle cx="54" cy="64" r="40" fill="url(#lbG)" stroke="#1A1918" stroke-width="3.2"/>
<ellipse cx="38" cy="42" rx="11" ry="6.5" fill="#FFFFFF" opacity=".85" transform="rotate(-32 38 42)"/>
<g class="lp-ojo lp-o1"><ellipse cx="42" cy="62" rx="7.5" ry="9.5" fill="#FFFFFF" stroke="#1A1918" stroke-width="2.6"/><circle cx="44" cy="64" r="4.4" fill="#1A1918"/><circle cx="45.6" cy="62" r="1.5" fill="#FFFFFF"/></g><path class="lp-feliz" d="M34.5 65 Q42 57 49.5 65" fill="none" stroke="#1A1918" stroke-width="3.2" stroke-linecap="round"/>
<g class="lp-ojo lp-o2"><ellipse cx="64" cy="62" rx="7.5" ry="9.5" fill="#FFFFFF" stroke="#1A1918" stroke-width="2.6"/><circle cx="66" cy="64" r="4.4" fill="#1A1918"/><circle cx="67.6" cy="62" r="1.5" fill="#FFFFFF"/></g><path class="lp-feliz" d="M56.5 65 Q64 57 71.5 65" fill="none" stroke="#1A1918" stroke-width="3.2" stroke-linecap="round"/>
<circle cx="32" cy="77" r="4.5" fill="#D7191A" opacity=".75"/><circle cx="74" cy="77" r="4.5" fill="#D7191A" opacity=".75"/>
<g class="lp-boca"><path d="M44 78 Q54 90 64 78 Z" fill="#D7191A" stroke="#1A1918" stroke-width="2.6" stroke-linejoin="round"/><path d="M49 84 Q54 87 59 84" fill="none" stroke="#D7191A" stroke-width="2.4" stroke-linecap="round"/></g><ellipse class="lp-habla" cx="54" cy="82" rx="9" ry="6" fill="#8E0E0F" stroke="#1A1918" stroke-width="2.4"/>
<path d="M95 86 L110 104" stroke="#1A1918" stroke-width="10" stroke-linecap="round"/><path d="M95 86 L110 104" stroke="#D7191A" stroke-width="6" stroke-linecap="round"/>
<circle cx="88" cy="76" r="14" fill="#FBE3E2" fill-opacity=".55" stroke="#1A1918" stroke-width="4.5"/><path d="M80 70 a9 9 0 0 1 8-4" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
<path d="M16 34l2.6 5.4 5.4 2.6-5.4 2.6L16 50l-2.6-5.4L8 42l5.4-2.6z" fill="#D7191A" stroke="#1A1918" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M96 30l1.8 3.6 3.6 1.8-3.6 1.8L96 41l-1.8-3.8L90.6 35.4l3.6-1.8z" fill="#D7191A" stroke="#1A1918" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
