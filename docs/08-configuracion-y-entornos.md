# 8. Configuración y entornos

## Entornos
- Local: desarrollo diario con Supabase local o proyecto dedicado de desarrollo.
- Staging: validación con cuentas de testers y datos ficticios.
- Producción: solo después de superar los criterios de aceptación.

No compartir base de datos ni buckets entre pruebas destructivas y producción.

## Variables de entorno previstas
Crear `.env.example` con nombres y valores vacíos/de ejemplo:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (o publishable key según versión vigente)
- `SUPABASE_SERVICE_ROLE_KEY` solo server-side si alguna operación administrativa estrictamente necesaria la requiere; preferir no usarla.
- `OPEN_FOOD_FACTS_LOOKUP_ENABLED` (default `false`): habilitar consultas externas solo después de completar el formulario de uso.
- `OPEN_FOOD_FACTS_USAGE_FORM_COMPLETED` (default `false`): declaración explícita de que se completó el formulario de Open Food Facts.
- `OPEN_FOOD_FACTS_CONTACT_EMAIL`: email identificable incluido en el `User-Agent` requerido por Open Food Facts.
- `NUTRITION_PROVIDER_API_KEY` solo si se integra proveedor externo.

No inventar claves. No commitear `.env`, `.env.local` ni secretos. Verificar `.gitignore`.
La consulta externa a Open Food Facts permanece bloqueada si falta cualquiera de sus tres requisitos. No habilitar Gemini para NutriTrack: sus términos actuales excluyen aplicaciones de consumo.
Completar el [formulario de uso de la API de Open Food Facts](https://docs.google.com/forms/d/e/1FAIpQLSdIE3D8qvjC_zRJw1W8OmuHhsWJ_NSckiiniAHlfaVwUZCziQ/viewform) antes de activar las consultas.

## Supabase Auth y correo transaccional

- Usar Supabase Auth para registro, sesión, confirmación de email y recuperación de contraseña.
- Configurar Resend como proveedor de envío SMTP personalizado de Supabase (o proveedor SMTP equivalente aprobado). No enviar emails de confirmación desde el navegador.
- Activar `Confirm Email` y configurar Site URL y Redirect URLs por entorno.
- El registro público debe crear la identidad en `auth.users`; crear el perfil asociado automáticamente mediante trigger seguro e idempotente en PostgreSQL o mecanismo server-side equivalente.
- El usuario no necesita aprobación manual de un administrador: una vez que Supabase valida el enlace/token de confirmación, `email_confirmed_at` debe quedar establecido y el usuario puede iniciar sesión normalmente.
- La cuenta sin verificar no puede acceder a datos ni funcionalidades privadas. La interfaz debe informar que revise su correo y permitir reenviar la confirmación con límites antiabuso.
- Implementar recuperación de contraseña con enlace de un solo uso y redirección validada.
- Personalizar plantillas de confirmación y recuperación. No inventar ni hardcodear tokens.
- En tests usar proveedor local/inbox de prueba y cuentas ficticias; nunca mandar correos reales no solicitados.

## Supabase Auth (configuración por entorno)
- Configurar proveedor Email.
- Activar confirmación de email.
- Configurar Site URL y Redirect URLs para localhost y dominio de staging/producción.
- Crear plantillas de correo claras.
- Comprobar el enlace de verificación y recuperación en cada entorno.
- No desactivar la verificación de email para facilitar pruebas en staging compartido.
- Para tests automatizados usar usuarios y mecanismos de test de Supabase en entorno aislado.

## Datos de prueba
Usar emails de testing controlados y datos ficticios. Crear al menos dos identidades separadas. Nunca guardar contraseñas reales en repositorio.
