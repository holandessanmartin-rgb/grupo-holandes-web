/* Testimonios reales de alumnos.
   ⚠️ REGLA: solo testimonios AUTORIZADOS. No inventar textos, nombres ni calificaciones.
   `isPlaceholder: true` marca texto de relleno: NUNCA debe publicarse.
   Textos citados VERBATIM desde las reseñas de Google del plantel; solo se les
   quitó el ruido de la interfaz (emojis de reacción, "Foto N de la opinión…",
   "…Más", "Editado", contadores, marcas de tiempo de video). No se reescriben
   ni se corregen faltas.
   Solo reseñas de 5 estrellas confirmadas por el aria-label de Google.
   Firma visible en el sitio: iniciales + plantel. `fuente` da pie al aviso
   "Reseñas verificadas de Google". */
const TESTIMONIALS = [
  {
    id: 'test-1',
    texto: 'Execelentes maestro, mucha práctica y poca teoría, te enseñan bien, te explican a detalle que hace que no y etc etc, tienen mucha herramienta buena, equipo especializado para las prácticas, la teoría bien explicada, tanto en preguntas y respuestas, lo recomiendo',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'M.L.',
    especialidad: '',
    campus: 'san-martin-oaxaca',
    fuente: 'Google'
  },
  {
    id: 'test-2',
    texto: 'Es buena escuela, la mayor parte es práctico y fácil de aprender, los profes están preparados y resuelven las dudas',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'K.V.',
    especialidad: '',
    campus: 'san-martin-oaxaca',
    fuente: 'Google'
  },
  {
    id: 'test-3',
    texto: 'Es una buena opción para empezar aprender mecánica y tiene muy buenas opciones de estudios en lo que aprendí mucho y ya voy a poner mi taller estudien chavos es la mejor escuela',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'O.C.L.',
    especialidad: '',
    campus: 'san-martin-oaxaca',
    fuente: 'Google'
  },
  {
    id: 'test-4',
    texto: 'Excelente institución, las clases son 10/10 y un ambiente excelente',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.R.',
    especialidad: '',
    campus: 'san-martin-oaxaca',
    fuente: 'Google'
  },
  {
    id: 'test-5',
    texto: 'Muy buena escuela para empezar a conocer el mundo de la mecánica automotriz',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.G.',
    especialidad: '',
    campus: 'san-martin-oaxaca',
    fuente: 'Google'
  },
  {
    id: 'test-6',
    texto: 'Excelente servicio y un aprendizaje muy profesional',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'J.A.',
    especialidad: '',
    campus: 'san-martin-oaxaca',
    fuente: 'Google'
  },
  {
    id: 'test-7',
    texto: 'Excelente plantel es el mejor enseñan de lo mejor mis respetos',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.M.',
    especialidad: '',
    campus: 'san-martin-oaxaca',
    fuente: 'Google'
  },
  /* ——— Plantel Santa María del Tule (reseñas 5★ de Google) ——— */
  {
    id: 'test-8',
    texto: 'Excelente escuela de mecánica. Los maestros explican muy bien, tienen mucha experiencia y las prácticas ayudan bastante a aprender de manera más fácil. Un buen lugar para quienes quieren aprender mecánica desde cero y mejorar sus conocimientos.',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.G.A.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-9',
    texto: 'Una escuela muy dedicada a la enseñanza práctica y teórica , cuenta con personas especialistas en cada tema , cuenta con la herramienta y las instalaciones adecuada, limpias y ordenadas. Es una de tus mejores opciones si estás buscando reforzar tus conocimientos en la mecánica o si estás empezando. ¡¡La mecánica te espera!!',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'R.E.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-10',
    texto: 'Mi experiencia en la escuela automotriz ha sido muy buena. He aprendido bastante sobre mecánica y he tenido la oportunidad de practicar y conocer mejor cómo funcionan los vehículos. Los maestros explican los temas y las prácticas ayudan mucho a entenderlos. Es un buen lugar para aprender y seguir mejorando en el área automotriz.”',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'J.L.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-11',
    texto: 'Muy buena escuela, las clases son muy prácticas y fáciles de entender',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'J.L.M.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-12',
    texto: 'Muy buen plantel educativo, maestros muy chidos y herramientas suficientes para aprender',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'J.H.S.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-13',
    texto: 'Buena escuela de aprendizaje con 90% de práctica',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'B.A.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-14',
    texto: 'La escuela cuenta con varias herramientas .. las clases son muy practicas Y el ambiente muy agradable 10 de 10',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'D.M.L.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-15',
    texto: 'Muy buena escuela con buenos maestros, las instalaciones hacen que las prácticas sean eficientes.',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.H.R.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-16',
    texto: 'Muy buena experiencia, la verdad los profesores son muy accesibles al igual que los horarios',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'I.Y.G.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-17',
    texto: 'Gran opción para estudiar mecánica automotriz en Oaxaca',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.M.H.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-18',
    texto: 'Recomendado la escuela de mecánica del grupo holandes 90% prácticas el director es muy amable y los profesores enseñan muy bien',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'F.H.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-19',
    texto: 'Es una escuela muy completa,, exelente estructura, exelentes profesores y exelente sistema educativo y no puede faltar exelente ambiente escolar',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'J.R.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-20',
    texto: 'Te explican mediante las prácticas que realizas, la escuela tienen buenas instalaciones y te apoyan en las cosas que no entiendas y te apoyan en las prácticas que realizan mediante a cada módulo, los maestros tienen buenos conocimientos de los módulos que pasas y estés realizando',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'M.A.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-21',
    texto: 'La escuela es buena y las instalaciones están bien equipadas con motores y herramientas modernas. Los profesores explican bien la teoría, . Es una gran opción para aprender las bases y la electrónica del auto',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'J.J.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-22',
    texto: 'La mejor escuela, actualmente llevo la carrera de mecánica a gasolina  , en el modulo de autotronica, me ha parecido muy buenas las clases  y sobre todo las practicas son muy interesantes, y los maestros están muy capacitados',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'L.H.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-23',
    texto: 'Excelente escuela, buen equipo de trabajo y excelentes profesores.',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'G.M.P.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-24',
    texto: 'Buen lugar, buen ambiente y enseñan bien 10/10',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'E.M.M.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-25',
    texto: 'Muy buenas instalaciones y muy buen ambiente de práctica',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'B.A.S.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-26',
    texto: 'Muy buena escuela en el cual pude aprender desde cero sobre gasolina he diesel y la verdad aprendí mucho',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.M.S.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-27',
    texto: 'Es una excelente escuela, la experiencia es buena y los maestros amables y cualquier duda la resuelven',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'C.R.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-28',
    texto: 'El aprendizaje es muy bueno, las prácticas son muy buenas, recomendado el lugar, lo recomiendo',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'J.H.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-29',
    texto: 'Es un lugar bonito y q recibes buenas y bonitas experiencias tanto en práctica como teorico',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'Z.N.C.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-30',
    texto: 'las clases son muy buenas,  explican bien, los manuales traen buena imformacion, aprendes luego',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'C.H.L.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-31',
    texto: 'Lo recomiendo por que es practicas y teórico',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'N.A.G.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-32',
    texto: 'Es una muy buena escuela si no que la mejor del estado, muy buenos profesores y un lugar agradable',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'J.J.L.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-33',
    texto: 'Tiene buenas clases en practica buenos profesores, enseñan muy bien, te explican muy bien',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.R.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-34',
    texto: 'Muy buena atención a cliente y te explican paso a paso todo lo que conlleva estudiar con ellos  en la escuela recomendado todo',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.T.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  {
    id: 'test-35',
    texto: 'Ya casi salgo, cuando entré no tenía conocimiento, ahora que egrese pondré mi taller y refaccionaría',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'U.C.',
    especialidad: '',
    campus: 'santa-maria-tule',
    fuente: 'Google'
  },
  /* ——— Plantel Tehuacán (reseñas 5★ de Google) ——— */
  {
    id: 'test-36',
    texto: 'Excelente opción para estudiar en Tehuacan  con instalaciones reales',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.H.',
    especialidad: '',
    campus: 'tehuacan',
    fuente: 'Google'
  },
  /* ——— Plantel Villahermosa (reseñas 5★ de Google) ——— */
  {
    id: 'test-37',
    texto: 'La escuela de mecánica Grupo Holandes, es una buena opción para aprender el oficio, tienen las especialidades de Mecánica Diesel, Mecánica Automotriz (gasolina), Electrónica Automotriz, Reparación de Motocicletas. Las clases son lo que dicen 90% prácticas.',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'F.M.R.',
    especialidad: '',
    campus: 'villahermosa',
    fuente: 'Google'
  },
  {
    id: 'test-38',
    texto: 'Excelentes maestros, con mucho conocimiento en la.materia',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'L.C.',
    especialidad: '',
    campus: 'villahermosa',
    fuente: 'Google'
  },
  {
    id: 'test-39',
    texto: 'Excelente escuela y muy buenos métodos de aprendizaje muy práctico todo',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'J.A.P.',
    especialidad: '',
    campus: 'villahermosa',
    fuente: 'Google'
  },
  {
    id: 'test-40',
    texto: 'Excelente escuela y buenos maestros',
    calificacion: 5,
    isPlaceholder: false,
    autor: 'A.E.',
    especialidad: '',
    campus: 'villahermosa',
    fuente: 'Google'
  }
];

function getAllTestimonials() {
  return TESTIMONIALS.filter(t => !t.isPlaceholder);
}

function getTestimonialsBySpecialty(specialtyId) {
  return TESTIMONIALS.filter(t => !t.isPlaceholder && t.especialidad === specialtyId);
}

function getTestimonialsByCampus(campusId) {
  return TESTIMONIALS.filter(t => !t.isPlaceholder && t.campus === campusId);
}

function getRandomTestimonials(count = 3) {
  const all = getAllTestimonials();
  const shuffled = [...all].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function renderStars(rating) {
  return '⭐'.repeat(rating);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TESTIMONIALS,
    getAllTestimonials,
    getTestimonialsBySpecialty,
    getTestimonialsByCampus,
    getRandomTestimonials,
    renderStars
  };
}
