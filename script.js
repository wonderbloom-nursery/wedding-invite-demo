/* ── أحمد & مريم — دعوة زفاف ───────────────────────────── */

const WEDDING_DATE = new Date('2027-03-12T20:00:00+02:00');
const WHATSAPP = '201125140286'; /* placeholder: the couple's number goes here */
const AR = '٠١٢٣٤٥٦٧٨٩';

const toAr = (n, pad = 2) =>
  String(n).padStart(pad, '0').replace(/\d/g, (d) => AR[+d]);

/* ── 0. screenshot mode: ?shot=1 skips the gate and the reveals ── */
const QS = new URLSearchParams(location.search);
const SHOTMODE = QS.has('shot');
if (SHOTMODE) {
  document.documentElement.classList.add('shot');
  document.body.classList.remove('locked');
  document.body.classList.add('opened');
  let y = parseFloat(QS.get('y') || '0');
  if (QS.has('only')) {
    const all = document.querySelectorAll('main > *');
    const k = +QS.get('only');
    all.forEach((el, i) => { if (i !== k) el.style.display = 'none'; });
    if (all[k]) { all[k].style.marginTop = '0'; }
    y = 844 * +(QS.get('t') || 0);
  }
  if (QS.has('sec')) {
    const sec = document.querySelectorAll('main > *')[+QS.get('sec')];
    const j = +(QS.get('t') || 0);
    if (sec) y = sec.getBoundingClientRect().top + window.scrollY + 844 * j;
  }
  document.body.style.marginTop = (-y) + 'px';
  if (QS.has('report')) {
    const secs = [...document.querySelectorAll('main > *')].map((el, i) => ({
      i, tag: el.tagName.toLowerCase(), cls: el.className,
      top: Math.round(el.getBoundingClientRect().top + window.scrollY),
      h: Math.round(el.getBoundingClientRect().height)
    }));
    const r = document.querySelector('.intro .reveal');
    const cs = r ? getComputedStyle(r) : null;
    document.title = 'SECS' + JSON.stringify({docH: document.documentElement.scrollHeight, secs,
      introOpacity: cs ? cs.opacity : 'none',
      cs: cs ? [cs.visibility, cs.color, cs.fontSize, cs.fontFamily, cs.display, cs.transform].join('|') : 'none', introText: (document.querySelector('.intro')||{}).innerText ? document.querySelector('.intro').innerText.slice(0,40) : 'EMPTY',
      shotCls: document.documentElement.className});
  }
}

/* ── 1. the envelope: flat photographic pieces, translate only ── */

const gate = document.getElementById('gate');
const envFlap = document.getElementById('envFlap');
const envCard = document.getElementById('envCard');
const envPhoto = document.getElementById('envPhoto');
const envContent = document.getElementById('envContent');

const GATE_MS = 2200;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ramp = (t, a, b) => clamp01((t - a) / (b - a));
const eio = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
const eo = (p) => 1 - Math.pow(1 - p, 3);

let flipRect = null;
let detached = false;

function render(t) {
  const flapUp = eio(ramp(t, 150, 780));
  const rise = eo(ramp(t, 760, 1420));

  envFlap.style.transform = 'translateY(' + (-560 * flapUp).toFixed(2) + 'px)';

  if (!detached) envCard.style.transform = 'translateY(' + (-215 * rise).toFixed(2) + 'px)';

  if (t >= 1600 && !detached) {
    const r = envCard.getBoundingClientRect();
    flipRect = { left: r.left, top: r.top, width: r.width, height: r.height };
    detached = true;
    document.body.appendChild(envCard);
    envCard.style.position = 'fixed';
    envCard.style.margin = '0';
    envCard.style.transform = 'none';
    envCard.style.zIndex = '61';
  }

  if (detached && flipRect) {
    const g = eo(ramp(t, 1600, 2050));
    envCard.style.left = (flipRect.left * (1 - g)).toFixed(2) + 'px';
    envCard.style.top = (flipRect.top * (1 - g)).toFixed(2) + 'px';
    envCard.style.width = (flipRect.width + (window.innerWidth - flipRect.width) * g).toFixed(2) + 'px';
    envCard.style.height = (flipRect.height + (window.innerHeight - flipRect.height) * g).toFixed(2) + 'px';
    if (envContent) { envContent.style.paddingBottom = (64 * g).toFixed(1) + 'px'; envContent.style.setProperty('--cg', g.toFixed(3)); }
  }

  const ph = ramp(t, 1560, 1700);
  if (envContent) envContent.style.opacity = String(ramp(t, 1400, 1560));
  envPhoto.style.opacity = String(ph);
  if (envContent) {
    envContent.style.color = 'rgb(' + Math.round(61 + 185 * ph) + ',' + Math.round(36 + 203 * ph) + ',' + Math.round(21 + 206 * ph) + ')';
  }
}

