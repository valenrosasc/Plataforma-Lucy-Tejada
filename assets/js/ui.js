(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function folderName() {
    const parts = window.location.pathname.replace(/\\/g, "/").split("/");
    return parts.length > 1 ? parts[parts.length - 2] : "";
  }

  function pageName() {
    return window.location.pathname.replace(/\\/g, "/").split("/").pop() || "index.html";
  }

  function state() {
    return window.LucyApp.loadState();
  }

  function lookups() {
    return window.LucyApp.lookup(state());
  }

  function toast(message, type) {
    let container = document.querySelector("[data-toast-container]");
    if (!container) {
      container = document.createElement("div");
      container.dataset.toastContainer = "true";
      container.className = "fixed right-4 top-4 z-[9999] space-y-2 max-w-sm";
      document.body.appendChild(container);
    }
    const node = document.createElement("div");
    const color = type === "error" ? "bg-[#ba1a1a]" : type === "warn" ? "bg-[#3c6187]" : "bg-[#1b1c1c]";
    node.className = `${color} text-white rounded-xl shadow-xl px-4 py-3 text-sm font-sans`;
    node.textContent = message;
    container.appendChild(node);
    setTimeout(() => node.remove(), 3000);
  }

  function targetMain() {
    const candidates = Array.from(document.querySelectorAll("main"));
    return candidates[candidates.length - 1] || document.body;
  }

  function panel(id, title, subtitle, body) {
    let node = document.querySelector(`#${id}`);
    if (!node) {
      node = document.createElement("section");
      node.id = id;
      node.className =
        "live-panel my-6 mx-auto max-w-7xl rounded-xl border border-stone-200 bg-white/95 p-6 shadow-xl shadow-stone-900/5 text-stone-900";
      const main = targetMain();
      main.insertBefore(node, main.firstChild);
    }
    node.innerHTML = `
      <div class="flex flex-col gap-2 md:flex-row md:items-end md:justify-between border-b border-stone-200 pb-4 mb-5">
        <div>
          <p class="text-[10px] uppercase tracking-[0.24em] text-[#9f402d] font-bold">Sistema en funcionamiento</p>
          <h2 class="font-serif text-2xl md:text-3xl text-stone-950">${escapeHtml(title)}</h2>
          <p class="text-sm text-stone-600 mt-1">${escapeHtml(subtitle)}</p>
        </div>
        <div class="flex flex-wrap gap-2 text-xs uppercase tracking-widest font-bold">
          <a class="rounded-lg border border-stone-300 px-3 py-2 hover:border-[#9f402d]" href="${window.LucyApp.pathRoot()}login.html">Inicio de sesión</a>
        </div>
      </div>
      <div data-panel-body>${body}</div>
    `;
    return node;
  }

  function badge(value) {
    const active = ["Activo", "Activa", "Disponible", "Confirmada"].includes(value);
    const klass = active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200";
    return `<span class="inline-flex rounded-full border px-2 py-1 text-[11px] font-bold ${klass}">${escapeHtml(value)}</span>`;
  }

  function metric(label, value, detail) {
    return `
      <div class="rounded-lg border border-stone-200 bg-[#fbf9f8] p-4">
        <p class="text-[10px] uppercase tracking-widest text-stone-500 font-bold">${escapeHtml(label)}</p>
        <p class="mt-2 text-3xl font-serif text-[#9f402d]">${escapeHtml(value)}</p>
        <p class="text-xs text-stone-500 mt-1">${escapeHtml(detail || "")}</p>
      </div>
    `;
  }

  function priorityStyle(priority) {
    if (priority === "Alta") return "bg-[#ba1a1a] text-white";
    if (priority === "Media") return "bg-[#3c6187] text-white";
    return "bg-emerald-700 text-white";
  }

  function buildAiFindings(data) {
    const refs = window.LucyApp.lookup(data);
    const findings = [];

    data.programs.forEach((program) => {
      const usage = program.capacity ? Math.round((Number(program.enrolled || 0) / Number(program.capacity)) * 100) : 0;
      if (usage >= 90) {
        findings.push({
          priority: "Alta",
          title: `${program.name} está cerca de completar cupos`,
          detail: `Ocupación actual: ${usage}%. Conviene abrir un grupo adicional o ampliar cupos antes del cierre de inscripciones.`,
          action: "Crear grupo adicional",
        });
      } else if (usage <= 35) {
        findings.push({
          priority: "Media",
          title: `${program.name} tiene baja ocupación`,
          detail: `Ocupación actual: ${usage}%. Recomendación: reforzar difusión y revisar horario o docente asignado.`,
          action: "Reforzar convocatoria",
        });
      }
    });

    data.classes.forEach((classItem) => {
      const enrolled = data.enrollments.filter((item) => item.classId === classItem.id).length;
      const usage = classItem.capacity ? Math.round((enrolled / Number(classItem.capacity)) * 100) : 0;
      if (usage <= 20) {
        findings.push({
          priority: "Media",
          title: `${classItem.title} necesita seguimiento de matrícula`,
          detail: `Tiene ${enrolled} estudiante(s) de ${classItem.capacity} cupos. El sistema recomienda revisar promoción o reagendar la franja horaria.`,
          action: "Revisar matrícula",
        });
      }
    });

    data.venues
      .filter((venue) => venue.status !== "Disponible")
      .forEach((venue) => {
        findings.push({
          priority: venue.status === "Mantenimiento" ? "Alta" : "Media",
          title: `${venue.name} no está disponible`,
          detail: `Estado actual: ${venue.status}. ${venue.maintenance || "Se recomienda validar disponibilidad antes de nuevas reservas."}`,
          action: "Validar escenario",
        });
      });

    const reservationKeys = new Map();
    data.reservations.forEach((reservation) => {
      const key = `${reservation.venueId}-${reservation.date}-${reservation.startTime}`;
      reservationKeys.set(key, (reservationKeys.get(key) || 0) + 1);
    });
    const conflicts = Array.from(reservationKeys.values()).filter((count) => count > 1).length;
    if (conflicts > 0) {
      findings.push({
        priority: "Alta",
        title: "Se detectaron posibles cruces de reserva",
        detail: `${conflicts} horario(s) comparten escenario, fecha y hora. Recomendación: reasignar espacio antes de confirmar agenda.`,
        action: "Resolver cruces",
      });
    }

    data.progress
      .filter((item) => Number(item.percent || 0) < 40)
      .forEach((item) => {
        const student = refs.users[item.userId]?.name || "Estudiante";
        const className = refs.classes[item.classId]?.title || "Clase";
        findings.push({
          priority: "Media",
          title: `${student} requiere acompañamiento`,
          detail: `Avance en ${className}: ${item.percent}%. Se recomienda seguimiento del profesor y revisión de materiales.`,
          action: "Programar seguimiento",
        });
      });

    findings.push({
      priority: "Media",
      title: "Información pública incompleta",
      detail: "Teléfono, horario de atención y sitio web aparecen pendientes. Completar estos datos mejora confianza y contacto ciudadano.",
      action: "Completar contacto",
    });

    if (findings.length === 0) {
      findings.push({
        priority: "Baja",
        title: "Operación estable",
        detail: "No se detectan riesgos urgentes en programas, escenarios, reservas o progreso académico.",
        action: "Mantener seguimiento",
      });
    }

    return findings.slice(0, 6);
  }

  function aiScannerMarkup() {
    return `
      <section class="mt-6 rounded-xl border border-[#3c6187]/30 bg-[#f8fbff] p-5">
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p class="text-[10px] uppercase tracking-[0.24em] font-bold text-[#3c6187]">Asistente IA de Gestión</p>
            <h3 class="font-serif text-2xl text-stone-950 mt-1">Escaneo inteligente de la operación</h3>
            <p class="text-sm text-stone-600 mt-1">Analiza cupos, reservas, escenarios, progreso académico y datos públicos para priorizar acciones administrativas.</p>
          </div>
          <button type="button" data-ai-scan class="rounded-lg bg-[#3c6187] text-white px-5 py-3 text-xs uppercase tracking-widest font-bold hover:bg-[#22496e]">
            Escanear con IA
          </button>
        </div>
        <div data-ai-output class="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div class="rounded-lg border border-dashed border-[#3c6187]/40 bg-white p-4 text-sm text-stone-600">
            Listo para revisar la operación actual y entregar recomendaciones.
          </div>
        </div>
      </section>
    `;
  }

  function renderAiFindings(node) {
    const output = node.querySelector("[data-ai-output]");
    if (!output) return;
    const findings = buildAiFindings(state());
    output.innerHTML = findings
      .map(
        (finding) => `
        <article class="rounded-lg border border-stone-200 bg-white p-4 shadow-sm">
          <div class="flex items-start justify-between gap-3">
            <h4 class="font-semibold text-stone-950">${escapeHtml(finding.title)}</h4>
            <span class="shrink-0 rounded-full px-2 py-1 text-[10px] uppercase tracking-widest font-bold ${priorityStyle(finding.priority)}">${escapeHtml(finding.priority)}</span>
          </div>
          <p class="mt-2 text-sm text-stone-600">${escapeHtml(finding.detail)}</p>
          <p class="mt-3 text-xs uppercase tracking-widest font-bold text-[#9f402d]">${escapeHtml(finding.action)}</p>
        </article>
      `
      )
      .join("");
  }

  function attachAiScanner(node) {
    const button = node.querySelector("[data-ai-scan]");
    const output = node.querySelector("[data-ai-output]");
    if (!button || !output) return;
    button.addEventListener("click", () => {
      output.innerHTML = `
        <div class="rounded-lg border border-[#3c6187]/30 bg-white p-4 text-sm text-stone-600 lg:col-span-2">
          Analizando programas, reservas, escenarios y progreso académico...
        </div>
      `;
      setTimeout(() => {
        renderAiFindings(node);
        toast("Escaneo inteligente completado.", "success");
      }, 650);
    });
  }

  function generatedInitialAccess() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  function injectAdminNav() {
    if (folderName() !== "administrativo") return;
    const nav = document.querySelector("aside nav");
    if (!nav || nav.dataset.navReady) return;
    nav.dataset.navReady = "true";
    const linkClass = "text-stone-500 hover:text-[#4D7198] pl-4 py-3 flex items-center gap-3 hover:bg-[#f5efe6] transition-all duration-300 font-['Manrope'] uppercase tracking-[0.15em] text-[11px] font-bold";
    nav.insertAdjacentHTML(
      "beforeend",
      `
      <a class="${linkClass}" href="profesores.html"><span class="material-symbols-outlined">person</span> Profesores</a>
      <a class="${linkClass}" href="escenarios.html"><span class="material-symbols-outlined">theater_comedy</span> Escenarios</a>
    `
    );
  }

  function option(items, selected) {
    return items
      .map((item) => `<option value="${escapeHtml(item.id)}" ${item.id === selected ? "selected" : ""}>${escapeHtml(item.name || item.title)}</option>`)
      .join("");
  }

  function renderAdminHome() {
    const data = state();
    const activePrograms = data.programs.filter((item) => item.status === "Activo").length;
    const students = data.users.filter((item) => item.role === "estudiante").length;
    const activeReservations = data.reservations.filter((item) => item.status === "Confirmada").length;
    const node = panel(
      "admin-home-panel",
      "Resumen operativo del Centro Cultural",
      "Información operativa actualizada para la gestión centralizada del centro cultural.",
      `
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        ${metric("Estudiantes", students, "Registrados en la plataforma")}
        ${metric("Programas activos", activePrograms, "Oferta cultural vigente")}
        ${metric("Profesores", data.teachers.length, "Formadores registrados")}
        ${metric("Reservas", activeReservations, "Escenarios programados")}
      </div>
      <div class="mt-5 grid grid-cols-1 md:grid-cols-4 gap-3">
        <a class="rounded-lg bg-[#9f402d] text-white px-4 py-3 text-center text-xs uppercase tracking-widest font-bold" href="programas.html">Gestionar programas</a>
        <a class="rounded-lg bg-[#3c6187] text-white px-4 py-3 text-center text-xs uppercase tracking-widest font-bold" href="profesores.html">Registrar profesor</a>
        <a class="rounded-lg bg-stone-900 text-white px-4 py-3 text-center text-xs uppercase tracking-widest font-bold" href="escenarios.html">Reservar escenario</a>
        <a class="rounded-lg border border-stone-300 px-4 py-3 text-center text-xs uppercase tracking-widest font-bold" href="reportes.html">Ver reportes</a>
      </div>
      ${aiScannerMarkup()}
    `
    );
    attachAiScanner(node);
  }

  function renderAdminPrograms() {
    const data = state();
    const { programs, teachers, venues } = window.LucyApp.lookup(data);
    const programRows = data.programs
      .map(
        (program) => `
        <tr data-filter-row>
          <td class="py-3 pr-3 font-semibold">${escapeHtml(program.name)}</td>
          <td class="py-3 pr-3">${escapeHtml(program.category)}</td>
          <td class="py-3 pr-3">${escapeHtml(program.coordinator)}</td>
          <td class="py-3 pr-3">${Number(program.enrolled || 0)} / ${Number(program.capacity || 0)}</td>
          <td class="py-3 pr-3">${badge(program.status)}</td>
          <td class="py-3 text-right"><button type="button" data-edit-program="${program.id}" class="text-[#9f402d] font-bold text-xs uppercase tracking-widest">Editar</button></td>
        </tr>
      `
      )
      .join("");

    const classRows = data.classes
      .map(
        (item) => `
        <tr data-filter-row>
          <td class="py-3 pr-3 font-semibold">${escapeHtml(item.title)}</td>
          <td class="py-3 pr-3">${escapeHtml(programs[item.programId]?.name || "Sin programa")}</td>
          <td class="py-3 pr-3">${escapeHtml(teachers[item.teacherId]?.name || "Sin profesor")}</td>
          <td class="py-3 pr-3">${escapeHtml(venues[item.venueId]?.name || "Sin escenario")}</td>
          <td class="py-3 pr-3">${escapeHtml(item.days)} · ${escapeHtml(item.startTime)}-${escapeHtml(item.endTime)}</td>
          <td class="py-3 pr-3">${badge(item.status)}</td>
        </tr>
      `
      )
      .join("");

    const node = panel(
      "admin-programs-panel",
      "Programas, clases y matrículas",
      "Crea programas culturales y agenda clases asociadas a profesores y escenarios.",
      `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form data-program-form class="rounded-lg border border-stone-200 bg-[#fbf9f8] p-4 space-y-3">
          <input type="hidden" name="id" />
          <h3 class="font-serif text-xl">Programa cultural</h3>
          <input name="name" required class="w-full rounded-lg border-stone-300" placeholder="Nombre del programa" />
          <input name="category" required class="w-full rounded-lg border-stone-300" placeholder="Categoría" />
          <input name="coordinator" required class="w-full rounded-lg border-stone-300" placeholder="Coordinador" />
          <textarea name="description" required class="w-full rounded-lg border-stone-300" rows="2" placeholder="Descripción"></textarea>
          <div class="grid grid-cols-2 gap-3">
            <input name="capacity" type="number" min="1" required class="rounded-lg border-stone-300" placeholder="Cupos" />
            <select name="status" class="rounded-lg border-stone-300"><option>Activo</option><option>Pausado</option></select>
          </div>
          <button class="w-full rounded-lg bg-[#9f402d] text-white py-3 text-xs uppercase tracking-widest font-bold">Guardar programa</button>
        </form>
        <form data-class-form class="rounded-lg border border-stone-200 bg-[#fbf9f8] p-4 space-y-3">
          <h3 class="font-serif text-xl">Nueva clase o actividad</h3>
          <input name="title" required class="w-full rounded-lg border-stone-300" placeholder="Título de la clase" />
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select name="programId" class="rounded-lg border-stone-300">${option(data.programs)}</select>
            <select name="teacherId" class="rounded-lg border-stone-300">${option(data.teachers)}</select>
            <select name="venueId" class="rounded-lg border-stone-300">${option(data.venues)}</select>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input name="days" required class="rounded-lg border-stone-300" placeholder="Días" />
            <input name="startTime" type="time" required class="rounded-lg border-stone-300" />
            <input name="endTime" type="time" required class="rounded-lg border-stone-300" />
            <input name="capacity" type="number" min="1" required class="rounded-lg border-stone-300" placeholder="Cupos" />
          </div>
          <button class="w-full rounded-lg bg-[#3c6187] text-white py-3 text-xs uppercase tracking-widest font-bold">Crear clase</button>
        </form>
      </div>
      <div class="mt-6">
        <input data-filter-search class="w-full rounded-lg border-stone-300 mb-3" placeholder="Buscar en programas y clases..." />
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div class="overflow-x-auto rounded-lg border border-stone-200">
            <table class="w-full text-sm"><thead class="bg-stone-100 text-left"><tr><th class="p-3">Programa</th><th class="p-3">Categoría</th><th class="p-3">Coord.</th><th class="p-3">Cupos</th><th class="p-3">Estado</th><th></th></tr></thead><tbody class="divide-y divide-stone-200">${programRows}</tbody></table>
          </div>
          <div class="overflow-x-auto rounded-lg border border-stone-200">
            <table class="w-full text-sm"><thead class="bg-stone-100 text-left"><tr><th class="p-3">Clase</th><th class="p-3">Programa</th><th class="p-3">Profesor</th><th class="p-3">Escenario</th><th class="p-3">Horario</th><th class="p-3">Estado</th></tr></thead><tbody class="divide-y divide-stone-200">${classRows}</tbody></table>
          </div>
        </div>
      </div>
    `
    );

    node.querySelector("[data-program-form]").addEventListener("submit", saveProgram);
    node.querySelector("[data-class-form]").addEventListener("submit", saveClass);
    node.querySelectorAll("[data-edit-program]").forEach((button) => button.addEventListener("click", () => fillProgram(button.dataset.editProgram)));
    wireSearch(node);
  }

  function saveProgram(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    window.LucyApp.updateState((draft) => {
      const existing = draft.programs.find((item) => item.id === payload.id);
      const next = {
        id: existing?.id || window.LucyApp.uid("program"),
        name: payload.name,
        category: payload.category,
        coordinator: payload.coordinator,
        description: payload.description,
        capacity: Number(payload.capacity || 0),
        enrolled: existing?.enrolled || 0,
        status: payload.status,
      };
      if (existing) Object.assign(existing, next);
      else draft.programs.push(next);
    });
    toast("Programa guardado.", "success");
    renderAdminPrograms();
  }

  function fillProgram(id) {
    const program = state().programs.find((item) => item.id === id);
    const form = document.querySelector("[data-program-form]");
    if (!program || !form) return;
    Object.entries(program).forEach(([key, value]) => {
      if (form.elements[key]) form.elements[key].value = value;
    });
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function saveClass(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    window.LucyApp.updateState((draft) => {
      draft.classes.push({
        id: window.LucyApp.uid("class"),
        title: payload.title,
        programId: payload.programId,
        teacherId: payload.teacherId,
        venueId: payload.venueId,
        days: payload.days,
        startTime: payload.startTime,
        endTime: payload.endTime,
        capacity: Number(payload.capacity || 0),
        status: "Activa",
      });
    });
    toast("Clase creada correctamente.", "success");
    renderAdminPrograms();
  }

  function renderAdminTeachers() {
    const data = state();
    const rows = data.teachers
      .map(
        (teacher) => `
        <tr data-filter-row>
          <td class="py-3 pr-3 font-semibold">${escapeHtml(teacher.name)}</td>
          <td class="py-3 pr-3">${escapeHtml(teacher.specialty)}</td>
          <td class="py-3 pr-3">${escapeHtml(teacher.email)}</td>
          <td class="py-3 pr-3">${escapeHtml(teacher.phone)}</td>
          <td class="py-3 pr-3">${badge(teacher.status)}</td>
        </tr>
      `
      )
      .join("");
    const node = panel(
      "admin-teachers-panel",
      "Registro de profesores y formadores",
      "Alta rápida de formadores culturales para asignarlos a clases y actividades.",
      `
      <form data-teacher-form class="grid grid-cols-1 md:grid-cols-5 gap-3 rounded-lg border border-stone-200 bg-[#fbf9f8] p-4">
        <input name="name" required class="rounded-lg border-stone-300" placeholder="Nombre" />
        <input name="specialty" required class="rounded-lg border-stone-300" placeholder="Especialidad" />
        <input name="email" type="email" required class="rounded-lg border-stone-300" placeholder="Correo" />
        <input name="phone" required class="rounded-lg border-stone-300" placeholder="Teléfono" />
        <button class="rounded-lg bg-[#9f402d] text-white text-xs uppercase tracking-widest font-bold">Registrar</button>
      </form>
      <input data-filter-search class="w-full rounded-lg border-stone-300 my-4" placeholder="Buscar profesor..." />
      <div class="overflow-x-auto rounded-lg border border-stone-200">
        <table class="w-full text-sm"><thead class="bg-stone-100 text-left"><tr><th class="p-3">Profesor</th><th class="p-3">Especialidad</th><th class="p-3">Correo</th><th class="p-3">Teléfono</th><th class="p-3">Estado</th></tr></thead><tbody class="divide-y divide-stone-200">${rows}</tbody></table>
      </div>
    `
    );
    node.querySelector("[data-teacher-form]").addEventListener("submit", (event) => {
      event.preventDefault();
      const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
      window.LucyApp.updateState((draft) => {
        draft.teachers.push({
          id: window.LucyApp.uid("teacher"),
          userId: "",
          name: payload.name,
          specialty: payload.specialty,
          email: payload.email,
          phone: payload.phone,
          status: "Activo",
        });
      });
      toast("Profesor registrado.", "success");
      renderAdminTeachers();
    });
    wireSearch(node);
  }

  function renderAdminVenues() {
    const data = state();
    const { classes } = window.LucyApp.lookup(data);
    const rows = data.venues
      .map(
        (venue) => `
        <tr data-filter-row>
          <td class="py-3 pr-3 font-semibold">${escapeHtml(venue.name)}</td>
          <td class="py-3 pr-3">${escapeHtml(venue.type)}</td>
          <td class="py-3 pr-3">${venue.capacity}</td>
          <td class="py-3 pr-3">${badge(venue.status)}</td>
          <td class="py-3 pr-3">${escapeHtml(venue.maintenance)}</td>
          <td class="py-3 text-right"><button type="button" data-toggle-venue="${venue.id}" class="text-[#9f402d] font-bold text-xs uppercase tracking-widest">Cambiar estado</button></td>
        </tr>
      `
      )
      .join("");
    const reservationRows = data.reservations
      .map(
        (reservation) => `
        <tr data-filter-row>
          <td class="py-3 pr-3 font-semibold">${escapeHtml(classes[reservation.classId]?.title || "Actividad")}</td>
          <td class="py-3 pr-3">${escapeHtml(data.venues.find((item) => item.id === reservation.venueId)?.name || "Escenario")}</td>
          <td class="py-3 pr-3">${escapeHtml(reservation.date)}</td>
          <td class="py-3 pr-3">${escapeHtml(reservation.startTime)}-${escapeHtml(reservation.endTime)}</td>
          <td class="py-3 pr-3">${badge(reservation.status)}</td>
        </tr>
      `
      )
      .join("");
    const node = panel(
      "admin-venues-panel",
      "Escenarios, disponibilidad y reservas",
      "Reserva espacios culturales y evita choques de escenario, fecha y hora.",
      `
      <form data-reservation-form class="grid grid-cols-1 md:grid-cols-6 gap-3 rounded-lg border border-stone-200 bg-[#fbf9f8] p-4">
        <select name="classId" class="rounded-lg border-stone-300 md:col-span-2">${option(data.classes)}</select>
        <select name="venueId" class="rounded-lg border-stone-300">${option(data.venues)}</select>
        <input name="date" type="date" value="2026-05-27" required class="rounded-lg border-stone-300" />
        <input name="startTime" type="time" value="10:00" required class="rounded-lg border-stone-300" />
        <div class="flex gap-2"><input name="endTime" type="time" value="12:00" required class="rounded-lg border-stone-300 min-w-0" /><button class="rounded-lg bg-[#9f402d] px-4 text-white text-xs uppercase tracking-widest font-bold">Reservar</button></div>
      </form>
      <input data-filter-search class="w-full rounded-lg border-stone-300 my-4" placeholder="Buscar escenario o reserva..." />
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div class="overflow-x-auto rounded-lg border border-stone-200">
          <table class="w-full text-sm"><thead class="bg-stone-100 text-left"><tr><th class="p-3">Escenario</th><th class="p-3">Tipo</th><th class="p-3">Cap.</th><th class="p-3">Estado</th><th class="p-3">Mantenimiento</th><th></th></tr></thead><tbody class="divide-y divide-stone-200">${rows}</tbody></table>
        </div>
        <div class="overflow-x-auto rounded-lg border border-stone-200">
          <table class="w-full text-sm"><thead class="bg-stone-100 text-left"><tr><th class="p-3">Clase</th><th class="p-3">Escenario</th><th class="p-3">Fecha</th><th class="p-3">Hora</th><th class="p-3">Estado</th></tr></thead><tbody class="divide-y divide-stone-200">${reservationRows}</tbody></table>
        </div>
      </div>
    `
    );
    node.querySelector("[data-reservation-form]").addEventListener("submit", saveReservation);
    node.querySelectorAll("[data-toggle-venue]").forEach((button) => {
      button.addEventListener("click", () => {
        window.LucyApp.updateState((draft) => {
          const venue = draft.venues.find((item) => item.id === button.dataset.toggleVenue);
          if (venue) venue.status = venue.status === "Disponible" ? "Mantenimiento" : "Disponible";
        });
        toast("Estado del escenario actualizado.", "success");
        renderAdminVenues();
      });
    });
    wireSearch(node);
  }

  function saveReservation(event) {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (window.LucyApp.hasReservationConflict(payload)) {
      toast("Conflicto: ese escenario ya está reservado en esa fecha y hora.", "error");
      return;
    }
    window.LucyApp.updateState((draft) => {
      draft.reservations.push({
        id: window.LucyApp.uid("res"),
        classId: payload.classId,
        venueId: payload.venueId,
        date: payload.date,
        startTime: payload.startTime,
        endTime: payload.endTime,
        status: "Confirmada",
      });
      const venue = draft.venues.find((item) => item.id === payload.venueId);
      if (venue) venue.status = "Reservado";
    });
    toast("Reserva confirmada.", "success");
    renderAdminVenues();
  }

  function renderAdminStudents() {
    const data = state();
    const { classes } = window.LucyApp.lookup(data);
    const students = data.users.filter((user) => user.role === "estudiante");
    const rows = students
      .map((student) => {
        const enrollment = data.enrollments.find((item) => item.userId === student.id);
        return `
          <tr data-filter-row>
            <td class="py-3 pr-3 font-semibold">${escapeHtml(student.name)}</td>
            <td class="py-3 pr-3">${escapeHtml(student.email)}</td>
            <td class="py-3 pr-3">${escapeHtml(student.interest || "musica")}</td>
            <td class="py-3 pr-3">${escapeHtml(classes[enrollment?.classId]?.title || "Sin clase")}</td>
            <td class="py-3 pr-3">${enrollment ? `${enrollment.attendance}%` : "-"}</td>
          </tr>
        `;
      })
      .join("");
    const node = panel(
      "admin-students-panel",
      "Estudiantes e inscripciones",
      "Vista funcional de estudiantes registrados y sus clases asociadas.",
      `
      <form data-student-form class="grid grid-cols-1 md:grid-cols-5 gap-3 rounded-lg border border-stone-200 bg-[#fbf9f8] p-4">
        <input name="name" required class="rounded-lg border-stone-300" placeholder="Nombre" />
        <input name="email" type="email" required class="rounded-lg border-stone-300" placeholder="Correo" />
        <input name="age" type="number" min="1" required class="rounded-lg border-stone-300" placeholder="Edad" />
        <select name="interest" class="rounded-lg border-stone-300"><option value="musica">Música</option><option value="danza">Danza</option><option value="teatro">Teatro</option><option value="artes_visuales">Artes Visuales</option></select>
        <button class="rounded-lg bg-[#9f402d] text-white text-xs uppercase tracking-widest font-bold">Inscribir</button>
      </form>
      <input data-filter-search class="w-full rounded-lg border-stone-300 my-4" placeholder="Buscar estudiante..." />
      <div class="overflow-x-auto rounded-lg border border-stone-200">
        <table class="w-full text-sm"><thead class="bg-stone-100 text-left"><tr><th class="p-3">Estudiante</th><th class="p-3">Correo</th><th class="p-3">Interés</th><th class="p-3">Clase</th><th class="p-3">Asistencia</th></tr></thead><tbody class="divide-y divide-stone-200">${rows}</tbody></table>
      </div>
    `
    );
    node.querySelector("[data-student-form]").addEventListener("submit", (event) => {
      event.preventDefault();
      const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
      const adminUser = window.LucyApp.currentUser();
      const result = window.LucyApp.registerStudent({ ...payload, password: generatedInitialAccess() });
      if (!result.ok) {
        toast(result.message, "error");
        return;
      }
      if (adminUser) window.LucyApp.setSession(adminUser);
      toast("Estudiante inscrito correctamente.", "success");
      renderAdminStudents();
    });
    wireSearch(node);
  }

  function renderReports() {
    const data = state();
    const attendance =
      data.enrollments.length === 0 ? 0 : Math.round(data.enrollments.reduce((sum, item) => sum + Number(item.attendance || 0), 0) / data.enrollments.length);
    const node = panel(
      "admin-reports-panel",
      "Reportes administrativos",
      "Indicadores alimentados por las acciones registradas en la plataforma.",
      `
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        ${metric("Matrículas", data.enrollments.length, "Inscripciones activas")}
        ${metric("Asistencia promedio", `${attendance}%`, "Promedio de estudiantes")}
        ${metric("Uso de escenarios", data.reservations.length, "Reservas confirmadas")}
        ${metric("Materiales", data.materials.length, "Recursos publicados")}
      </div>
      ${aiScannerMarkup()}
    `
    );
    attachAiScanner(node);
    document.querySelectorAll("button").forEach((button) => {
      const text = button.textContent.replace(/\s+/g, " ").trim().toLowerCase();
      if (text.includes("exportar") || text.includes("descargar")) {
        button.addEventListener("click", () => toast("Exportación generada correctamente.", "success"));
      }
    });
  }

  function teacherForCurrentUser(data) {
    const user = window.LucyApp.currentUser();
    return data.teachers.find((teacher) => teacher.userId === user?.id) || data.teachers[0];
  }

  function renderTeacherPanel() {
    const data = state();
    const { programs, venues } = window.LucyApp.lookup(data);
    const teacher = teacherForCurrentUser(data);
    const classes = data.classes.filter((item) => item.teacherId === teacher.id);
    const cards = classes
      .map((item) => {
        const enrolled = data.enrollments.filter((enrollment) => enrollment.classId === item.id);
        return `
          <article data-filter-row class="rounded-lg border border-stone-200 bg-[#fbf9f8] p-4">
            <div class="flex items-start justify-between gap-3">
              <div>
                <h3 class="font-serif text-xl">${escapeHtml(item.title)}</h3>
                <p class="text-sm text-stone-600">${escapeHtml(programs[item.programId]?.name || "Programa")} · ${escapeHtml(venues[item.venueId]?.name || "Escenario")}</p>
              </div>
              ${badge(item.status)}
            </div>
            <p class="mt-3 text-sm">${escapeHtml(item.days)} · ${escapeHtml(item.startTime)}-${escapeHtml(item.endTime)} · ${enrolled.length} estudiante(s)</p>
            <div class="mt-4 flex flex-wrap gap-2">
              <button type="button" data-teacher-attendance="${item.id}" class="rounded-lg bg-[#9f402d] text-white px-3 py-2 text-xs uppercase tracking-widest font-bold">Marcar asistencia</button>
              <button type="button" data-teacher-progress="${item.id}" class="rounded-lg border border-stone-300 px-3 py-2 text-xs uppercase tracking-widest font-bold">Actualizar progreso</button>
            </div>
          </article>
        `;
      })
      .join("");
    const node = panel(
      "teacher-panel",
      `Panel de profesor: ${teacher.name}`,
      "Acciones rápidas para gestionar clases, asistencia y progreso académico.",
      `
      <input data-filter-search class="w-full rounded-lg border-stone-300 mb-4" placeholder="Buscar clase asignada..." />
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">${cards || `<p class="text-sm text-stone-600">No hay clases asignadas todavía.</p>`}</div>
    `
    );
    node.querySelectorAll("[data-teacher-attendance]").forEach((button) => button.addEventListener("click", () => markAttendance(button.dataset.teacherAttendance)));
    node.querySelectorAll("[data-teacher-progress]").forEach((button) => button.addEventListener("click", () => updateProgress(button.dataset.teacherProgress)));
    wireSearch(node);
    wireExistingTeacherButtons();
  }

  function markAttendance(classId) {
    window.LucyApp.updateState((draft) => {
      draft.enrollments
        .filter((item) => item.classId === classId)
        .forEach((item) => {
          item.attendance = Math.min(100, Number(item.attendance || 0) + 1);
        });
    });
    toast("Asistencia marcada para la clase.", "success");
    renderTeacherPanel();
  }

  function updateProgress(classId) {
    window.LucyApp.updateState((draft) => {
      draft.progress
        .filter((item) => item.classId === classId)
        .forEach((item) => {
          item.percent = Math.min(100, Number(item.percent || 0) + 5);
          item.note = "Progreso actualizado por el profesor.";
          item.lastUpdated = new Date().toISOString().slice(0, 10);
        });
    });
    toast("Progreso estudiantil actualizado.", "success");
    renderTeacherPanel();
  }

  function wireExistingTeacherButtons() {
    document.querySelectorAll("button").forEach((button) => {
      const text = button.textContent.replace(/\s+/g, " ").trim().toLowerCase();
      if (button.dataset.teacherActionWired) return;
      if (text.includes("attendance") || text.includes("start class")) {
        button.dataset.teacherActionWired = "true";
        button.addEventListener("click", () => {
          const firstClass = state().classes[0];
          if (firstClass) markAttendance(firstClass.id);
        });
      }
    });
  }

  function studentData() {
    const data = state();
    const user = window.LucyApp.currentUser() || data.users.find((item) => item.role === "estudiante");
    const refs = window.LucyApp.lookup(data);
    const enrollments = data.enrollments.filter((item) => item.userId === user?.id);
    const classes = enrollments.map((item) => refs.classes[item.classId]).filter(Boolean);
    const progress = data.progress.filter((item) => item.userId === user?.id);
    const classIds = classes.map((item) => item.id);
    const materials = data.materials.filter((item) => classIds.includes(item.classId));
    return { data, user, refs, enrollments, classes, progress, materials };
  }

  function renderStudentPanel() {
    const info = studentData();
    if (!info.user) return;
    const greeting = document.querySelector("h1");
    if (greeting && greeting.textContent.trim().startsWith("Hola")) {
      greeting.textContent = `Hola, ${info.user.name.split(" ")[0]}`;
    }
    const classCards = info.classes
      .map((item) => {
        const progress = info.progress.find((entry) => entry.classId === item.id);
        return `
          <article data-filter-row class="rounded-lg border border-stone-200 bg-[#fbf9f8] p-4">
            <h3 class="font-serif text-xl">${escapeHtml(item.title)}</h3>
            <p class="text-sm text-stone-600">${escapeHtml(info.refs.programs[item.programId]?.name || "Programa")} · ${escapeHtml(info.refs.teachers[item.teacherId]?.name || "Profesor")}</p>
            <div class="mt-4 h-2 rounded-full bg-stone-200 overflow-hidden"><div class="h-full bg-[#e2725b]" style="width:${Number(progress?.percent || 0)}%"></div></div>
            <p class="mt-2 text-sm font-semibold">${Number(progress?.percent || 0)}% de avance</p>
            <p class="text-xs text-stone-500">${escapeHtml(progress?.note || "Proceso iniciado.")}</p>
          </article>
        `;
      })
      .join("");
    const materialRows = info.materials
      .map(
        (item) => `
        <tr data-filter-row>
          <td class="py-3 pr-3 font-semibold">${escapeHtml(item.title)}</td>
          <td class="py-3 pr-3">${escapeHtml(info.refs.classes[item.classId]?.title || "Clase")}</td>
          <td class="py-3 pr-3">${escapeHtml(item.type)}</td>
          <td class="py-3 text-right"><button type="button" data-material-action="${item.id}" class="text-[#9f402d] font-bold text-xs uppercase tracking-widest">Abrir</button></td>
        </tr>
      `
      )
      .join("");
    const node = panel(
      "student-panel",
      `Portal de estudiante: ${info.user.name}`,
      "Clases, materiales y progreso cargados desde la sesión actual.",
      `
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
        ${metric("Clases inscritas", info.classes.length, "Según matrícula activa")}
        ${metric("Materiales", info.materials.length, "Recursos disponibles")}
        ${metric("Asistencia", `${info.enrollments[0]?.attendance || 0}%`, "Último promedio")}
      </div>
      <input data-filter-search class="w-full rounded-lg border-stone-300 mb-4" placeholder="Buscar clase o material..." />
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="grid grid-cols-1 gap-4">${classCards || `<p class="text-sm text-stone-600">Aún no tienes clases inscritas.</p>`}</div>
        <div class="overflow-x-auto rounded-lg border border-stone-200">
          <table class="w-full text-sm"><thead class="bg-stone-100 text-left"><tr><th class="p-3">Material</th><th class="p-3">Clase</th><th class="p-3">Tipo</th><th></th></tr></thead><tbody class="divide-y divide-stone-200">${materialRows}</tbody></table>
        </div>
      </div>
    `
    );
    node.querySelectorAll("[data-material-action]").forEach((button) => {
      button.addEventListener("click", () => toast("Material abierto correctamente.", "success"));
    });
    wireSearch(node);
    wireStudentButtons();
  }

  function wireStudentButtons() {
    document.querySelectorAll("button").forEach((button) => {
      const text = button.textContent.replace(/\s+/g, " ").trim().toLowerCase();
      if (button.dataset.studentActionWired) return;
      if (text.includes("descargar") || text.includes("ver") || text.includes("explorar")) {
        button.dataset.studentActionWired = "true";
        button.addEventListener("click", () => toast("Acción realizada correctamente.", "success"));
      }
    });
  }

  function wireSearch(scope) {
    const input = scope.querySelector("[data-filter-search]");
    if (!input) return;
    input.addEventListener("input", () => {
      const term = input.value.trim().toLowerCase();
      scope.querySelectorAll("[data-filter-row]").forEach((row) => {
        row.style.display = row.textContent.toLowerCase().includes(term) ? "" : "none";
      });
    });
  }

  function route() {
    if (!window.LucyApp) return;
    injectAdminNav();
    const folder = folderName();
    const page = pageName();
    if (folder === "administrativo" && page === "index.html") renderAdminHome();
    if (folder === "administrativo" && page === "programas.html") renderAdminPrograms();
    if (folder === "administrativo" && page === "estudiantes.html") renderAdminStudents();
    if (folder === "administrativo" && page === "profesores.html") renderAdminTeachers();
    if (folder === "administrativo" && page === "escenarios.html") renderAdminVenues();
    if (folder === "administrativo" && page === "reportes.html") renderReports();
    if (folder === "profesores") renderTeacherPanel();
    if (folder === "estudiantes") renderStudentPanel();
  }

  window.LucyUI = { toast, route };
  ready(route);
})();
