// Load the Cargo. All moving parts live in one airport coordinate system.
// The forklift, pallet, lift and cargo hatch have independent pivots.
window.cargoArt=(()=>{
  const grad=(id,colors,h=false)=>'<linearGradient id="cg-'+id+'" x2="'+(h?1:0)+'" y2="'+(h?0:1)+'">'+colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+'</linearGradient>';
  const wheel=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/16})">
    <circle r="16" fill="#142c42"/><circle r="13.3" fill="url(#cg-tyre)"/><circle r="9" fill="#11263f"/>
    <circle r="7.5" fill="url(#cg-silver)"/><circle r="4.5" fill="#52708a"/><circle cy="-1" r="2.4" fill="#e9f5ff"/></g>`;
  const eyes=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r})" class="cg-eyes">
    ${[0,23].map(z=>`<g transform="translate(${z})"><ellipse rx="10" ry="15" fill="#fff"/>
    <ellipse cx="-1" cy="2" rx="7.6" ry="11" fill="#1594d6"/><ellipse cx="-2" cy="2" rx="5.9" ry="9.8" fill="#112c45"/>
    <circle cy="-3.4" cx="-4.1" r="2.9" fill="#fff"/><circle cy="6" cx="1.2" r="1.3" fill="#fff"/></g>`).join('')}</g>`;
  const hangar=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M0 51V14L42 0H150L194 14V51" fill="${c}"/>
    <path d="M0 51V14L42 0 86 14V51" fill="#edf6f3"/><path d="M-3 15L42 0 88 15M86 15H196" fill="none" stroke="#6a98af" stroke-width="4"/>
    <path fill="#7096ad" d="M9 51V23H76V51"/><path fill="#b6d6e0" d="M11 51V26H41V51M44 51V26H74V51"/>
    <path d="M11 32H74M11 38H74M11 44H74" stroke="#88b2c8" stroke-width="1.7"/>
    <path stroke="#7399ae" stroke-width="6" stroke-dasharray="10 3" d="M95 25H188"/></g>`;
  return `<svg class="cg-world" aria-hidden="true" viewBox="0 0 540 278" xmlns="http://www.w3.org/2000/svg">
  <defs>
   ${grad('silver',['#ffffff','#d6e9f4','#809db9'])}
   ${grad('tyre',['#475f76','#24394e','#0c243c'])}
   ${grad('paint',['#ffbc42','#ff7627','#f05021','#c43122','#841d22'])}
   ${grad('body',['#fff','#fcfdff','#eaf5fb','#bfd6e5','#88abc6'])}
   ${grad('blue',['#559fca','#274c79','#103359'])}
   ${grad('gold',['#ffef86','#ffc327','#e98809'])}
   ${grad('truck',['#53ebcc','#01b4ac','#04718b'])}
   ${grad('prop',['#345a79','#173a60','#0c2749'],true)}
   ${grad('iris',['#214b67','#0a2238'])}
   <g id="cg-cloud">
     <path d="M1 32Q-3 22 19 21C20 1 42 0 54 11C67 -12 107 -7 110 18Q136 17 134 32Z" fill="#d4effa"/>
     <path d="M0 28Q-2 18 19 17C19 -3 42 -3 54 7C67 -16 107 -11 110 14Q136 14 134 28Z" fill="white"/>
   </g>
   <g id="cg-blade"><path d="M-3 0Q-9 -26 -3 -55Q0 -59 4 -54Q9 -40 4 0Z" fill="url(#cg-prop)"/><path d="M-5 -45L-3 -55Q1 -60 4 -54L5 -45Z" fill="#ffc640"/></g>
  </defs>
  <g class="cg-clouds">
    <use href="#cg-cloud" x="-106" y="18"/><use href="#cg-cloud" x="63" y="3"/>
    <use href="#cg-cloud" transform="translate(327 22) scale(.53)"/><use href="#cg-cloud" x="485" y="-2"/>
    <use href="#cg-cloud" x="740" y="62"/><use href="#cg-cloud" x="-302" y="56"/>
  </g>
  <g class="cg-land">
   <path fill="#a2d9e1" d="M-810 130Q-300 10 -135 84T125 85T302 82T487 84T732 70T1350 90V211H-810Z"/>
   <path fill="#6eb5c4" d="M-810 147Q-180 25 -60 99T143 107 335 110 537 98 790 100 1350 128V194H-810Z"/>
   <path fill="#9ec97c" d="M-810 177Q-200 102 0 148T440 140 1350 145V228H-810Z"/>
   ${hangar(-143,120,'#9fbacc')}${hangar(512,118,'#9eb8d2')}${hangar(755,116,'#8fabbd')}
   <g transform="translate(462 34)">
    <path d="M17 135L23 58H47L53 135Z" fill="#fff8e6"/><path d="M36 135V60H47L53 135" fill="#afc9d7"/>
    <path fill="#cf5748" d="M20 88H49L50 100H19Z"/><path d="M35 10V0M49 15V6" stroke="#64899c" stroke-width="2"/>
    <circle cx="35" r="3" fill="#ef5936"/><rect x="15" y="15" width="39" height="10" rx="3" fill="#f36a41"/>
    <path fill="#476d88" d="M4 24H66L55 54H15Z"/><path fill="#98daea" d="M10 28H21L25 47H17ZM25 28H42L41 47H29ZM46 28H60L54 47H45Z"/>
    <path d="M4 24H66M7 52H63" stroke="#f2fbff" stroke-width="5" stroke-linecap="round"/>
    <path d="M8 55H62L53 68H17Z" fill="#7599b1"/>
   </g>
   <g transform="translate(21 69)"><rect x="-2" y="1" width="4" height="99" fill="#f4f4e6"/>
    <circle r="4" fill="#517795"/><g class="cg-wind"><path d="M4 1Q32 2 59 -10V0Q33 12 4 17Z" fill="#fffdf6"/>
    <path d="M4 1L16 1L16 15L4 17ZM27 0L38 -3V7L27 11ZM49 -7L59 -10V0L49 4Z" fill="#fe6440"/></g></g>
   <path d="M-810 167H1350V186H-810Z" fill="#779b6a"/><path d="M-810 173H1350V194H-810Z" fill="#839dad"/>
   <path d="M-810 179H1350" stroke="#eff5f9" stroke-width="3" stroke-dasharray="40 22"/>
   <path d="M-810 187H1350V305H-810Z" fill="#aec5cc"/>
   <path d="M-810 203H1350M-810 231H1350M-810 276H1350" stroke="#91aeb7" stroke-width="1.6"/>
   <path d="M-290 278L-38 187M-37 278L111 187M242 278L250 187M545 278L401 187M828 278L555 187" stroke="#91aeb7" stroke-width="2"/>
   <path d="M-810 246H1350" stroke="#fdf8e5" stroke-width="6" stroke-dasharray="52 30"/>
   <path d="M-810 265H1350" stroke="#ffe277" stroke-width="5"/>
   <g fill="#ff722f">${[8,475,513,707,-99].map((x,i)=>`<g transform="translate(${x} 191) scale(${i===2?.68:.87})"><path d="M-9 0L-2 -25Q0 -28 2 -25L9 0Z"/><path d="M-5 -9H5L4 -15H-4Z" fill="white"/><rect x="-13" y="-3" width="26" height="6" rx="2" fill="#b45835"/></g>`).join('')}</g>
   <ellipse class="cg-shade" cx="282" cy="193" rx="195" ry="15" fill="#395769" opacity=".23"/>
  </g>
  <g class="cg-plane">
   <g class="cg-gear">
    <path d="M272 139V183M395 139L402 185M275 176L315 145M107 129L101 178" stroke="#385065" stroke-width="9" fill="none"/>
    <path d="M272 139V183M395 139L402 185M275 176L315 145M107 129L101 178" stroke="#a6bbc7" stroke-width="4" fill="none"/>
    ${wheel(101,181,9)}${wheel(268,184,17)}${wheel(277,184,17)}${wheel(403,185,14)}
   </g>
   <path d="M116 99L69 21Q67 13 76 13H102Q109 13 114 20L171 94" fill="url(#cg-paint)" stroke="#bb4124" stroke-width="2"/>
   <path d="M79 39L126 36L134 47L86 51Z" fill="white"/><path d="M91 60L141 55L149 66L97 71Z" fill="#193e66"/>
   <path d="M297 87L224 35Q220 31 232 30L272 31L381 80Z" fill="url(#cg-silver)" stroke="#60829f" stroke-width="2"/>
   <path d="M229 39L260 38L247 31H230Q220 32 229 39" fill="#ff662b"/>
   <path d="M51 86Q56 74 129 74H348Q387 73 407 99Q442 105 446 123Q455 165 380 165H224Q165 164 112 134L62 103Q43 94 51 86Z" fill="url(#cg-body)" stroke="#5885a5" stroke-width="2"/>
   <path d="M53 86Q56 74 129 74H348Q387 73 407 99Q441 106 445 122Q346 121 264 111L137 110Q82 108 52 96Z" fill="url(#cg-paint)"/>
   <path d="M96 80L340 79" stroke="#ffe5b0" stroke-linecap="round" stroke-width="5" opacity=".68"/>
   <path d="M72 108Q152 119 291 118Q372 119 448 129L446 136Q367 127 292 127T96 124Z" fill="#183d63"/>
   <path d="M89 105L46 75Q37 68 54 67L80 68L136 101Q139 108 117 108Z" fill="url(#cg-silver)" stroke="#5c83a2" stroke-width="1.5"/>
   <path d="M47 77L70 75L59 67H50Q35 68 47 77" fill="#ff652c"/>
   <g transform="translate(167 89)">
    <rect width="79" height="61" rx="8" fill="#f5fbff" stroke="#a4b6c2" stroke-width="2"/>
    <rect x="3" y="3" width="73" height="55" rx="6" fill="url(#cg-iris)"/>
    <path d="M7 52H72" stroke="#607988" stroke-width="6"/><path d="M7 54H72" stroke="#ffbe35" stroke-width="5" stroke-dasharray="7 6"/>
    <g class="cg-door"><rect x="2" y="1" width="75" height="57" rx="6" fill="url(#cg-silver)"/>
    <path d="M5 28H74" stroke="#224b70" stroke-width="9"/><rect x="32" y="42" width="16" height="5" rx="2" fill="#526980"/></g>
    <rect x="-1" y="-2" width="81" height="8" rx="4" fill="#f5bb55"/>
   </g>
   ${[263,282,301,320].map(x=>`<rect x="${x}" y="86" width="14" height="20" rx="6" fill="#164463" stroke="#ffbd8e" stroke-width="2"/><path d="M${x+4} 91v6" stroke="#72b9d8" stroke-width="3" stroke-linecap="round"/>`).join('')}
   <path d="M345 72Q366 65 396 78Q409 84 419 107Q374 103 340 108Z" fill="#173858"/>
   <path d="M352 78Q378 70 398 84L411 103Q382 100 348 104Z" fill="#ffffff"/>
   ${eyes(369,89,.93)}
   <path d="M384 138Q407 149 429 134Q413 167 384 138Z" fill="#173a58"/>
   <path d="M397 146Q409 142 417 145Q407 151 397 146Z" fill="#f6756b"/>
   <path d="M281 115L213 163Q207 170 246 170Q279 163 352 123Q365 117 355 114Z" fill="url(#cg-silver)" stroke="#597c9c" stroke-width="2"/>
   <path d="M253 153L239 145L213 163Q207 170 246 170L270 163Z" fill="#ec4e2a"/>
   <path d="M258 123Q263 111 326 111Q345 113 346 128Q346 149 319 149Q250 148 258 123Z" fill="url(#cg-paint)" stroke="#ab4628" stroke-width="1.5"/>
   <path d="M269 119Q295 115 317 118" stroke="#ffcf73" stroke-width="4" stroke-linecap="round"/>
   <ellipse cx="334" cy="130" rx="14" ry="20" fill="url(#cg-silver)"/><ellipse cx="336" cy="130" rx="10" ry="16" fill="#10294b"/>
   <g transform="translate(348 130)"><g class="cg-prop"><use href="#cg-blade"/><use href="#cg-blade" transform="rotate(180)"/></g>
    <ellipse class="cg-blur" rx="9" ry="58" fill="#fff" opacity="0"/><path d="M-6 -9Q28 -6 12 5L-5 10Z" fill="url(#cg-silver)"/></g>
  </g>
  <g class="cg-truck">
    <ellipse cx="80" cy="245" rx="76" ry="9" fill="#325168" opacity=".25"/>
    <g class="cg-lift">
      <g class="cg-freight"></g>
      <rect x="87" y="217" width="75" height="5" rx="2" fill="#183a4d"/><rect x="88" y="214" width="74" height="4" rx="2" fill="#d3ebf8"/>
    </g>
    <path d="M91 229V145H104V230" fill="#163452"/><rect x="95" y="148" width="5" height="67" fill="url(#cg-silver)"/>
    <path d="M24 197V161H75Q83 161 84 190V202" fill="url(#cg-iris)" stroke="#164b65" stroke-width="4"/>
    <rect x="28" y="165" width="51" height="30" rx="11" fill="#fff"/>
    ${eyes(45,179,.79)}
    <path d="M18 165Q13 151 29 151H76Q86 151 88 165Z" fill="url(#cg-truck)" stroke="#0b7183" stroke-width="2"/>
    <rect x="26" y="142" width="13" height="10" rx="4" fill="url(#cg-gold)"/>
    <path d="M10 205Q8 190 26 190H83L92 212V232H14Z" fill="url(#cg-truck)" stroke="#0b637c" stroke-width="2"/>
    <rect x="9" y="198" width="14" height="9" rx="4" fill="#ffdb40"/><path d="M36 199Q50 212 67 199Q54 220 36 199" fill="#143455"/>
    <path d="M8 223H90" stroke="#0e536c" stroke-width="8"/>
    ${wheel(26,230,14)}${wheel(78,227,19)}
  </g>
  </svg>`;
})();
