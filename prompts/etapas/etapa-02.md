# ETAPA 2 — Registro, verificación de email y sesión

Objetivo: permitir que varias personas creen sus propias cuentas verificadas.

Tareas:
1. Configurar cliente Supabase browser/server siguiendo la guía vigente compatible con las versiones instaladas.
2. Implementar registro con email, contraseña y confirmación.
3. Exigir verificación de email; mostrar pantalla/mensaje de espera y retorno de verificación.
4. Implementar login, logout, recuperación de contraseña y actualización de contraseña.
5. Proteger rutas privadas en servidor; no confiar solo en middleware/UI.
6. Bloquear el acceso a módulos privados si no hay sesión válida y email confirmado.
7. Crear perfil del usuario de forma segura e idempotente al registrarse o primer acceso.
8. Manejar errores sin revelar si un email ajeno está registrado.

Pruebas:
- Unitarias: validaciones de email/contraseña y estados de formularios.
- Integración: registro, sesión, usuario sin verificar, usuario verificado y logout.
- E2E: registro, mensaje de verificación, acceso bloqueado antes de verificar, login luego de verificar, recuperación.
- Ejecutar lint, typecheck, tests y build.

No desactivar confirmación de email en staging compartido. Si el proveedor de correo no está configurado, documentar configuración requerida y probar con el mecanismo local seguro de Supabase.

Aceptación: dos cuentas independientes pueden registrarse y autenticarse. No avanzar si el flujo de verificación no está probado.