let played = false;
function finishGate() {
  if (gate) gate.style.display = 'none';
  document.body.classList.remove('locked');
  document.body.classList.add('opened');
  document.documentElement.classList.add('gate-done');
}

function playGate() {
  if (played || !gate) return;
  played = true;
  document.body.classList.remove('locked');
  const t0 = performance.now();
  const step = (now) => {
    const t = Math.min(now - t0, GATE_MS);
    render(t);
    if (t < GATE_MS) requestAnimationFrame(step);
    else finishGate();
  };
  requestAnimationFrame(step);
}

const frameParam = new URLSearchParams(location.search).get('t');
if (frameParam !== null) {
  const ft = Number(frameParam) || 0;
  if (ft >= 1600) render(1600);
  render(ft);
  document.documentElement.classList.add('gate-done');
  if (ft >= GATE_MS) finishGate();
} else {
  gate?.addEventListener('click', playGate);
  gate?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playGate(); }
  });
  render(0);
}

/* ── 2. countdown ────────────────────────────────────────── */

const cd = {
  d: document.getElementById('cd-d'),
  h: document.getElementById('cd-h'),
  m: document.getElementById('cd-m'),
  s: document.getElementById('cd-s'),
};

function tickCountdown() {
  if (!cd.d) return;
  const diff = WEDDING_DATE.getTime() - Date.now();
  const left = Math.max(diff, 0);
  const d = Math.floor(left / 86400000);
  const h = Math.floor((left % 86400000) / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);
  cd.d.textContent = toAr(d);
  cd.h.textContent = toAr(h);
  cd.m.textContent = toAr(m);
  cd.s.textContent = toAr(s);
}
tickCountdown();
window.setInterval(tickCountdown, 1000);

/* ── 3. reveal on scroll ─────────────────────────────────── */

const revealEls = [...document.querySelectorAll('.reveal')];

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('in'));
}

/* stagger siblings inside the same section */
document.querySelectorAll('.timeline, .guide__grid').forEach((group) => {
  [...group.querySelectorAll('.reveal')].forEach((el, i) => {
    el.style.transitionDelay = `${i * 90}ms`;
  });
});

/* ── 4. add to calendar (.ics) ───────────────────────────── */

const icsBtn = document.getElementById('icsBtn');

icsBtn?.addEventListener('click', () => {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Yasmin Hall//Wedding//AR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:ahmed-mariam-20270312@wedding',
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    'DTSTART:20270312T180000Z',
    'DTEND:20270313T000000Z',
    'SUMMARY:حفل زفاف أحمد ومريم',
    'LOCATION:قاعة الياسمين، طريق الهرم، الجيزة',
    'DESCRIPTION:نتشرف بحضوركم حفل زفاف أحمد ومريم.',
    'BEGIN:VALARM',
    'TRIGGER:-PT3H',
    'ACTION:DISPLAY',
    'DESCRIPTION:حفل زفاف أحمد ومريم',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n') + '\r\n'], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ahmed-mariam-wedding.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
});

/* ── 5. RSVP ─────────────────────────────────────────────── */

const seg = document.getElementById('seg');
const guestsEl = document.getElementById('guests');
const form = document.getElementById('rsvpForm');
const done = document.getElementById('rsvpDone');
const doneText = document.getElementById('doneText');
const againBtn = document.getElementById('againBtn');
let attending = 'نعم، سأحضر';
let guests = 2;

seg?.addEventListener('click', (e) => {
  const btn = e.target.closest('.seg__opt');
  if (!btn) return;
  [...seg.children].forEach((b) => {
    b.classList.toggle('is-on', b === btn);
    b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
  });
  attending = btn.dataset.val;
});

document.getElementById('minus')?.addEventListener('click', () => {
  guests = Math.max(1, guests - 1);
  guestsEl.textContent = toAr(guests);
});
document.getElementById('plus')?.addEventListener('click', () => {
  guests = Math.min(10, guests + 1);
  guestsEl.textContent = toAr(guests);
});

form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('rsvpName');
  const note = document.getElementById('note').value.trim();
  if (!name.value.trim()) {
    name.focus();
    name.style.borderColor = 'rgba(107,31,42,.6)';
    return;
  }

  const msg = [
    'تأكيد حضور — حفل زفاف أحمد ومريم',
    `الاسم: ${name.value.trim()}`,
    `الحضور: ${attending}`,
    attending === 'نعم، سأحضر' ? `عدد الأشخاص: ${toAr(guests)}` : null,
    note ? `رسالة: ${note}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank');

  doneText.textContent =
    attending === 'نعم، سأحضر'
      ? `سجّلنا حضورك يا ${name.value.trim()} — ${toAr(guests)} أشخاص. في انتظارك.`
      : `شكرًا لإبلاغنا يا ${name.value.trim()}، سنفتقدك.`;
  form.hidden = true;
  done.hidden = false;
  done.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

againBtn?.addEventListener('click', () => {
  done.hidden = true;
  form.hidden = false;
  document.getElementById('rsvpName').style.borderColor = '';
});
