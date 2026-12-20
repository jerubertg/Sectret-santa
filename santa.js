const R=(x,y,s,d,n)=>`<g transform="translate(${x} ${y}) scale(${s})">
<rect class="leg" style="animation-delay:${d}s" x="8" y="20" width="5" height="26" rx="2.5" fill="#5a3818"/>
<rect class="leg b" style="animation-delay:${d}s" x="50" y="20" width="5" height="26" rx="2.5" fill="#5a3818"/>
<ellipse cx="36" cy="18" rx="30" ry="14" fill="#8a5a2b"/><ellipse cx="38" cy="26" rx="22" ry="5" fill="#c9a06a"/><circle cx="6" cy="10" r="4" fill="#fff"/>
<rect class="leg b" style="animation-delay:${d}s" x="17" y="20" width="5" height="26" rx="2.5" fill="#7a4d24"/>
<rect class="leg" style="animation-delay:${d}s" x="59" y="20" width="5" height="26" rx="2.5" fill="#7a4d24"/>
<path d="M56 10L68-8 80 0 68 26Z" fill="#8a5a2b"/><path d="M62 14Q66 22 70 20" stroke="#c62835" stroke-width="4" fill="none"/><circle cx="66" cy="22" r="3" fill="#ffd86b"/>
<ellipse cx="80" cy="-2" rx="11" ry="8" fill="#8a5a2b" transform="rotate(-15 80 -2)"/><ellipse cx="89" cy="2" rx="6" ry="5" fill="#c9a06a"/>
<ellipse cx="73" cy="-10" rx="3" ry="6" fill="#6b4220" transform="rotate(-25 73 -10)"/><circle cx="82" cy="-4" r="1.7" fill="#111"/>
<path d="M78-9Q73-24 80-31M77-17Q86-22 88-31M74-14Q67-20 69-28" stroke="#d9c7a0" stroke-width="2.2" fill="none" stroke-linecap="round"/>
${n?'<circle class="glow" cx="94" cy="1" r="9" fill="#ff3b3b"/><circle cx="94" cy="1" r="3.4" fill="#ff2a2a"/>':'<circle cx="94" cy="1" r="2.6" fill="#2b1a10"/>'}</g>`;
export const santaSvg=()=>`<svg viewBox="-12 -42 310 132" aria-hidden="true"><g class="bob">
${[0,1,2,3,4].map(i=>`<circle class="sp" style="animation-delay:${i*.24}s" cx="${-4-i*2}" cy="${46+i*4}" r="${2.4-i*.2}" fill="#ffe9a0"/>`).join('')}
${R(112,38,.92,.12,0)}${R(196,34,1,0,1)}
<path d="M82 48Q130 50 172 58M172 58Q220 58 262 57" stroke="#ffd86b" stroke-width="1.2" fill="none"/>
<g transform="translate(0 30)">
<path d="M-6 50Q-2 58 10 56H80Q94 56 92 42" stroke="#ffd86b" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 44V56M64 44V56" stroke="#ffd86b" stroke-width="2"/>
<path d="M0 10Q2 38 20 44H75Q82 30 80 6Q60 20 40 14Q20 8 0 10Z" fill="#c62835"/><path d="M8 38H70" stroke="#ffd86b" stroke-width="2"/>
<ellipse cx="14" cy="2" rx="15" ry="12" fill="#9c6b30"/><path d="M8-8Q14-14 20-8" stroke="#ffd86b" stroke-width="2" fill="none"/><rect x="28" y="2" width="10" height="9" fill="#3a86d6"/><rect x="28" y="5" width="10" height="2" fill="#fff"/>
<ellipse cx="54" cy="12" rx="13" ry="15" fill="#d62f3b"/><rect x="41" y="16" width="26" height="4" fill="#2b2b2b"/><rect x="51" y="15" width="6" height="6" fill="#ffd86b"/>
<circle cx="54" cy="-8" r="8.5" fill="#f2c9a0"/><circle cx="50.5" cy="-9" r="1.2" fill="#222"/><circle cx="57.5" cy="-9" r="1.2" fill="#222"/><circle cx="54" cy="-5" r="1.8" fill="#e58a7a"/>
<path class="beard" d="M45.5-6Q54 20 62.5-6Q54-1 45.5-6Z" fill="#fff"/>
<path d="M45-12Q50-34 68-26Q62-22 63-12Z" fill="#d62f3b"/><rect x="44" y="-14" width="21" height="5.5" rx="2.7" fill="#fff"/><circle class="pom" cx="68" cy="-26" r="4.5" fill="#fff"/>
<path d="M62 8Q74 8 80 18" stroke="#d62f3b" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="81" cy="18" r="3.8" fill="#fff"/></g></g></svg>`;
