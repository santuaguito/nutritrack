# ETAPA 11 — Seguridad final, E2E y despliegue

Objetivo: preparar una versión de prueba para invitar usuarios.

Tareas:
1. Revisar RLS de todas las tablas y políticas de Storage.
2. Revisar endpoints, server actions, logs, manejo de errores y secretos.
3. Revisar rate limiting y límites de subida en registro/IA/PDF.
4. Implementar eliminación de cuenta/datos o dejar documentado el flujo pendiente antes de abrir registro público.
5. Revisar accesibilidad y responsive.
6. Ejecutar suite completa con al menos dos usuarios independientes.
7. Preparar staging, URLs de redirección de Auth y plantillas de email.
8. Documentar despliegue y rollback de migraciones.
9. Confirmar `.env` ignorado y `.env.example` actualizado.

Pruebas finales:
- lint, typecheck, unit tests, integration tests, E2E y build.
- Registro, verificación, login, logout y recuperación.
- Matriz completa de aislamiento A/B en tablas y Storage.
- Revisión de rutas privadas sin sesión y sin email verificado.
- Prueba en móvil y escritorio.

Aceptación: solo declarar lista para testers si todos los controles de privacidad y aislamiento pasan. Entregar checklist de despliegue y limitaciones conocidas.
