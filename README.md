# Centro Cultural Lucy Tejada

Este repositorio contiene la **base del frontend** (HTML + Tailwind vía CDN) para una plataforma del *Centro Cultural Lucy Tejada*.

## Estado actual

- Frontend estático (sin backend, sin base de datos).
- Las pantallas están maquetadas por rol: **administrativo**, **estudiantes**, **profesores**.
- Aún no hay autenticación real ni persistencia (el objetivo es llevarlo a una plataforma funcional).

## Estructura del proyecto

- `index.html`: landing / home
- `login.html`: inicio de sesión (UI)
- `register.html`: registro (UI)
- `administrativo/`: vistas de administración
- `estudiantes/`: vistas de estudiantes
- `profesores/`: vistas de profesores

## Ejecutar en local

Opción A (rápido):
- Abrir los HTML directamente en el navegador.

Opción B (recomendado, evita problemas de rutas/CORS):

### Con Python

En la carpeta raíz del proyecto:

```bash
python -m http.server 5173
```

Luego abrir:

```text
http://localhost:5173/
```

### Con VS Code

Si usas la extensión **Live Server**, clic derecho a `index.html` → **Open with Live Server**.

## Subir a GitHub (push)

Este proyecto ya quedó con `git init` y un commit inicial local.

1) Crea un repositorio vacío en GitHub (sin README/LICENCIA para evitar conflictos).

2) Agrega el remoto (reemplaza la URL):

```bash
git remote add origin https://github.com/USUARIO/NOMBRE_REPO.git
```

3) Sube la rama principal:

```bash
git branch -M main
git push -u origin main
```

Si GitHub te pide autenticación, usa un **Personal Access Token** (PAT) o inicia sesión vía Git Credential Manager.

## Proceso propuesto para volverlo una plataforma funcional (no solo frontend)

La meta es que el sistema funcione de punta a punta: **usuarios reales**, **roles**, **datos persistentes**, y flujos como inscripciones, clases, materiales, progreso y reportes.

### Resultado esperado (MVP funcional)

- Autenticación real (login/registro) con sesiones o JWT.
- Roles y permisos: `ADMIN` / `PROFESOR` / `ESTUDIANTE`.
- CRUD de programas y clases.
- Inscripción de estudiantes a clases.
- Materiales por clase (al menos enlaces; archivos como fase siguiente).
- Progreso básico del estudiante por clase.
- Reportes básicos para administrativo.

### Backend + BD (sugerencia de stack)

Puedes implementarlo con distintos stacks. Dos opciones típicas:

- **Node.js + Express + Prisma + PostgreSQL** (o SQLite para local)
- **Python + Django + PostgreSQL**

La elección depende de tu equipo/curso. El punto clave es: API + base de datos + control de acceso.

### API (ejemplo de endpoints para el MVP)

- `POST /auth/register` (crear usuario)
- `POST /auth/login` (iniciar sesión)
- `GET /me` (perfil actual)
- `GET /programas`, `POST /programas`, `PUT /programas/:id`, `DELETE /programas/:id`
- `GET /clases`, `POST /clases`, `PUT /clases/:id`, `DELETE /clases/:id`
- `POST /clases/:id/inscripciones` (inscribir estudiante)
- `GET /clases/:id/materiales`, `POST /clases/:id/materiales`
- `GET /clases/:id/progreso`, `PUT /clases/:id/progreso`

### Modelo de datos mínimo (conceptual)

- `User(id, nombre, email, passwordHash, rol)`
- `Programa(id, nombre, descripcion, activo)`
- `Clase(id, programaId, profesorId, titulo, cupos, horario)`
- `Inscripcion(id, claseId, estudianteId, estado, createdAt)`
- `Material(id, claseId, titulo, url|archivo, createdAt)`
- `Progreso(id, claseId, estudianteId, porcentaje, notas)`

### Integración frontend ↔ backend

- Reemplazar formularios (login/registro) para que hagan `fetch()` al backend.
- Guardar token/sesión y proteger rutas por rol.
- Cargar listas (programas/clases/estudiantes) desde la API.

### Roadmap sugerido (por fases)

1) **Definición**: requisitos exactos, roles, reglas y flujos.
2) **Backend base**: auth + roles + BD + migraciones.
3) **MVP académico**: programas/clases/inscripciones.
4) **Materiales y progreso**: lectura/escritura y vistas.
5) **Reportes + despliegue**: dashboard administrativo y despliegue en hosting.

## Notas

- Mientras el proyecto sea solo HTML estático, no hay persistencia real ni seguridad.
- Al agregar backend, conviene separar carpetas (`frontend/` y `backend/`) o usar un monorepo; se puede hacer en la siguiente iteración.
