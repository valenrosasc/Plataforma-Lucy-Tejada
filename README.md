# Plataforma Lucy Tejada

Plataforma web para la gestión académica y cultural del Centro Cultural Lucy Tejada.

## Módulos principales

- Portal público con información institucional, programas, inscripción y contacto.
- Inicio de sesión y registro con redirección por rol.
- Panel administrativo para programas, estudiantes, profesores, escenarios, reservas y reportes.
- Portal de profesores para consultar clases asignadas, marcar asistencia y actualizar progreso.
- Portal de estudiantes para consultar clases, materiales y avance académico.

## Accesos institucionales

La pantalla de inicio de sesión incluye selector de perfil para administración, profesor y estudiante.

## Ejecutar en local

Desde la carpeta raíz del proyecto:

```bash
python -m http.server 5173
```

Abrir:

```text
http://localhost:5173/
```

## Flujo sugerido

1. Entrar desde la página pública e iniciar una inscripción.
2. Acceder como administración y crear un programa, profesor o reserva de escenario.
3. Acceder como profesor para marcar asistencia o actualizar progreso.
4. Acceder como estudiante para revisar clases, materiales y avance.
