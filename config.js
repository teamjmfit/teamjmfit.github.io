// =====================================================================
//  TEAM JMFIT · Configuración
//  Datos públicos de tu proyecto de Supabase (Settings → API Keys).
//  Si los dejas vacíos, la app funciona en MODO DEMO (datos de ejemplo
//  guardados solo en este navegador).
// =====================================================================
window.JMFIT_CONFIG = {
  SUPABASE_URL: 'https://ctbliwwthavmamcoekmr.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_AR6M97UM14PnBxpAh0wh6Q_v1uBPj35', // clave pública (publishable): segura en el navegador
  BRAND: 'TEAM JMFIT',
  // Hoja de Google con la base de alimentos (compartida solo lectura). Se puede cambiar desde la app.
  // Página de citas de Google Calendar para «Agendar llamada» en unete.html (vacío = selector de franjas propio)
  BOOKING_URL: 'https://calendar.app.google/r5fXV2pbBhBu5jx69',
  // Pagos online con Stripe. false = ocultos (no se enseña «Pagar ahora», ni el enlace en el WhatsApp de cobro, ni «Empezar ya» en unete.html).
  // Los enlaces siguen guardados en Tarifas: al darse de alta como autónomo basta con poner true.
  PAGOS_ONLINE: false,
  FOODS_SHEET: '1o1sP7U4-u8y4UKyzuICSbfVi4VPt8d5lTTpEFdyOla4'
};
