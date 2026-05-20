(function () {
  const STATE_KEY = "lucyTejadaPlatformState";
  const SESSION_KEY = "lucyTejadaPlatformSession";
  const VERSION = 1;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function defaultState() {
    return {
      meta: {
        version: VERSION,
        updatedAt: new Date().toISOString(),
      },
      users: [
        {
          id: "u-admin",
          name: "Mariana Tejada",
          email: "administracion@lucytejada.edu.co",
          accessMode: "institutional",
          role: "admin",
          age: 34,
          interest: "gestion",
        },
        {
          id: "u-teacher",
          name: "Carlos Restrepo",
          email: "profesor@lucytejada.edu.co",
          accessMode: "institutional",
          role: "profesor",
          age: 42,
          interest: "musica",
        },
        {
          id: "u-student",
          name: "Mariana López",
          email: "estudiante@lucytejada.edu.co",
          accessMode: "institutional",
          role: "estudiante",
          age: 19,
          interest: "musica",
        },
      ],
      programs: [
        {
          id: "prog-danza",
          name: "Danza",
          category: "Artes vivas",
          description: "Formación en expresión corporal, danza contemporánea y montaje escénico.",
          coordinator: "Elena Martínez",
          capacity: 400,
          enrolled: 382,
          status: "Activo",
        },
        {
          id: "prog-teatro",
          name: "Teatro",
          category: "Artes escénicas",
          description: "Talleres de actuación, voz, dramaturgia y creación colectiva.",
          coordinator: "Miguel Cárdenas",
          capacity: 280,
          enrolled: 211,
          status: "Activo",
        },
        {
          id: "prog-musica",
          name: "Música",
          category: "Formación musical",
          description: "Procesos de iniciación, ensamble, guitarra popular y apreciación musical.",
          coordinator: "Carlos Restrepo",
          capacity: 320,
          enrolled: 245,
          status: "Activo",
        },
        {
          id: "prog-artes",
          name: "Artes Visuales",
          category: "Artes plásticas",
          description: "Dibujo, pintura, composición visual y portafolio artístico.",
          coordinator: "Lucía Salazar",
          capacity: 260,
          enrolled: 198,
          status: "Activo",
        },
      ],
      teachers: [
        {
          id: "teacher-carlos",
          userId: "u-teacher",
          name: "Carlos Restrepo",
          email: "profesor@lucytejada.edu.co",
          phone: "315 440 2231",
          specialty: "Música y guitarra popular",
          status: "Activo",
        },
        {
          id: "teacher-elena",
          userId: "",
          name: "Elena Martínez",
          email: "elena.martinez@lucytejada.edu.co",
          phone: "310 225 7781",
          specialty: "Danza contemporánea",
          status: "Activo",
        },
        {
          id: "teacher-lucia",
          userId: "",
          name: "Lucía Salazar",
          email: "lucia.salazar@lucytejada.edu.co",
          phone: "301 884 1200",
          specialty: "Pintura y dibujo",
          status: "Activo",
        },
      ],
      venues: [
        {
          id: "venue-auditorio",
          name: "Auditorio Principal",
          type: "Auditorio",
          capacity: 180,
          status: "Disponible",
          maintenance: "Revisión de sonido: 2026-06-12",
        },
        {
          id: "venue-musica",
          name: "Salón de Música",
          type: "Aula especializada",
          capacity: 32,
          status: "Disponible",
          maintenance: "Afinación de instrumentos: 2026-06-05",
        },
        {
          id: "venue-danza",
          name: "Sala de Danza",
          type: "Sala de ensayo",
          capacity: 45,
          status: "Reservado",
          maintenance: "Piso y espejos revisados",
        },
        {
          id: "venue-galeria",
          name: "Galería Lucy Tejada",
          type: "Exposición",
          capacity: 90,
          status: "Disponible",
          maintenance: "Montaje disponible",
        },
      ],
      classes: [
        {
          id: "class-guitarra",
          title: "Guitarra Popular I",
          programId: "prog-musica",
          teacherId: "teacher-carlos",
          venueId: "venue-musica",
          days: "Lunes y miércoles",
          startTime: "16:00",
          endTime: "18:00",
          status: "Activa",
          capacity: 25,
        },
        {
          id: "class-danza",
          title: "Danza Contemporánea II",
          programId: "prog-danza",
          teacherId: "teacher-elena",
          venueId: "venue-danza",
          days: "Martes y jueves",
          startTime: "14:00",
          endTime: "16:00",
          status: "Activa",
          capacity: 30,
        },
        {
          id: "class-pintura",
          title: "Pintura al Óleo II",
          programId: "prog-artes",
          teacherId: "teacher-lucia",
          venueId: "venue-galeria",
          days: "Viernes",
          startTime: "10:00",
          endTime: "12:00",
          status: "Activa",
          capacity: 22,
        },
      ],
      reservations: [
        {
          id: "res-guitarra",
          classId: "class-guitarra",
          venueId: "venue-musica",
          date: "2026-05-25",
          startTime: "16:00",
          endTime: "18:00",
          status: "Confirmada",
        },
        {
          id: "res-danza",
          classId: "class-danza",
          venueId: "venue-danza",
          date: "2026-05-26",
          startTime: "14:00",
          endTime: "16:00",
          status: "Confirmada",
        },
      ],
      enrollments: [
        {
          id: "enr-mariana",
          userId: "u-student",
          classId: "class-guitarra",
          status: "Activa",
          attendance: 95,
        },
      ],
      materials: [
        {
          id: "mat-acordes",
          classId: "class-guitarra",
          title: "Guía de acordes básicos",
          type: "PDF",
          url: "#",
        },
        {
          id: "mat-ritmo",
          classId: "class-guitarra",
          title: "Ejercicios de ritmo y ensamble",
          type: "Video",
          url: "#",
        },
        {
          id: "mat-pintura",
          classId: "class-pintura",
          title: "Luz y sombra en óleo",
          type: "PDF",
          url: "#",
        },
      ],
      progress: [
        {
          id: "prog-mariana-guitarra",
          userId: "u-student",
          classId: "class-guitarra",
          percent: 72,
          note: "Buen dominio de acordes abiertos. Reforzar cambios rápidos.",
          lastUpdated: "2026-05-20",
        },
      ],
    };
  }

  function saveState(state) {
    state.meta = state.meta || {};
    state.meta.version = VERSION;
    state.meta.updatedAt = new Date().toISOString();
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    return state;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (!raw) return saveState(defaultState());
      const parsed = JSON.parse(raw);
      if (!parsed.meta || parsed.meta.version !== VERSION) return saveState(defaultState());
      return parsed;
    } catch (error) {
      return saveState(defaultState());
    }
  }

  function resetState() {
    localStorage.removeItem(STATE_KEY);
    return saveState(defaultState());
  }

  function updateState(mutator) {
    const state = loadState();
    const result = mutator(state);
    saveState(state);
    return result === undefined ? state : result;
  }

  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY) || "null");
    } catch (error) {
      return null;
    }
  }

  function setSession(user) {
    const session = {
      userId: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      startedAt: new Date().toISOString(),
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  function currentUser() {
    const session = getSession();
    if (!session) return null;
    return loadState().users.find((user) => user.id === session.userId) || null;
  }

  function findUserByEmail(email) {
    const normalized = String(email || "").trim().toLowerCase();
    return loadState().users.find((user) => user.email.toLowerCase() === normalized) || null;
  }

  function login(email, password) {
    const user = findUserByEmail(email);
    if (!user) {
      return { ok: false, message: "Correo o contraseña incorrectos." };
    }
    if (user.accessMode === "institutional") {
      if (!String(password || "").trim()) {
        return { ok: false, message: "Ingresa la clave institucional." };
      }
      setSession(user);
      return { ok: true, user };
    }
    if (user.password !== password) {
      return { ok: false, message: "Correo o contraseña incorrectos." };
    }
    setSession(user);
    return { ok: true, user };
  }

  function interestToProgramId(interest) {
    const normalized = String(interest || "").toLowerCase();
    if (normalized.includes("danza")) return "prog-danza";
    if (normalized.includes("teatro")) return "prog-teatro";
    if (normalized.includes("visual") || normalized.includes("pintura")) return "prog-artes";
    return "prog-musica";
  }

  function firstClassForInterest(state, interest) {
    const programId = interestToProgramId(interest);
    return state.classes.find((item) => item.programId === programId) || state.classes[0];
  }

  function registerStudent(payload) {
    const name = String(payload.name || "").trim();
    const email = String(payload.email || "").trim().toLowerCase();
    const password = String(payload.password || "");
    const age = Number(payload.age || 0);
    const interest = payload.interest || "musica";

    if (!name || !email || !password || !age) {
      return { ok: false, message: "Completa nombre, correo, edad y contraseña." };
    }

    const state = loadState();
    if (state.users.some((user) => user.email.toLowerCase() === email)) {
      return { ok: false, message: "Ya existe una cuenta con ese correo." };
    }

    const user = {
      id: uid("u"),
      name,
      email,
      password,
      role: "estudiante",
      age,
      interest,
    };
    const classItem = firstClassForInterest(state, interest);

    state.users.push(user);
    if (classItem) {
      state.enrollments.push({
        id: uid("enr"),
        userId: user.id,
        classId: classItem.id,
        status: "Activa",
        attendance: 100,
      });
      state.progress.push({
        id: uid("progress"),
        userId: user.id,
        classId: classItem.id,
        percent: 12,
        note: "Inscripción creada desde el portal web.",
        lastUpdated: new Date().toISOString().slice(0, 10),
      });
      const program = state.programs.find((item) => item.id === classItem.programId);
      if (program) program.enrolled = Number(program.enrolled || 0) + 1;
    }

    saveState(state);
    setSession(user);
    return { ok: true, user };
  }

  function roleHome(role) {
    const root = pathRoot();
    if (role === "admin") return `${root}administrativo/index.html`;
    if (role === "profesor") return `${root}profesores/index.html`;
    return `${root}estudiantes/index.html`;
  }

  function pathRoot() {
    const path = window.location.pathname.replace(/\\/g, "/");
    return /\/(administrativo|profesores|estudiantes)\//.test(path) ? "../" : "./";
  }

  function hasReservationConflict(nextReservation) {
    const state = loadState();
    return state.reservations.some((reservation) => {
      return (
        reservation.id !== nextReservation.id &&
        reservation.venueId === nextReservation.venueId &&
        reservation.date === nextReservation.date &&
        reservation.startTime === nextReservation.startTime
      );
    });
  }

  function lookup(state) {
    const programs = Object.fromEntries(state.programs.map((item) => [item.id, item]));
    const teachers = Object.fromEntries(state.teachers.map((item) => [item.id, item]));
    const venues = Object.fromEntries(state.venues.map((item) => [item.id, item]));
    const classes = Object.fromEntries(state.classes.map((item) => [item.id, item]));
    const users = Object.fromEntries(state.users.map((item) => [item.id, item]));
    return { programs, teachers, venues, classes, users };
  }

  window.LucyApp = {
    STATE_KEY,
    SESSION_KEY,
    clone,
    uid,
    defaultState,
    loadState,
    saveState,
    resetState,
    updateState,
    getSession,
    setSession,
    clearSession,
    currentUser,
    findUserByEmail,
    login,
    registerStudent,
    roleHome,
    pathRoot,
    hasReservationConflict,
    lookup,
  };
})();
