// TEAM JMFIT · embudo de captación (unete.html, con o sin ?ref=CODIGO). Solo llama a funciones públicas y limitadas.
// 1) Formulario → contacto en la app (Contactos).  2) Empezar (pago Stripe) · Agendar llamada · Que me escriba.
(function () {
  const C = window.JMFIT_CONFIG || {}, url = (C.SUPABASE_URL || '').replace(/\/+$/, ''), key = C.SUPABASE_ANON_KEY;
  const TZ = 'Atlantic/Canary';
  // Enlaces de pago de Stripe (los mismos que Tarifas en la app; si cambian allí, cámbialos aquí)
  const PAY = {
    'Mensual Entreno': 'https://buy.stripe.com/dRm3cu45N2jzgcF0Qh0Ba00',
    'Mensual Nutrición': 'https://buy.stripe.com/7sY00ifOvgap7G91Ul0Ba01',
    'Mensual Mixto': 'https://buy.stripe.com/cNidR88m3f6l2lPeH70Ba09',
    'Trimestral Entreno': 'https://buy.stripe.com/9B614m0TBe2h7G97eF0Ba03',
    'Trimestral Nutrición': 'https://buy.stripe.com/cNi14m7hZgap9Oh56x0Ba04',
    'Trimestral Mixto': 'https://buy.stripe.com/4gMeVcaub8HXf8B9mN0Ba0a',
    'Semestral Entreno': 'https://buy.stripe.com/4gM7sK7hZcYdd0t42t0Ba06',
    'Semestral Nutrición': 'https://buy.stripe.com/eVq14maubbU9e4x42t0Ba07',
    'Semestral Mixto': 'https://buy.stripe.com/aFa7sK6dV9M1aSleH70Ba0b'
  };
  // Horario de llamadas (hora de Canarias). 0 = domingo … 6 = sábado. Cada franja dura una hora.
  const HOURS = { 1: [16, 17], 2: [16, 17], 3: [16, 17], 4: [16, 17], 6: [15, 16, 17], 0: [10, 11, 12, 16, 17, 18] };
  // Página de citas de Google Calendar (si la hay, la llamada se reserva allí; si no, con el selector de franjas)
  const BOOKING = C.BOOKING_URL || '';
  const WA = '34621037498';   // WhatsApp de Jorge

  const code = (new URLSearchParams(location.search).get('ref') || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20);
  const rpc = (fn, body) => fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(async r => { const t = await r.text(); const j = t ? JSON.parse(t) : null; if (!r.ok) throw new Error((j && (j.message || j.hint)) || 'Error ' + r.status); return j; });
  const $ = id => document.getElementById(id);
  if (code && $('who-wrap')) $('who-wrap').hidden = true;   // con enlace ya se sabe de parte de quién
  let lead = null, data = {};

  if (code && url && key) rpc('referral_public', { p_code: code }).then(d => {
    if (!d || !d.name) return;
    const el = $('from'); el.hidden = false;
    el.textContent = ''; el.append('Vienes de parte de ');
    const b = document.createElement('b'); b.textContent = d.name; el.append(b);
    if (d.reward) el.append(' · ' + d.reward);
  }).catch(() => {});

  const intro = [...document.querySelectorAll('h1, .lead:not(.step .lead), ul.why, #from, #call-direct')];
  function show(id) {
    ['f', 's-choose', 's-pay', 's-call', 'ok'].forEach(x => { $(x).hidden = x !== id; });
    intro.forEach(el => { if (id !== 'f') el.hidden = true; });
    window.scrollTo(0, 0);
  }
  const step = (s, plan, call) => lead ? rpc('lead_step', { p_id: lead, p_step: s, p_plan: plan || null, p_call: call || null }).catch(() => {}) : Promise.resolve();

  // ---------- Paso 1: formulario
  const f = $('f');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f)), err = $('err'); err.textContent = '';
    if (!String(d.name || '').trim() || String(d.contact || '').trim().length < 5) { err.textContent = 'Pon tu nombre y un WhatsApp o correo.'; return; }
    if (!f.consent.checked) { err.textContent = 'Necesito que aceptes la privacidad para poder contactarte.'; return; }
    if (!f.health.checked) { err.textContent = 'Marca también el consentimiento para los datos de salud (lesiones, molestias…).'; return; }
    if (!url || !key) { err.textContent = 'La página no está configurada todavía.'; return; }
    const btn = f.querySelector('button'); btn.disabled = true;
    try {
      lead = await rpc('submit_lead', { p_code: code || null, p_name: d.name, p_contact: d.contact, p_goal: d.goal || null, p_service: d.service || null,
        p_experience: d.experience || null, p_days: d.days ? +d.days : null, p_message: ((d.who && String(d.who).trim() ? 'De parte de: ' + String(d.who).trim() + (d.message ? ' · ' : '') : '') + (d.message || '')).slice(0, 500) || null, p_consent: true, p_health_consent: true, p_hp: d.web || null });
      data = d;
      document.querySelector('[data-first]').textContent = String(d.name).trim().split(/\s+/)[0];
      show('s-choose');
    } catch (x) { err.textContent = x.message || 'No se pudo enviar. Inténtalo de nuevo.'; btn.disabled = false; }
  });

  // ---------- Paso 2: elegir
  // Pagos online apagados (config.js PAGOS_ONLINE: false): sin «Empezar ya» ni paso de pago
  if ((window.JMFIT_CONFIG || {}).PAGOS_ONLINE === false) { const e = document.querySelector('[data-go="empezar"]'); if (e) e.remove(); }
  document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
    const g = b.dataset.go;
    if (g === 'empezar') { const s = document.querySelector(`[name=svc][value="${data.service || 'Mixto'}"]`); if (s) s.checked = true; updPay(); show('s-pay'); }
    else if (g === 'llamada') { show('s-call'); }
    else { step('contacto'); done('Jorge te escribirá muy pronto por WhatsApp para conocerte y ver cómo empezar.'); }
  });
  document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => show('s-choose'));
  function done(msg) {
    $('ok-msg').textContent = msg;
    $('ok-wa').href = `https://wa.me/${WA}?text=` + encodeURIComponent(`¡Hola Jorge! Soy ${String(data.name || '').trim()}, acabo de rellenar el formulario de TEAM JMFIT 💪`);
    show('ok');
  }

  // ---------- Paso 3a: plan y pago
  const plan = () => { const s = document.querySelector('[name=svc]:checked'), d = document.querySelector('[name=dur]:checked'); return s && d ? `${d.value} ${s.value}` : ''; };
  function updPay() {
    const p = plan(), dur = (document.querySelector('[name=dur]:checked') || {}).value;
    $('pay-note').textContent = dur === 'Mensual' ? 'Pago único con tarjeta, Apple Pay o Link.' : 'Pago único con tarjeta, Apple Pay o Klarna en 3 plazos sin intereses.';
    let href = PAY[p] || '#';
    if (PAY[p]) {
      const q = new URLSearchParams();
      if (lead) q.set('client_reference_id', String(lead));
      if (/@/.test(data.contact || '')) q.set('prefilled_email', String(data.contact).trim());
      if ([...q].length) href += '?' + q;
    }
    $('pay-go').href = href;
  }
  document.querySelectorAll('[name=svc], [name=dur]').forEach(i => i.addEventListener('change', updPay));
  $('pay-go').addEventListener('click', e => {
    const p = plan();
    if (!PAY[p]) { e.preventDefault(); $('pay-err').textContent = 'Elige servicio y duración.'; return; }
    e.preventDefault(); const go = $('pay-go').href;
    Promise.race([step('empezar', p), new Promise(r => setTimeout(r, 1500))]).then(() => { location.href = go; });
  });

  // ---------- Paso 3b: llamada
  if (BOOKING) {
    $('call-google').hidden = false; $('call-own').hidden = true; $('call-go').href = BOOKING;
    $('call-go').addEventListener('click', () => { step('llamada', null, 'Reserva en Google Calendar'); setTimeout(() => done('Cuando reserves en el calendario te llegará la confirmación. ¡Hablamos pronto!'), 400); });
  } else {
    const parts = d => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(p => [p.type, p.value]));
    const now = parts(new Date()), base = Date.UTC(+now.year, +now.month - 1, +now.day);
    const fmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
    const days = [];
    for (let i = 0; i < 15 && days.length < 10; i++) {
      const dt = new Date(base + i * 864e5), hs = (HOURS[dt.getUTCDay()] || []).filter(h => i > 0 || h >= +now.hour + 2);
      if (hs.length) days.push({ label: (i === 0 ? 'Hoy, ' : i === 1 ? 'Mañana, ' : '') + fmt.format(dt), hs });
    }
    const dsel = $('call-day'), ssel = $('call-slot');
    const opt = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; return o; };
    days.forEach((d, i) => dsel.append(opt(i, d.label.charAt(0).toUpperCase() + d.label.slice(1))));
    const fill = () => { ssel.textContent = ''; (days[dsel.value] || { hs: [] }).hs.forEach(h => ssel.append(opt(h, `${h}:00 – ${h + 1}:00`))); };
    dsel.onchange = fill; fill();
    $('call-ok').onclick = async () => {
      const d = days[dsel.value]; if (!d || !ssel.value) { $('call-err').textContent = 'Elige día y franja.'; return; }
      const txt = `${d.label.replace(/^(Hoy|Mañana), /, '')}, ${ssel.options[ssel.selectedIndex].textContent}`;
      $('call-ok').disabled = true; await step('llamada', null, txt);
      done(`Llamada pedida para el ${txt} (hora de Canarias). Jorge te confirmará por WhatsApp.`);
    };
  }
})();
