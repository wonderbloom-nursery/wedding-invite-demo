/* ==========================================================
   Arabic wedding invitation · demo logic
   ========================================================== */

/* ---- EDIT THESE FOR A REAL WEDDING ---- */
const WEDDING = {
  startISO: '2027-03-12T19:00:00+02:00', // 2027-03-12 19:00 Cairo (UTC+2)
  icsStartUTC: '20270312T170000Z',
  icsEndUTC:   '20270313T000000Z',
  title: 'فرح أحمد ومريم',
  venue: 'قاعة الياسمين، طريق الأهرام، الجيزة',
  mapQuery: 'قاعة الياسمين طريق الأهرام الجيزة',
  // Placeholder: the couple's WhatsApp number. Currently the demo owner's own
  // number so the RSVP can be tested end to end. Replace with the couple's.
  coupleWhatsApp: '201125140286'
};

/* ================= ENVELOPE ================= */
(function envelope(){
  const stage = document.getElementById('stage');
  const env   = document.getElementById('env');
  const hint  = document.getElementById('stageHint');
  const page  = document.getElementById('page');
  let opened = false;

  function open(){
    if (opened) return;
    opened = true;
    env.classList.add('open');
    hint.style.opacity = '0';
    hint.style.transition = 'opacity .35s';
    setTimeout(() => {
      stage.classList.add('gone');
      page.classList.add('in');
      document.body.classList.remove('locked');
      window.scrollTo(0, 0);
      revealNow();
    }, 1850);
  }

  env.addEventListener('click', open);
  env.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
})();

/* ================= COUNTDOWN ================= */
(function countdown(){
  const target = new Date(WEDDING.startISO).getTime();
  const el = {
    d: document.getElementById('u-d'),
    h: document.getElementById('u-h'),
    m: document.getElementById('u-m'),
    s: document.getElementById('u-s')
  };
  const note = document.getElementById('countNote');
  const pad = n => String(n).padStart(2, '0');
  const last = {};

  function set(node, key, value){
    if (node.textContent === value) return;
    node.textContent = value;
    if (last[key] !== undefined){
      node.classList.add('tick');
      setTimeout(() => node.classList.remove('tick'), 200);
    }
    last[key] = value;
  }

  function tick(){
    const diff = target - Date.now();
    if (diff <= 0){
      ['d','h','m','s'].forEach(k => set(el[k], k, k === 'd' ? '0' : '00'));
      note.textContent = 'ألف مبروك · النهاردة الفرح';
      return;
    }
    const sec = Math.floor(diff / 1000);
    set(el.d, 'd', String(Math.floor(sec / 86400)));
    set(el.h, 'h', pad(Math.floor(sec % 86400 / 3600)));
    set(el.m, 'm', pad(Math.floor(sec % 3600 / 60)));
    set(el.s, 's', pad(sec % 60));
  }
  tick();
  setInterval(tick, 1000);
})();

/* ================= MAP ================= */
(function map(){
  const url = 'https://www.google.com/maps/search/?api=1&query=' +
              encodeURIComponent(WEDDING.mapQuery);
  document.getElementById('mapBtn').href = url;
  document.getElementById('mapThumb').href = url;
})();

/* ================= ADD TO CALENDAR (.ics) ================= */
(function calendar(){
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//wedding-invite-demo//AR//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:wedding-demo-2027@invite.local',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
    'DTSTART:' + WEDDING.icsStartUTC,
    'DTEND:'   + WEDDING.icsEndUTC,
    'SUMMARY:' + WEDDING.title,
    'LOCATION:' + WEDDING.venue,
    'DESCRIPTION:' + 'حفل زفاف · الاستقبال من ٦:٣٠ مساءً',
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:' + WEDDING.title,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  document.getElementById('icsBtn').addEventListener('click', () => {
    const blob = new Blob([ics], {type: 'text/calendar;charset=utf-8'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'wedding-invite.ics';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  });
})();

/* ================= RSVP ================= */
(function rsvp(){
  const form  = document.getElementById('rsvpForm');
  const done  = document.getElementById('rsvpDone');
  const nameEl = document.getElementById('rName');
  const errEl  = document.getElementById('formError');
  const guests = document.getElementById('guestsField');
  const doneTitle = document.getElementById('doneTitle');
  const doneText  = document.getElementById('doneText');
  const doneMsg   = document.getElementById('doneMsg');

  form.querySelectorAll('input[name=attending]').forEach(r => {
    r.addEventListener('change', () => {
      const yes = form.querySelector('input[name=attending]:checked').value === 'yes';
      guests.style.display = yes ? 'flex' : 'none';
    });
  });

  function buildMessage(name, attending, count){
    const yes = attending === 'yes';
    return [
      'تأكيد حضور · ' + WEDDING.title,
      'الاسم: ' + name,
      yes ? 'هحضر: أيوة' : 'هحضر: للأسف مش هقدر',
      yes ? 'عدد الأفراد: ' + count : ''
    ].filter(Boolean).join('\n');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = nameEl.value.trim();
    if (name.length < 2){
      errEl.hidden = false;
      nameEl.focus();
      return;
    }
    errEl.hidden = true;

    const attending = form.querySelector('input[name=attending]:checked').value;
    const count = document.getElementById('rGuests').value;
    const msg = buildMessage(name, attending, count);
    const waUrl = 'https://wa.me/' + WEDDING.coupleWhatsApp +
                  '?text=' + encodeURIComponent(msg);

    window.open(waUrl, '_blank', 'noopener');

    doneTitle.textContent = attending === 'yes'
      ? 'تمام يا ' + name + '، مستنيينك'
      : 'شكرًا يا ' + name;
    doneText.textContent = attending === 'yes'
      ? 'افتح واتساب ودوس إرسال عشان الرد يوصلنا.'
      : 'زعلانين إنك مش هتيجي، وافتح واتساب ودوس إرسال عشان نعرف.';
    doneMsg.textContent = msg;

    form.hidden = true;
    done.hidden = false;
    done.scrollIntoView({block: 'center', behavior: 'smooth'});
  });

  document.getElementById('editBtn').addEventListener('click', () => {
    done.hidden = true;
    form.hidden = false;
    nameEl.focus();
  });
})();

/* ================= SCROLL REVEAL ================= */
const revealNow = (function(){
  let io = null;
  return function(){
    const targets = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)){
      targets.forEach(t => t.classList.add('in'));
      return;
    }
    if (!io){
      io = new IntersectionObserver(entries => {
        entries.forEach(en => {
          if (en.isIntersecting){
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      }, {threshold: .14, rootMargin: '0px 0px -8% 0px'});
    }
    targets.forEach(t => io.observe(t));
  };
})();
revealNow();
