/* Cliente del panel admin: stats, prospectos con filtros y cambio de estado. */
window.GHadmin = (() => {
  function key() { return sessionStorage.getItem('gh_admin_key') || ''; }
  function token() { return sessionStorage.getItem('gh_token') || ''; }
  function headers(extra) {
    const h = { 'Content-Type': 'application/json' };
    const k = key(); if (k) h['x-admin-key'] = k;
    const t = token(); if (t) h['Authorization'] = 'Bearer ' + t;
    return { ...h, ...(extra || {}) };
  }
  async function req(path, opts = {}) {
    const r = await fetch(path, { ...opts, headers: headers(opts.headers) });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || 'Error');
    return data;
  }
  const ESTADOS = ['nuevo', 'contactado', 'interesado', 'cita-agendada', 'visita', 'seguimiento', 'apartado', 'inscrito', 'no-interesado', 'no-localizado'];
  /* Los 10 de arriba siguen siendo VÁLIDOS en el servidor (LEAD_ESTADOS): un prospecto
     ya marcado como no-interesado no se rompe ni se pierde. El panel solo ofrece el
     embudo básico, porque un menú de 10 no le ayuda a quien solo quiere saber
     "¿ya lo llamé?". Para volver a mostrar más, basta agregar la fila aquí. */
  const ESTADOS_UI = [
    ['nuevo', '🆕 Prospecto'],
    ['contactado', '📞 Contactado'],
    ['interesado', '💬 Interesado'],
    ['cita-agendada', '📅 Cita'],
    ['visita', '🏫 Visita'],
    ['inscrito', '🎓 Inscripción']
  ];

  function rows(obj) {
    return Object.entries(obj || {}).sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `<p><strong>${k}</strong>: ${v}</p>`).join('') || '<p class="muted">Sin datos.</p>';
  }
  function renderDashboard(s) {
    document.getElementById('dash-cards').innerHTML = `
      <div class="dash-card"><strong>${s.total}</strong><span>Prospectos</span></div>
      <div class="dash-card"><strong>${s.porEstado.nuevo || 0}</strong><span>Prospecto</span></div>
      <div class="dash-card"><strong>${s.porEstado['cita-agendada'] || 0}</strong><span>Citas</span></div>
      <div class="dash-card"><strong>${s.porEstado.visita || 0}</strong><span>Visitas</span></div>
      <div class="dash-card"><strong>${s.citasProximas}</strong><span>Citas próximas</span></div>
      <div class="dash-card"><strong>${s.porEstado.inscrito || 0}</strong><span>Inscripciones</span></div>`;
    document.getElementById('d-estado').innerHTML = rows(s.porEstado);
    document.getElementById('d-plantel').innerHTML = rows(s.porPlantel);
    document.getElementById('d-spec').innerHTML = rows(s.porEspecialidad);
    document.getElementById('d-camp').innerHTML = rows(s.porCampana);
  }
  return {
    ESTADOS, ESTADOS_UI,
    stats: (k) => req('/api/admin/stats', k ? { headers: { 'x-admin-key': k } } : {}),
    list: params => req('/api/prospectos' + (params || '')),
    seguimiento: params => req('/api/seguimiento' + (params || '')),
    patch: (id, body) => req('/api/prospectos/' + id, { method: 'PATCH', body: JSON.stringify(body) }),
    usuarios: () => req('/api/admin/users'),
    /* Inscritos (hoja Inscripciones): solo lectura, filtro opcional por plantel. */
    inscritos: params => req('/api/admin/inscritos' + (params || '')),
    crearUsuario: body => req('/api/admin/users', { method: 'POST', body: JSON.stringify(body) }),
    editarUsuario: (id, body) => req('/api/admin/users/' + id, { method: 'PATCH', body: JSON.stringify(body) }),
    eliminarUsuario: id => req('/api/admin/users/' + id, { method: 'DELETE' }),
    /* Cola de moderación del foro: un solo endpoint lista los dos tipos de
       pendiente (hilos y respuestas) y otro los resuelve. */
    foroPendientes: () => req('/api/admin/foro'),
    foroModerar: body => req('/api/admin/foro', { method: 'PATCH', body: JSON.stringify(body) }),
    renderDashboard
  };
})();
