/* ── أحمد & مريم — دعوة زفاف ───────────────────────────── */

const WEDDING_DATE = new Date('2027-03-12T20:00:00+02:00');
const WHATSAPP = '201125140286'; /* placeholder: the couple's number goes here */
const AR = '٠١٢٣٤٥٦٧٨٩';

const toAr = (n, pad = 2) =>
  String(n).padStart(pad, '0').replace(/\d/g, (d) => AR[+d]);

/* ── 1. the envelope ─────────────────────────────────────── */

const gate = document.getElementById('gate');
const openBtn = document.getElementById('openBtn');

function openInvite() {
  if (!gate || gate.classList.contains('is-open')) return;
  gate.classList.add('is-open');
  document.body.classList.remove('locked');
  document.body.classList.add('opened');
  window.setTimeout(() => { gate.style.display = 'none'; }, 900);
}

openBtn?.addEventListener('click', openInvite);
gate?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') openInvite();
});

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
