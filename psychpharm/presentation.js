const byId = id => document.getElementById(id);
const svgText = value => value.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let current = 0;
let timer;

function diagram(topic) {
  const membrane = ['receptor', 'transporter'].includes(topic.kind);
  const bodies = {
    transporter: 'M254 75 Q253 48 277 50 Q291 52 295 70 Q298 85 310 85 Q324 85 327 67 Q331 46 347 53 Q368 61 359 89 L350 148 Q348 172 329 171 Q312 171 311 150 Q310 137 305 137 Q299 137 298 151 Q296 173 278 168 Q259 165 261 143Z',
    receptor: 'M263 94 C237 84 246 46 271 46 C293 46 290 85 310 85 C330 85 322 54 342 50 C366 46 376 83 349 97 L344 139 Q344 151 332 151 L331 168 Q326 180 317 173 L311 149 L301 149 Q296 179 285 173 Q278 171 281 154 L278 142Z',
    enzyme: 'M241 105 C225 71 250 40 278 46 C299 49 286 85 310 85 C333 85 322 45 350 53 C381 61 386 88 372 108 C386 140 352 159 327 151 C294 179 242 161 241 129Z'
  };
  const shape = bodies[topic.kind] || bodies.enzyme;
  const {label, outside, rises} = topic.signal;
  const signalWidth = rises ? 108 : 30;
  return `<svg viewBox="0 0 620 200" role="img" aria-label="${svgText(topic.drug)} binding to ${svgText(topic.target)}">
    <defs>
      <linearGradient id="protein" x2=".88" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#bde8c3"/><stop offset=".45" stop-color="#72bfa6"/><stop offset="1" stop-color="#357c77"/></linearGradient>
      <pattern id="lipid" width="17" height="48" patternUnits="userSpaceOnUse" y="98"><g fill="none" stroke="#699b90" stroke-width="2"><path d="M6 6l-2 8 3 6-2 5m4-18 2 7-2 8 M6 42l-2-8 3-6m2 14 2-8-2-8"/></g><g fill="#82b7a8"><ellipse cx="7.5" cy="4" rx="5.4" ry="3.6"/><ellipse cx="7.5" cy="44" rx="5.4" ry="3.6"/></g></pattern>
      <path id="body" d="${shape}"/><clipPath id="inside"><use href="#body"/></clipPath>
    </defs>
    ${membrane ? '<rect x="0" y="98" width="620" height="48" fill="url(#lipid)" opacity=".72"/>' : ''}
    <use href="#body" fill="url(#protein)" stroke="#b1e1c2" stroke-width="2"/>
    <g clip-path="url(#inside)" fill="none" stroke="#204f50" stroke-width="2" opacity=".34">
    ${[0,1,2,3,4].map(i => `<path d="M${250+i*15} 50q30 35 15 62t8 62 M${312+i*14} 57q-19 30-6 56t-3 58"/>`).join('')}</g>
    <path d="M208 62q36-23 76 3" fill="none" stroke="#e6b48e" stroke-dasharray="3 6"/>
    <g transform="translate(310 76)"><ellipse class="contact" rx="23" ry="16" fill="none" stroke="#ffd3a6" stroke-dasharray="3 3"/>
    <g class="ligand">${topic.kind === 'ion' ? '<circle r="9" fill="#f5ae82"/><path d="M-4 0h8M0-4v8" stroke="#774725" stroke-width="2"/>' : '<rect x="-15" y="-8" width="30" height="16" rx="8" fill="#f6a879" stroke="#ffe0bd" stroke-width="1.5"/><path d="M0-7v14" stroke="#b26b51"/>'}</g></g>
    <g fill="none" stroke="#aac9bd"><path d="M186 37v-9h-35"/><path d="M353 73l30-30h21"/></g>
    <g font-family="Consolas,monospace" font-size="17"><text x="145" y="32" text-anchor="end" fill="#ffccaa">${svgText(topic.drug)}</text><text x="411" y="48" fill="#d8efdf">${svgText(topic.target)}</text></g>
    ${membrane ? '<text x="20" y="177" fill="#adc9be" font-family="Consolas,monospace" font-size="14">Cell membrane</text>' : ''}
    <g class="signal" aria-hidden="true" transform="translate(400 ${outside ? 74 : 175})">
      <text fill="#d8efdf" font-family="Consolas,monospace" font-size="15">${svgText(label)} ${rises ? '↑' : '↓'}</text>
      <rect y="7" width="116" height="5" rx="2.5" fill="#375552"/>
      <rect class="signal-level" y="7" width="${signalWidth}" height="5" rx="2.5" fill="#a7dbce" style="--initial-scale:${64/signalWidth}"/>
    </g>
    </svg>`;
}

