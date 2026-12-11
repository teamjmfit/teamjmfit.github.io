// TEAM JMFIT · referidos (migración 027) y embudo de captación (052): «Invita a un amigo» del cliente y embudo del entrenador.
(function () {
  const U = () => window.JMUI;
  const JOIN = location.origin + location.pathname.replace(/[^/]*$/, '') + 'unete.html';
  const BASE = location.origin + location.pathname.replace(/[^/]*$/, '') + 'unete.html?ref=';
  const STATES = [['nuevo', 'Nuevo'], ['contactado', 'Contactado'], ['prueba', 'Prueba / llamada'], ['cliente', 'Cliente'], ['perdido', 'Perdido']];
  const LBL = Object.fromEntries(STATES);
  const demoCode = c => (String(c.name || 'AMIGO').split(' ')[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'AMIGO') + '-' + String(c.id || '').replace(/[^A-Z0-9]/gi, '').slice(0, 3).toUpperCase();
  async function texts() {
    const rows = await DB.list('public_texts').catch(() => []);
    const g = k => (rows.find(r => r.key === k) || {}).value || '';
    return { me: g('referral_reward_referrer'), friend: g('referral_reward_friend') };
  }

  // ---------- Cliente
  function card(c) {
    const { ic } = U();
    return `<section class="card ref-card"><div class="row gap"><span class="ref-gift">🎁</span><div class="grow"><b>Invita a un amigo</b><small class="muted">Compártele tu enlace y entrenad juntos en TEAM JMFIT.</small></div>
      <button type="button" class="btn small" data-refopen>${ic('send')} Invitar</button></div></section>`;
  }
  async function open(c) {
    const { esc, ic, toast, modal } = U();
    let code = null, list = [];
    if (DB.mode === 'demo') { code = demoCode(c); list = []; }
    else {
      const r = await DB.get('referral_codes', c.id, 'client_id').catch(() => null); code = r && r.code;
      list = await DB.rpc('my_referrals').catch(() => []) || [];
    }
    if (!code) return toast('Tu código aún no está listo; prueba en unos minutos', 'err');
    const t = await texts(), link = BASE + encodeURIComponent(code);
    const msg = `¡Hola! Estoy entrenando con Jorge en TEAM JMFIT y me está yendo genial 💪 Si te animas, apúntate desde aquí y dile que vienes de mi parte: ${link}`;
    modal('Invita a un amigo', `<div class="ref">
      <p class="ref-code"><small>Tu código</small><b>${esc(code)}</b></p>
      <div class="ref-link"><input readonly value="${esc(link)}" aria-label="Tu enlace"><button type="button" class="btn small" data-copy>${ic('copy')} Copiar</button></div>
      <a class="btn primary block" target="_blank" rel="noopener" href="${esc(U().waHref('', msg))}">${ic('wa')} Compartir por WhatsApp</a>
      ${navigator.share ? `<button type="button" class="btn block" data-share>${ic('send')} Compartir…</button>` : ''}
      ${t.me || t.friend ? `<div class="ref-rw">${t.me ? `<p>🏆 <b>Tú:</b> ${esc(t.me)}</p>` : ''}${t.friend ? `<p>🎉 <b>Tu amigo:</b> ${esc(t.friend)}</p>` : ''}</div>` : ''}
      <h4>Tus invitados</h4>
      ${list.length ? `<ul class="list">${list.map(r => `<li><span class="grow">${esc(r.first_name)}<small>${esc(LBL[r.status] || r.status)}</small></span>${r.status === 'cliente' ? `<span class="pill ${r.reward_status === 'aplicado' ? 'green' : 'amber'}">${r.reward_status === 'aplicado' ? 'premio aplicado' : 'premio pendiente'}</span>` : ''}</li>`).join('')}</ul>` : '<p class="muted small">Todavía nadie se ha apuntado con tu enlace.</p>'}
    </div>`, { submitLabel: 'Cerrar', onSubmit: () => {} });
    const box = document.querySelector('.ref');
    box.querySelector('[data-copy]').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(link).then(() => toast('Enlace copiado', 'ok')).catch(() => {}); };
    const sh = box.querySelector('[data-share]'); if (sh) sh.onclick = () => navigator.share({ text: msg }).catch(() => {});
  }

  // ---------- Entrenador
  async function page(box, clients) {
    const { esc, ic, toast, safe, ago, loading } = U();
    box.innerHTML = loading();
    const [refs, codes, t] = await Promise.all([DB.list('referrals', { order: ['created_at', 'desc'], limit: 500 }).catch(e => { throw e; }), DB.list('referral_codes').catch(() => []), texts()]);
    const name = id => ((clients || []).find(c => c.id === id) || {}).name || '—';
    const cnt = k => refs.filter(r => r.status === k).length, total = refs.length;
    const conv = total ? Math.round(cnt('cliente') / total * 100) : 0;
    const pend = refs.filter(r => r.reward_status === 'pendiente'), nNew = cnt('nuevo');
    const STEP = { empezar: ['🚀 Quiere empezar', 'green'], llamada: ['📅 Llamada', 'amber'], contacto: ['💬 Que le escribas', ''] };
    const wa = r => { const ph = r.contact.replace(/\D/g, ''), first = String(r.name).trim().split(/\s+/)[0];
      const txt = r.next_step === 'llamada' ? `¡Hola ${first}! Soy Jorge, de TEAM JMFIT 👋 He visto que quieres una llamada${r.call_pref ? ' (' + r.call_pref + ')' : ''}. ¿Te viene bien a esa hora?`
        : r.next_step === 'empezar' ? `¡Hola ${first}! Soy Jorge, de TEAM JMFIT 👋 He visto que quieres empezar${r.plan ? ' con el plan ' + r.plan : ''}. ¡Bienvenid@! Te cuento los siguientes pasos:`
        : `¡Hola ${first}! Soy Jorge, de TEAM JMFIT 👋 Me dejaste tus datos en la web. ¿Te cuento cómo trabajo y vemos tu caso?`;
      return U().waHref((ph.length === 9 ? '34' : '') + ph, txt); };
    const rank = Object.entries(refs.reduce((a, r) => { if (r.referrer_client_id) { a[r.referrer_client_id] = a[r.referrer_client_id] || { n: 0, ok: 0 }; a[r.referrer_client_id].n++; if (r.status === 'cliente') a[r.referrer_client_id].ok++; } return a; }, {}))
      .sort((a, b) => b[1].ok - a[1].ok || b[1].n - a[1].n).slice(0, 5);
    box.innerHTML = `<div class="stack">
      <section class="card"><h3>Embudo</h3>${nNew ? `<p class="small">🔔 ${nNew} sin atender. Cambia su estado a «Contactado» cuando le escribas.</p>` : ''}<div class="ref-funnel">${STATES.map(([k, l]) => `<div class="rf rf-${k}"><b>${cnt(k)}</b><small>${l}</small></div>`).join('')}</div>
        <p class="muted small">${total} contacto${total === 1 ? '' : 's'} · conversión ${conv} %. Los que no acaban en cliente se borran solos a los 6 meses.</p></section>
      ${pend.length ? `<section class="card"><h3>🏆 Premios pendientes</h3><ul class="list">${pend.map(r => `<li><span class="grow">${esc(name(r.referrer_client_id))}<small>por traer a ${esc(r.name)}</small></span><button class="btn small" data-rwok="${r.id}">Marcar aplicado</button></li>`).join('')}</ul></section>` : ''}
      <section class="card"><h3>Tu enlace de captación</h3><p class="muted small">Ponlo en la bio de Instagram o mándalo a quien te pida información. Lo que rellenen aparece aquí.</p>
        <div class="ref-link"><input readonly value="${esc(JOIN)}" aria-label="Enlace de captación"><button type="button" class="btn small" data-copyjoin>${ic('copy')} Copiar</button></div></section>
      <section class="card"><div class="row gap"><h3 class="grow">Contactos</h3><button type="button" class="btn small primary" data-addref>${ic('plus')} Añadir contacto</button></div>
        <p class="muted small">¿Alguien viene de parte de un cliente sin usar su enlace? Añádelo aquí y elige de parte de quién: así le cuenta el premio.</p>${refs.length ? `<ul class="list ref-leads">${refs.map(r => `<li data-r="${r.id}"><span class="grow"><b>${esc(r.name)}</b>${r.goal ? `<small>🎯 ${esc(r.goal)}</small>` : ''}
          ${r.next_step ? `<span class="pill ${STEP[r.next_step][1]} ref-step">${STEP[r.next_step][0]}${r.plan ? ': ' + esc(r.plan) : ''}${r.call_pref ? ': ' + esc(r.call_pref) : ''}</span>` : ''}
          ${[r.service && 'Servicio: ' + r.service, r.experience, r.days_week && r.days_week + ' días/sem'].filter(Boolean).length ? `<small>${esc([r.service && 'Servicio: ' + r.service, r.experience, r.days_week && r.days_week + ' días/sem'].filter(Boolean).join(' · '))}</small>` : ''}
          ${r.message ? `<small class="ref-note">💬 ${esc(r.message)}${r.health_consent ? ' <span class="muted">· ✔ consentimiento salud</span>' : ''}</small>` : ''}
          <small>${r.referrer_client_id ? 'De parte de ' + esc(name(r.referrer_client_id)) : r.source === 'manual' ? 'Añadido por ti' : r.source === 'web' ? 'Web / Instagram' : 'Sin código'} · ${ago(r.created_at)} · ${esc(r.contact)}</small>${r.notes ? `<small class="ref-note">📝 ${esc(r.notes)}</small>` : ''}</span>
          <select data-st aria-label="Estado">${STATES.map(([k, l]) => `<option value="${k}" ${r.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
          ${/^\+?[\d\s]{9,}$/.test(r.contact) ? `<a class="icon-btn sm" target="_blank" rel="noopener" href="${esc(wa(r))}" title="WhatsApp">${ic('wa')}</a>` : ''}
          ${r.converted_client_id ? '' : `<button class="btn small" data-alta title="Crear su ficha de cliente en la app">${ic('plus')} Dar de alta</button>`}
          <button class="icon-btn sm" data-note title="Editar: de parte de quién y nota">${ic('edit')}</button>
          <button class="icon-btn sm danger" data-delref title="Eliminar este contacto (pruebas o gente que no sigue)" aria-label="Eliminar">${ic('trash')}</button></li>`).join('')}</ul>` : '<p class="empty">Aún no ha llegado ningún contacto.</p>'}</section>
      ${rank.length ? `<section class="card"><h3>Quién más recomienda</h3><ol class="ref-rank">${rank.map(([id, o]) => `<li>${esc(name(id))} <small>${o.n} invitado${o.n === 1 ? '' : 's'} · ${o.ok} cliente${o.ok === 1 ? '' : 's'}</small></li>`).join('')}</ol></section>` : ''}
      <section class="card"><h3>Premios</h3><form class="stack" data-rw>
        <label>Qué gana quien recomienda<input name="me" maxlength="160" value="${esc(t.me)}"></label>
        <label>Qué gana el amigo<input name="friend" maxlength="160" value="${esc(t.friend)}"></label>
        <button class="btn small">Guardar premios</button><small class="muted">Lo ven tus clientes en «Invita a un amigo» y el amigo en la página de alta.</small></form>
        <p class="muted small">Códigos creados: ${codes.length}. Cada cliente nuevo recibe el suyo automáticamente.</p></section>
    </div>`;
    const reload = () => page(box, clients);
    const actC = (clients || []).filter(c => !c.is_template).sort((a, b) => String(a.name).localeCompare(String(b.name), 'es'));
    function refSel(cur) { return `<label>Viene de parte de <small class="muted">(opcional)</small><select name="ref"><option value="">Nadie / no lo sé</option>${actC.map(c => `<option value="${esc(c.id)}" ${c.id === cur ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>`; }
    box.querySelectorAll('[data-r]').forEach(li => {
      const id = li.dataset.r, r = refs.find(x => x.id === id);
      li.querySelector('[data-st]').onchange = async e => { await safe(() => DB.update('referrals', id, { status: e.target.value }), 'Estado guardado'); reload(); };
      li.querySelector('[data-note]').onclick = () => U().modal('Editar contacto', `${refSel(r.referrer_client_id)}<label>Nota sobre ${esc(r.name)}<textarea name="n" rows="3">${esc(r.notes || '')}</textarea></label>`, { onSubmit: async (f, fd) => { await safe(() => DB.update('referrals', id, { notes: String(fd.get('n') || '').trim() || null, referrer_client_id: fd.get('ref') || null }), 'Contacto guardado'); reload(); } });
      li.querySelector('[data-delref]').onclick = async () => {
        if (!(await U().confirmBox(`Se borrará el contacto de ${r.name}${r.converted_client_id ? '. Su ficha de cliente en la app no se toca' : ''}. No se puede deshacer.`, 'Eliminar'))) return;
        await safe(() => DB.remove('referrals', id), 'Contacto eliminado'); reload();
      };
      const al = li.querySelector('[data-alta]'); if (al) al.onclick = () => {
        if (!window.JMClientForm) return;
        const ct = String(r.contact || '').trim(), mail = /@/.test(ct) ? ct.toLowerCase() : '', ph = mail ? '' : ct;
        window.JMClientForm(null, { data: { name: r.name, email: mail, phone: ph, service: r.service || '', goal: r.goal || '' }, onCreated: async cl => {
          await DB.update('referrals', id, { status: 'cliente', converted_client_id: cl.id }).catch(() => DB.update('referrals', id, { status: 'cliente' }).catch(() => {}));
        } });
      };
    });
    box.querySelector('[data-addref]').onclick = () => U().modal('Añadir contacto', `<label>Nombre<input name="name" required minlength="2" maxlength="80"></label>
      <label>WhatsApp o correo<input name="contact" required minlength="5" maxlength="120" placeholder="612 345 678"></label>
      ${refSel(null)}<label>Objetivo <small class="muted">(opcional)</small><input name="goal" maxlength="80"></label>
      <label>Nota <small class="muted">(opcional)</small><textarea name="n" rows="2"></textarea></label>
      <p class="muted small">Solo con su permiso para guardar sus datos y contactarle (se borran a los 6 meses si no se hace cliente).</p>`, { submitLabel: 'Añadir', onSubmit: async (f, fd) => {
        const nm = String(fd.get('name') || '').trim(), ct = String(fd.get('contact') || '').trim();
        if (nm.length < 2 || ct.length < 5) { toast('Pon nombre y un WhatsApp o correo', 'err'); return false; }
        await safe(() => DB.insert('referrals', { name: nm, contact: ct, goal: String(fd.get('goal') || '').trim() || null, notes: String(fd.get('n') || '').trim() || null, referrer_client_id: fd.get('ref') || null, consent: true, source: 'manual' }), 'Contacto añadido');
        reload(); } });
    const cj = box.querySelector('[data-copyjoin]'); if (cj) cj.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(JOIN).then(() => toast('Enlace copiado', 'ok')).catch(() => {}); };
    box.querySelectorAll('[data-rwok]').forEach(b => b.onclick = async () => { await safe(() => DB.update('referrals', b.dataset.rwok, { reward_status: 'aplicado' }), 'Premio marcado como aplicado'); reload(); });
    box.querySelector('[data-rw]').onsubmit = async e => {
      e.preventDefault(); const f = e.target;
      await safe(async () => { await DB.upsert('public_texts', { key: 'referral_reward_referrer', value: f.me.value.trim() }, 'key'); await DB.upsert('public_texts', { key: 'referral_reward_friend', value: f.friend.value.trim() }, 'key'); }, 'Premios guardados');
    };
  }
  window.JMRefer = { card, open, page };
})();
