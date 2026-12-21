# 5. Seguridad, autenticación y privacidad

## Objetivo
Permitir que varias personas se registren y prueben la app sin que sus datos se crucen. La seguridad debe estar aplicada en backend y base de datos; la interfaz por sí sola no es protección.

## Autenticación requerida
- Supabase Auth con email y contraseña.
- Registro abierto solo si la configuración lo permite.
- Confirmación de email obligatoria.
- No permitir operaciones sobre datos privados sin sesión válida y email verificado.
- Login/logout.
- Recuperación de contraseña por email.
- Cambio de contraseña mediante flujo seguro.
- Manejo seguro de sesión y cookies siguiendo recomendaciones vigentes de Supabase para Next.js.
- No guardar contraseñas propias en tablas de la aplicación.
- No construir un sistema casero de autenticación.

## Aislamiento
- RLS habilitado en todas las tablas con información privada.
- SELECT: `auth.uid() = user_id`.
- INSERT: el `user_id` debe ser `auth.uid()`.
- UPDATE: validar dueño tanto en `USING` como en `WITH CHECK`.
- DELETE: solo dueño.
- Para tablas hijas sin `user_id`, política basada en `EXISTS` sobre la tabla padre y `auth.uid()`.
- No usar la clave `service_role` en navegador.
- Endpoints y server actions deben comprobar sesión y autorización aunque exista RLS.
- No aceptar un `user_id` arbitrario del body para decidir propiedad.
- Archivos en Storage privado, con paths asociados al usuario y políticas que verifiquen `auth.uid()`.
- No permitir URLs públicas permanentes para informes o fotos personales.

## Pruebas obligatorias de aislamiento
Crear usuarios de prueba A y B:
1. A crea una comida; B no puede leerla.
2. B no puede consultar la comida de A por ID directo.
3. B no puede actualizar la comida de A.
4. B no puede borrar la comida de A.
5. B no puede insertar un ítem en una comida de A.
6. B no puede leer ni descargar fotos/PDF de A.
7. A y B pueden crear y consultar sus propios registros.
8. Un usuario sin sesión no puede acceder a endpoints ni datos privados.
9. Un usuario registrado pero con email no verificado no puede usar las funciones privadas.
10. Manipular el `user_id` enviado por cliente no permite suplantar a otro usuario.

Estas pruebas deben ejecutarse contra Supabase local/test o un proyecto de staging aislado, nunca contra datos reales de producción.

## Privacidad
- Datos de alimentación, medidas corporales y actividad son privados.
- No enviar datos personales a servicios de IA sin necesidad y sin informar al usuario.
- Evitar registrar fotos, tokens, emails completos o información sensible en logs.
- Proporcionar opción de eliminar cuenta y datos en una etapa posterior o documentar claramente si todavía no está implementada.
- No implementar panel de administración con lectura general de registros personales en el MVP.