const navButtons = topics.map((topic, i) => {
  const button = document.createElement('button');
  const number = document.createElement('small');
  number.textContent = String(i + 1).padStart(2, '0');
  button.append(number, topic.name);
  button.onclick = () => show(i);
  byId('index').append(button);
  const link = document.createElement('a');
  link.href = topic.url;
  link.textContent = topic.name + ' — ' + topic.source;
  const item = document.createElement('li');
  item.append(link);
  byId('links').append(item);
  return button;
});

function show(i, focus = true) {
  if (i < 0 || i >= topics.length) return;
  clearTimeout(timer);
  current = i;
  const topic = topics[i];
  byId('antipsychotic-guide').hidden = !topic.profiles;
  byId('first-generation-drugs').hidden = topic.profiles !== 'first';
  byId('second-generation-drugs').hidden = topic.profiles !== 'second';
  for (const key of ['action','clinical','risk','group']) byId(key).textContent = topic[key];
  byId('title').textContent = topic.name;
  byId('count').textContent = (i+1) + ' / ' + topics.length;
  byId('drawing').classList.remove('engaged');
  byId('drawing').classList.remove('downstream');
  byId('effects').hidden = true;
  byId('bind').setAttribute('aria-expanded','false');
  byId('cell').textContent = topic.cell;
  byId('patient').textContent = topic.patient;
  byId('drawing').innerHTML = diagram(topic);
  byId('state').textContent = 'Unbound';
  byId('bind').disabled = false;
  byId('bind').querySelector('b').textContent = 'Show binding';
  byId('prev').disabled = i === 0;
  byId('next').textContent = i === topics.length-1 ? 'View sources' : 'Next mechanism';
  navButtons.forEach((b, j) => j === i ? b.setAttribute('aria-current','step') : b.removeAttribute('aria-current'));
  if (focus) {
    byId('title').focus({preventScroll:true});
    if (matchMedia('(max-width:800px)').matches) {
      const nav = byId('index');
      nav.scrollLeft += navButtons[i].getBoundingClientRect().left - nav.getBoundingClientRect().left;
    }
    window.scrollTo(0,0);
  }
}

byId('bind').onclick = () => {
  const drawing = byId('drawing');
  byId('effects').hidden = true;
  byId('bind').setAttribute('aria-expanded','false');
  drawing.classList.remove('downstream');
  drawing.innerHTML = diagram(topics[current]);
  drawing.classList.remove('engaged');
  drawing.getBoundingClientRect();
  drawing.classList.add('engaged');
  byId('bind').disabled = true;
  byId('state').textContent = 'Binding…';
  timer = setTimeout(() => {
    byId('state').textContent = 'Bound';
    drawing.classList.add('downstream');
    byId('effects').hidden = false;
    byId('bind').setAttribute('aria-expanded','true');
    byId('bind').disabled = false;
    byId('bind').querySelector('b').textContent = 'Replay binding';
  }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1160);
};
byId('prev').onclick = () => show(current-1);
byId('next').onclick = () => current === topics.length-1 ? byId('sources').showModal() : show(current+1);
byId('refs').onclick = () => byId('sources').showModal();
byId('close').onclick = () => byId('sources').close();
document.addEventListener('keydown', event => {
  if (byId('sources').open || event.altKey || event.ctrlKey || event.metaKey) return;
  if (['ArrowRight','ArrowLeft'].includes(event.key)) {
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
show(0,false);
