// TEAM JMFIT · plantillas de fuerza para mayores de 50 (TEMAS MAYORES, Carballeira 26/27; perfil Vivifrail C2–D).
// Cuatro programas de 12 semanas (bloques de 3 semanas de carga + 1 de descarga): casa y gimnasio, principiante y avanzado.
// Documento completo con base, criterios de seguridad y paso de nivel: https://claude.ai/artifact/1B9PGDjcSaia8cwzjNHhWE
// Los ejercicios que no estén en el catálogo se añaden al crear la plantilla (grupo muscular, material y perfil).
(function () {
  const I = (exercise_name, sets, reps, rest_sec, target_rir, notes, extra) => Object.assign({ exercise_name, sets, reps, rest_sec, target_rir }, notes ? { notes } : {}, extra || {});
  // Potencia: sin RIR (no sirve para potencia), RPE ≈ 5 y cortar la serie cuando cae la velocidad
  const P = (name, sets, reps, rest, notes) => I(name, sets, reps, rest, null, notes, { target_rpe: 5 });

  // [nombre, grupo muscular, material, perfil] · el grupo «Movilidad» o «Cardio» no cuenta en el volumen
  const CATALOG = [
    ['Levantarse de la silla rápido', 'Cuádriceps / Glúteo', 'Silla', 'intermedio'],
    ['Sentadilla a silla', 'Cuádriceps / Glúteo', 'Silla', 'estiramiento'],
    ['Flexión inclinada en encimera', 'Pecho / Tríceps', 'Peso corporal', 'intermedio'],
    ['Remo con banda elástica', 'Espalda / Bíceps', 'Banda', 'acortamiento'],
    ['Puente de glúteo', 'Glúteo', 'Peso corporal', 'acortamiento'],
    ['Elevación de talones con apoyo', 'Gemelos', 'Peso corporal', 'intermedio'],
    ['Pallof press con banda', 'Core', 'Banda', 'intermedio'],
    ['Subida al escalón rápida', 'Cuádriceps / Glúteo', 'Escalón', 'intermedio'],
    ['Peso muerto rumano con mochila', 'Isquios / Glúteo', 'Mochila o garrafas', 'estiramiento'],
    ['Press de hombro con banda sentado', 'Hombro / Tríceps', 'Banda', 'intermedio'],
    ['Zancada estática con apoyo', 'Cuádriceps / Glúteo', 'Peso corporal', 'estiramiento'],
    ['Aperturas posteriores con banda', 'Hombro posterior', 'Banda', 'acortamiento'],
    ['Bicho muerto', 'Core', 'Peso corporal', 'intermedio'],
    ['Levantarse del suelo', 'Movilidad', 'Peso corporal', null],
    ['Circuito de equilibrio', 'Movilidad', 'Peso corporal', null],
    ['Caminata a ritmo vivo', 'Cardio', 'Ninguno', null],
    ['Sentadilla con salto bajo', 'Cuádriceps / Glúteo', 'Peso corporal', 'intermedio'],
    ['Elevación de talones unilateral con mancuerna', 'Gemelos', 'Mancuerna', 'estiramiento'],
    ['Paseo de maleta', 'Core', 'Mancuerna', null],
    ['Dominada asistida con banda', 'Espalda / Bíceps', 'Banda', 'estiramiento'],
    ['Remo invertido en TRX o mesa', 'Espalda / Bíceps', 'TRX', 'acortamiento'],
    ['Hip thrust unilateral en banco', 'Glúteo', 'Banco', 'acortamiento'],
    ['Plancha lateral', 'Core', 'Peso corporal', null],
    ['Curl femoral deslizante', 'Isquios', 'Toalla', 'intermedio'],
    ['Intervalos en escaleras o cuesta', 'Cardio', 'Ninguno', null],
    ['Prensa de piernas explosiva', 'Cuádriceps / Glúteo', 'Máquina', 'intermedio'],
    ['Peso muerto con barra hexagonal', 'Cuádriceps / Glúteo', 'Barra hexagonal', 'estiramiento'],
    ['Lanzamiento de balón medicinal al suelo', 'Core', 'Balón medicinal', null],
    ['Kettlebell swing', 'Isquios / Glúteo', 'Kettlebell', 'intermedio'],
    ['Paseo del granjero', 'Core', 'Mancuernas', null],
    ['Intervalos en bicicleta', 'Cardio', 'Bicicleta', null],
    // De gimnasio o mancuernas: suelen estar ya en el catálogo; si no, se crean con el nombre de cambios.js
    ['Jalón al pecho con agarre neutro', 'Espalda / Bíceps', 'Polea', 'intermedio'],
    ['Elevación de gemelos en prensa', 'Gemelos', 'Máquina', 'estiramiento'],
    ['Curl femoral sentado', 'Isquios', 'Máquina', 'estiramiento'],
    ['Remo con mancuerna a una mano', 'Espalda / Bíceps', 'Mancuerna', 'estiramiento'],
    ['Press plano con mancuernas', 'Pecho / Tríceps', 'Mancuernas', 'estiramiento'],
    ['Step-up al cajón', 'Cuádriceps / Glúteo', 'Mancuernas', 'intermedio'],
    ['Zancada hacia atrás con mancuernas', 'Cuádriceps / Glúteo', 'Mancuernas', 'estiramiento'],
    ['Curl de bíceps con mancuernas', 'Bíceps', 'Mancuernas', 'intermedio'],
    ['Remo con pecho apoyado', 'Espalda / Bíceps', 'Máquina', 'intermedio'],
    ['Press de hombro en máquina', 'Hombro / Tríceps', 'Máquina', 'intermedio'],
    ['Press de pecho en máquina', 'Pecho / Tríceps', 'Máquina', 'intermedio'],
    ['Press militar con mancuernas sentado', 'Hombro / Tríceps', 'Mancuernas', 'estiramiento'],
    ['Elevaciones laterales en polea baja', 'Hombro', 'Polea', 'estiramiento'],
    ['Curl de bíceps en polea baja con barra Z', 'Bíceps', 'Polea', 'acortamiento']
  ];

  const EQ = 'Circuito de equilibrio';
  const SEG = 'Antes de empezar: ¿síntomas nuevos, caídas, cambios de medicación? Parar ante dolor u opresión en el pecho, falta de aire desproporcionada, mareo o palpitaciones. Respirar durante el esfuerzo (sin aguantar el aire) y nunca llegar al fallo.';

  const PRESETS = [
    // ---------------- 1 · Principiante en casa
    { name: '+50 · Principiante en casa (2-3 días)', notes: 'Fuerza para mayores de 50 que empiezan. Silla, banda, mochila con garrafas y un escalón. 30-60 min. 3 días: A-B-A y B-A-B.', routines: [
      { name: 'Casa principiante A', day: 1, notes: 'Calentamiento 6-8 min: marcha en el sitio 2 min, círculos de hombro, cadera y tobillo, 8 sentadillas a silla sin carga y 8 remos con banda suave. Versión de 30 min: ejercicios 1-6 a 2 series + 5 min de equilibrio. Versión de 60 min: 3.ª serie en pierna + 15 min de caminata. ' + SEG, items: [
        P('Levantarse de la silla rápido', 2, '5', 90, 'Subir lo más rápido posible, bajar en 3 s. Progresión: manos en rodillas → brazos cruzados → con mochila ligera.'),
        I('Sentadilla a silla', 2, '8-12', 120, 4, 'Progresión: silla alta con manos → sin manos → con mochila → silla más baja. Semana 5: 3 series.', { tempo: '3-0-1-0' }),
        I('Flexión inclinada en encimera', 2, '8-12', 90, 4, 'Pared → encimera → respaldo de sofá → mesa baja.'),
        I('Remo con banda elástica', 2, '10-12', 90, 4, 'Banda anclada en la puerta. Pausa 1 s atrás. Más tensión: un paso atrás o banda más dura.'),
        I('Puente de glúteo', 2, '10-12', 90, 4, 'Pausa 2 s arriba. Bilateral → peso en caderas → semi-unilateral. Semana 5: 3 series.'),
        I('Elevación de talones con apoyo', 2, '12-15', 60, 3, '2 s abajo. Bilateral → más peso en una pierna → unilateral.'),
        I('Pallof press con banda', 2, '8 por lado', 60, null, 'Lento, 2 s con los brazos fuera sin dejar girar el tronco.'),
        I(EQ, 2, '10-30 s por tarea', 30, null, 'Siempre junto a la pared o encimera. Tándem → apoyo a una pierna → marcha talón-punta 3-4 m → una pierna girando la cabeza. Cuando se domine: contar hacia atrás de 3 en 3.')] },
      { name: 'Casa principiante B', day: 4, notes: 'Mismo calentamiento que A. En semanas de 3 días, alternar A-B-A y B-A-B. ' + SEG, items: [
        P('Subida al escalón rápida', 2, '4 por pierna', 90, 'Escalón de 15-20 cm. Subir rápido, bajar controlado. Con mano en la pared → sin apoyo → escalón más alto.'),
        I('Peso muerto rumano con mochila', 2, '10', 120, 4, 'Aprender primero con un palo en la espalda (cabeza, dorsal y sacro en contacto). Bajar en 3 s. Semana 5: 3 series.', { tempo: '3-0-1-0' }),
        I('Press de hombro con banda sentado', 2, '10-12', 90, 4, 'Banda ligera → media → de pie.'),
        I('Zancada estática con apoyo', 2, '6-10 por pierna', 90, 4, 'Mano en el respaldo de una silla. Rango corto → completo → con mochila. Semana 5: 3 series.'),
        I('Aperturas posteriores con banda', 2, '12-15', 60, 3, 'Brazos casi rectos, juntar escápulas.'),
        I('Bicho muerto', 2, '6-8 por lado', 60, null, 'Lumbar apoyada todo el rato. Solo piernas → brazo y pierna contrarios.'),
        I('Levantarse del suelo', 2, '3', 90, null, 'Sin prisa y con apoyos; con una silla al lado al principio. Enseña a levantarse tras una caída. Pausa sentado antes de ponerse de pie si marea.'),
        I(EQ, 2, '10-30 s por tarea', 30, null, 'Igual que en A, junto a un apoyo.')] }] },

    // ---------------- 2 · Avanzado en casa
    { name: '+50 · Avanzado en casa (3 días)', notes: 'Fuerza, hipertrofia y potencia para mayores de 50 con ≥6 meses de fuerza. Mancuernas o kettlebells (6-24 kg), bandas, banco, cajón. 45-60 min.', routines: [
      { name: 'Casa avanzado A · Rodilla + empuje', day: 1, notes: 'Calentamiento 8 min: 3 min de marcha rápida o step, movilidad de cadera, columna torácica y tobillo, 1 serie de aproximación de los 2 primeros ejercicios al 50 %. ' + SEG, items: [
        P('Sentadilla con salto bajo', 3, '4-5', 120, 'Intención máxima, aterrizar suave. Sin saltos si hay osteoporosis con fracturas, prótesis, artrosis dolorosa o incontinencia: levantarse explosivo con mancuernas sin despegar.'),
        I('Sentadilla goblet', 3, '6-10', 120, 3, 'Semanas 5-12: 4 series, RIR 2. Sin carga suficiente: tempo 4-0-1 o pausa de 2 s abajo.', { tempo: '3-0-1-0' }),
        I('Sentadilla búlgara', 3, '8-10 por pierna', 105, 3, 'Con mancuernas. Mano en la pared si hace falta.'),
        I('Press plano con mancuernas', 3, '8-10', 105, 3, 'En banco o en el suelo. 2 s bajando.'),
        I('Remo con mancuerna a una mano', 3, '8-12', 90, 3, 'Apoyado en banco o silla.'),
        I('Elevación de talones unilateral con mancuerna', 3, '10-15', 60, 2, '2 s abajo en estiramiento (en un escalón).'),
        I('Paseo de maleta', 3, '20-30 m por lado', 60, null, 'Una mancuerna en un lado, tronco recto sin inclinarse.')] },
      { name: 'Casa avanzado B · Cadera + tracción', day: 3, notes: 'Mismo calentamiento que A. ' + SEG, items: [
        P('Kettlebell swing', 3, '6-8', 120, 'Cadera explosiva, brazos relajados. Parar la serie si cae la velocidad. RPE 5-6.'),
        I('Peso muerto rumano', 3, '8-10', 120, 3, 'Con mancuernas. 3 s bajando. Semanas 5-12: 4 series, RIR 2.', { tempo: '3-0-1-0' }),
        I('Step-up al cajón', 3, '8 por pierna', 105, 3, 'Cajón de 30-40 cm con mancuernas.'),
        I('Press de hombro con mancuernas', 3, '8-10', 105, 3, 'De pie.'),
        I('Dominada asistida con banda', 3, '6-10', 120, 3, 'Sin barra: remo invertido en TRX o bajo una mesa robusta.'),
        I('Hip thrust unilateral en banco', 3, '10-12 por pierna', 90, 2, 'Pausa 1 s arriba.'),
        I('Plancha lateral', 3, '20-40 s por lado', 60, null, 'Línea recta. De rodillas si cuesta.')] },
      { name: 'Casa avanzado C · Completo + equilibrio + intervalos', day: 5, notes: 'Mismo calentamiento que A. Intervalos opcionales al final, en superficie conocida (en intervalos al aire libre se han registrado caídas). ' + SEG, items: [
        P('Subida al escalón rápida', 3, '4 por pierna', 105, 'Subir lo más rápido posible. Semanas 9-12: 4 series.'),
        I('Zancada hacia atrás con mancuernas', 3, '8-10 por pierna', 105, 3),
        I('Flexiones', 3, '6-12', 90, 3, 'Inclinadas → en el suelo → con pausa abajo.'),
        I('Remo invertido en TRX o mesa', 3, '10-12', 90, 2, 'Agarre neutro. Sin TRX: remo con banda.'),
        I('Curl femoral deslizante', 3, '6-10', 90, 3, 'Toalla en suelo liso, bajada lenta. Avanzado: nórdico asistido con banda.'),
        I('Elevaciones laterales', 2, '12-15', 60, 2, 'En biserie con el curl.', { superset: 'A' }),
        I('Curl de bíceps con mancuernas', 2, '12-15', 60, 2, null, { superset: 'A' }),
        I(EQ, 2, '20-45 s o 5-10 reps', 30, null, '6-8 tareas: una pierna sobre cojín, alcance en estrella (3 direcciones), tándem hacia atrás, una pierna lanzando una pelota a la pared, doble tarea cognitiva.'),
        I('Intervalos en escaleras o cuesta', 6, '1 min', 105, null, 'Borg 15-17 (CR10 7-8), 1,5-2 min suaves entre series. Subir a 8 series en el bloque 3.')] }] },

    // ---------------- 3 · Principiante en gimnasio
    { name: '+50 · Principiante en gimnasio (2-3 días)', notes: 'Fuerza para mayores de 50 que empiezan, con máquinas guiadas y cargas medibles. 45-60 min. 3 días: A-B-A y B-A-B. Sin test de 1RM.', routines: [
      { name: 'Gym principiante A', day: 1, notes: 'Calentamiento 8-10 min: 5 min de bici o elíptica a Borg 10-11, movilidad de cadera, hombro y tobillo, 1 serie de aproximación de prensa y press al 50 %. Carga inicial: la que permitiría 15-20 reps, haciendo 10-12. Sesión de 60 min: 10-15 min de bici o elíptica a Borg 12-13 al final. ' + SEG, items: [
        P('Prensa de piernas explosiva', 2, '5', 105, 'Semanas 1-4: levantarse rápido del banco sin carga. Desde la semana 5: prensa al 40-50 % empujando lo más rápido posible, 3 series.'),
        I('Prensa de piernas', 2, '8-12', 120, 4, 'Semanas 1-2 a RIR 4-5. Semana 5: 3 series. Apuntar la posición del asiento.', { tempo: '2-0-1-0' }),
        I('Press de pecho en máquina', 2, '10-12', 105, 4, 'Bloque 3: 3 series.'),
        I('Jalón al pecho con agarre neutro', 2, '10-12', 105, 4, 'Bloque 3: 3 series.'),
        I('Curl femoral sentado', 2, '10-12', 90, 3, '2 s volviendo.'),
        I('Elevación de gemelos en prensa', 2, '12-15', 60, 3, '2 s abajo.'),
        I('Pallof press', 2, '8 por lado', 60, null, 'En polea, lento.'),
        I(EQ, 2, '10-30 s por tarea', 30, null, 'Junto a la espaldera: tándem, una pierna, marcha talón-punta, una pierna con alcance.')] },
      { name: 'Gym principiante B', day: 4, notes: 'Mismo calentamiento que A. ' + SEG, items: [
        P('Subida al escalón rápida', 2, '4 por pierna', 105, 'Cajón bajo, subir lo más rápido posible. Semana 5: 3 series.'),
        I('Peso muerto rumano', 2, '8-10', 120, 4, 'Con mancuernas, 3 s bajando. Si la bisagra no sale: hip thrust en máquina. Semana 5: 3 series.', { tempo: '3-0-1-0' }),
        I('Remo con pecho apoyado', 2, '10-12', 105, 4, 'En máquina.'),
        I('Press de hombro en máquina', 2, '10-12', 105, 4),
        I('Sentadilla goblet', 2, '8-10', 105, 4, 'Bajando a un cajón o banco.'),
        I('Extensión de cuádriceps', 2, '12-15', 60, 3, 'Pausa 1 s arriba.'),
        I('Bicho muerto', 2, '8 por lado', 60, null, 'O plancha frontal 20-30 s.'),
        I(EQ, 2, '10-30 s por tarea', 30, null, 'Igual que en A.')] }] },

    // ---------------- 4 · Avanzado en gimnasio
    { name: '+50 · Avanzado en gimnasio (3 días)', notes: 'Fuerza máxima, hipertrofia y potencia para mayores de 50 robustos con ≥6 meses de fuerza. 60 min. A pesada, B pesada-media, C media con intervalos.', routines: [
      { name: 'Gym avanzado A · Pesada (rodilla + empuje)', day: 1, notes: 'Calentamiento 10 min: 5 min de bici o remo a Borg 11-12, movilidad, aproximaciones 50 % × 8, 70 % × 4, 85 % × 2. Cargas con RM submáximas, sin test de 1RM. Bloque 3: contraste (sentadilla 3 × 5 al 80 % y, a los 2-3 min, 3 × 4 rápida al 40 %). ' + SEG, items: [
        P('Prensa de piernas explosiva', 3, '4-6', 150, 'Al 40-50 % 1RM, lo más rápido posible. Cortar si cae la velocidad (VL ≤20 %). RPE 5-6.'),
        I('Sentadilla trasera', 3, '6-8', 150, 3, 'O hack / multipower. Al 75-80 %. Semanas 5-12: 4 series, RIR 2.', { tempo: '2-0-1-0' }),
        I('Press inclinado con mancuernas', 3, '6-8', 120, 3),
        I('Jalón al pecho', 3, '6-8', 120, 3, 'O dominada asistida en máquina.'),
        I('Sentadilla búlgara', 3, '8 por pierna', 105, 3),
        I('Elevación de gemelos de pie', 3, '8-12', 90, 2, '2 s abajo.'),
        I('Extensión de cuádriceps', 2, '10-15', 60, 2, 'Pausa arriba.')] },
      { name: 'Gym avanzado B · Pesada-media (cadera + tracción)', day: 3, notes: 'Mismo calentamiento que A. ' + SEG, items: [
        P('Lanzamiento de balón medicinal al suelo', 3, '5', 120, 'O pase de pecho a la pared, o kettlebell swing. Intención máxima. RPE 5-6.'),
        I('Peso muerto con barra hexagonal', 3, '5-8', 150, 3, 'O rumano con barra. Al 75-85 %. Semanas 5-12: 4 series, RIR 2.'),
        I('Remo con pecho apoyado', 3, '8-10', 120, 3),
        I('Press militar con mancuernas sentado', 3, '8-10', 120, 3),
        I('Hip thrust', 3, '8-10', 105, 2, 'Pausa 1 s arriba.'),
        I('Curl femoral sentado', 3, '8-12', 90, 2),
        I('Paseo del granjero', 3, '30 m', 90, null, 'Carga exigente, tronco firme.')] },
      { name: 'Gym avanzado C · Media + equilibrio + intervalos', day: 5, notes: 'Mismo calentamiento que A. Con enfermedad cardiovascular: autorización médica e intervalos suaves primero. ' + SEG, items: [
        P('Subida al escalón rápida', 3, '4 por pierna', 120, 'Con mancuernas ligeras (30-50 %), lo más rápido posible.'),
        I('Prensa de piernas', 3, '10-12', 120, 2, 'Al 65-75 %.'),
        I('Press de pecho en máquina', 3, '8-12', 105, 2, 'O fondos asistidos en máquina.'),
        I('Remo en polea baja', 3, '10-12', 90, 2, 'Agarre neutro.'),
        I('Face pull', 2, '12-15', 60, 2),
        I('Elevaciones laterales en polea baja', 2, '12-15', 60, 2, 'En biserie con el curl.', { superset: 'A' }),
        I('Curl de bíceps en polea baja con barra Z', 2, '12-15', 60, 2, null, { superset: 'A' }),
        I('Plancha lateral', 2, '30 s por lado', 60, null, 'Alternar con Pallof press en polea.'),
        I(EQ, 2, '20-45 s por tarea', 30, null, '6-8 tareas: una pierna en superficie inestable, alcance en estrella, perturbaciones con banda, doble tarea.'),
        I('Intervalos en bicicleta', 6, '1 min', 120, null, 'Borg 15-17, 2 min suaves entre series. Bloque 3: 4 × 4 min a Borg 15-16 con 3 min suaves.')] }] }
  ];

  window.JMFIT_SENIOR = { presets: PRESETS, catalog: CATALOG };
})();
