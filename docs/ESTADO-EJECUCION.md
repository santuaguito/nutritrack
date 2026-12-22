# Estado de ejecución de NutriTrack

> Actualizar este archivo al cerrar cada etapa. No declarar una etapa aprobada sin evidencia verificable.

- **Etapa actual:** 5
- **Estado:** EN IMPLEMENTACIÓN
- **Última etapa aprobada:** 4 — plan y preferencias
- **Próxima etapa autorizada:** Etapa 5 — catálogo nutricional y registro de comidas

## Auditoría inicial — etapa 0 aprobada

- Al iniciar, `nutritrack_codex` contenía documentos y prompts, pero no aplicación, manifiesto del proyecto, migraciones, pruebas ni configuración funcional.
- Git tenía inicialmente su raíz en `/Users/santiago`, abarcando archivos ajenos al proyecto. Antes de implementar se creó una raíz Git local en `nutritrack_codex`; el repositorio padre no se modificó.
- Se inspeccionaron documentación, estructura, dependencias/configuración existentes y estado Git. La etapa 0 no modificó funcionalidades.
- El usuario aprobó el plan y la mitigación del alcance Git antes de comenzar la etapa 1.

## Etapa 1 — aprobada

- Se creó la base Next.js 16.5.1 / React 19.3.1 con TypeScript estricto, navegación adaptable, placeholders, estados de carga/error/404 y marca propia.
- Se añadieron scripts de lint, typecheck, Vitest y Playwright, `.gitignore` local, `.env.example` y guía de identidad visual.
- Evidencia registrada al cierre: lint, typecheck, tests, build, E2E escritorio/móvil, revisión visual responsive y `npm audit` pasaron. No se creó ningún commit.

## Etapa 2 — implementada localmente, validación bloqueada

- El usuario eligió staging aislado. `.env.local` existe y está excluido por Git; solo se comprobó su presencia, no se leyeron sus valores.
- Se instalaron `@supabase/ssr`, `@supabase/supabase-js` y Zod.
- Implementados clientes browser/server, Proxy para refresh y control inicial de sesión, validación server-side, registro, aviso/reenvío de verificación, login/logout, recuperación/actualización de contraseña y callback con redirección interna validada.
- Las rutas de módulos se protegen en Proxy y vuelven a exigir sesión válida y email confirmado en servidor. Los errores visibles no exponen si existe una cuenta; logs de Auth omiten email y tokens.
- Se agregó `supabase/migrations/20260504120000_create_profiles.sql`: perfil enlazado a `auth.users`, RLS por dueño y trigger de creación idempotente (`ON CONFLICT DO NOTHING`). **No se aplicó al staging.**
- `.env.example` quedó con valores vacíos para las credenciales de Supabase; `.gitignore` mantiene `.env.local` excluido.
- Conexión verificada sin efectos secundarios: Supabase Auth health HTTP 200; settings HTTP 200, registro habilitado y auto-confirmación deshabilitada.
- El usuario confirmó haber recibido y seguido el correo de verificación enviado por el flujo de registro; esto comprueba entrega de un correo de Auth. El callback de la app no pudo intercambiar el código PKCE porque el formulario se abrió en `127.0.0.1` y el callback estaba configurado hacia `localhost`.
- La cuenta de prueba se creó con una contraseña temporal que no se guardó ni compartió. Por eso el usuario no pudo iniciar sesión con una contraseña propia; el login aún no queda verificado.
- Se alineó `playwright.config.ts` con `localhost` para hacer coincidir el origen con el callback local. Lint, typecheck, unit tests (9) y E2E (10, escritorio/móvil) pasan tras el cambio. Build previo pasó; el cambio posterior fue de configuración de pruebas.
- Se solicitó recuperación primero desde el origen incorrecto; un nuevo intento iniciado desde `localhost` fue limitado por Supabase (HTTP 429), por lo que no se confirmó la entrega de recuperación ni se completó el cambio de contraseña.
- En una nueva comprobación, el servidor local se inició con hostname `localhost`; `/olvide-contrasena` respondió HTTP 200. El usuario recibió y abrió un correo de recuperación nuevo desde `localhost` y el mismo perfil de navegador, pero el callback volvió a `/login?error=callback`.
- Con autorización del usuario se capturó únicamente el diagnóstico no sensible del callback: `pkce_code_verifier_not_found` (HTTP 400). Se implementó correlación PKCE explícita: ambos clientes Supabase agregan `sb_flow_id` a redirects y el callback lo pasa a `exchangeCodeForSession`; pruebas cubren callbacks con y sin ese parámetro.
- La prueba real posterior al cambio volvió a fallar con `pkce_code_verifier_not_found`; por eso la corrección todavía no está validada y la etapa permanece bloqueada. El callback registra ahora solo `hasFlowId` y la cantidad de cookies de verificador, sin valores, para distinguir si el parámetro/cookie llega en el mismo contexto.
- Una prueba local con `fetch` simulado confirmó que la solicitud de recuperación incluye `sb_flow_id` en `redirect_to` y crea una cookie de flujo; no contactó Supabase ni envió correo. El usuario reportó `otp_expired` al reabrir el último enlace, así que no puede reutilizarse y no se obtuvo la telemetría nueva del callback.
- Revisión de Supabase Dashboard: `Site URL` está en `http://localhost:3000`; la allowlist inicial tenía solo el origen y `/auth/callback` exactos, mientras la app agrega `next` y `sb_flow_id`. La plantilla de recuperación usa `{{ .ConfirmationURL }}`. La documentación oficial recomienda `http://localhost:3000/**` para desarrollo local.
- En la revisión anterior, el Dashboard identificó el proyecto/branch como `main Production`, pese a la decisión previa de staging aislado. El usuario autorizó permitir el callback local para esa prueba y se agregó `http://localhost:3000/**`. Según el reporte posterior del usuario, esa entrada ya fue retirada. No se volvió a consultar el Dashboard.
- El usuario informó el 2026-12-18 que retiró `http://localhost:3000/**` de la allowlist de producción. No se volvió a consultar el Dashboard. Las pruebas de Auth deben continuar solo en el staging aislado aprobado.
- A pedido del usuario, se revisó en `.env.local` únicamente la presencia de configuración y el host, sin imprimirlo ni leer la clave: hay un host Supabase y una clave publishable/anon; no se puede clasificar el proyecto como staging o producción sin compararlo con el Dashboard. `NEXT_PUBLIC_SITE_URL` no está definida, por lo que la app usa `http://localhost:3000` por defecto.
- El usuario confirmó que la app corre solo en local y todavía no está desplegada en Vercel. `localhost:3000` es el origen local de la app; no identifica el proyecto Supabase. El registro del Dashboard de la revisión anterior identifica el backend usado como `main Production`.
- El 2026-12-19 se consultó en solo lectura `/auth/v1/settings` del proyecto configurado; respondió HTTP 200, pero no incluye el campo de allowlist. No hay conexión administrativa Supabase activa en esta sesión y el host no permite identificar el nombre del proyecto; por lo tanto, no se pudo verificar si `http://localhost:3000/**` está guardado en staging.
- Después del cambio, la última prueba recibió `pkce_code_verifier_not_found` (HTTP 400) con `hasFlowId: true` y `verifierCookieCount: 0`. Esto confirma que `sb_flow_id` ya llega al callback, pero el request no lleva la cookie PKCE necesaria. La pestaña compartida de recuperación sí contiene cookies de verificador; la discrepancia apunta a que el enlace se abrió en otro contexto/cookie jar, o que el navegador no envió esas cookies.
- El callback ahora distingue la ausencia del verificador y devuelve al login con una indicación para abrir el enlace en el mismo contexto del navegador. Se agregó una prueba para esta respuesta; no corrige la causa del cookie jar ni sustituye la validación real.
- Prueba real de la cuenta existente: login exitoso con email confirmado; logout volvió a `/login?signedOut=1`, y al solicitar después `/alimentacion` sin sesión, la app redirigió a `/login?next=%2Falimentacion`. Las credenciales no se registraron.
- La solicitud de recuperación se trasladó al cliente del navegador para que el SDK cree y guarde el verificador PKCE en el cookie jar del navegador que inicia el flujo; el formulario conserva validación y respuesta genérica. Además, `getSafeRedirectPath` ahora permite `/actualizar-contrasena` como destino interno protegido: antes la clasificaba como ruta de autenticación y el callback descartaba el destino solicitado, enviando al perfil.
- Se agregaron pruebas para la solicitud PKCE desde el cliente, persistencia del verificador en el cookie jar del navegador y destino de actualización de contraseña. Validación local: `npm run lint`, `npm run typecheck`, `npm run test` (17) y `npm run build` pasan; `PLAYWRIGHT_BROWSERS_PATH=/tmp/nutritrack-playwright-browsers npm run test:e2e` pasa (10, escritorio/móvil). La primera ejecución E2E dentro del sandbox no pudo abrir `localhost:3000` (`listen EPERM`); al repetirla fuera del sandbox con autorización, las 10 pruebas pasaron.
- La corrección del recorrido local todavía requiere validar un correo nuevo en Supabase. `sb_flow_id` correlaciona el código con el verificador, pero no reemplaza el cookie; el enlace debe abrirse en el mismo navegador/perfil donde se solicitó la recuperación. No se envió correo ni se cambió configuración remota durante esta corrección.
- La plantilla `{{ .ConfirmationURL }}` y la allowlist ya no explican el fallo observado. El enlace anterior está consumido/vencido; no se pidió otro correo en esta revisión.
- Validación local anterior a esta corrección: lint, typecheck, 13 pruebas unitarias, 10 E2E escritorio/móvil y build pasaban. La validación vigente está registrada arriba.
- E2E prueba pantallas, validación antes de llamar Auth, redirección de visitante sin sesión, navegación pública y 404. **No** prueba registro, confirmación ni recuperación reales.
- El usuario autorizó la migración a staging y configuró Resend según su reporte. La migración no está confirmada ni aplicada; la revisión actual del Dashboard fue solo de configuración de Auth.
- Decisión previa (2026-12-19): el usuario definió Supabase local como staging y autorizó pruebas diarias en producción; el proyecto remoto verificado es `main Production`. Más tarde el usuario indicó que no usará Supabase local/Docker y autorizó aplicar solo la migración de esquema en ese proyecto de producción.
- Preflight remoto de solo lectura: `public.profiles` existe con RLS habilitado y las tres políticas select/insert/update limitadas a `auth.uid() = id`; las columnas coinciden con la migración. El trigger está habilitado, usa una función `SECURITY DEFINER` con `search_path` vacío y crea perfiles idempotentemente. Conteo agregado: 1 usuario Auth, 1 perfil enlazado y 0 usuarios sin perfil. No se leyeron ni registraron IDs o emails.
- Prueba RLS de lectura, sin cambios persistentes: dentro de una transacción y con rol `authenticated`, la identidad del único usuario actual ve 1 perfil y una identidad UUID distinta ve 0; la transacción terminó con `ROLLBACK`. Esto valida el filtro de lectura con un segundo claim simulado, pero no sustituye la prueba con dos cuentas Auth reales.
- Supabase CLI 3.7.0 está instalado. Docker/Podman y `psql` no están disponibles, así que no se inició una base local ni se aplicó la migración allí.
- El 2026-12-19 el usuario autorizó explícitamente iniciar la etapa 3 pese al bloqueo de la etapa 2. Esta excepción habilita continuar la implementación de etapa 3; no aprueba la etapa 2 ni omite los criterios de seguridad de etapa 3.
- Auditoría de etapa 3 completada: el esquema privado requerido está definido en `docs/03-arquitectura-y-datos.md`. La migración de perfiles ya existía en producción antes de la migración nueva.
- Se envió un correo de verificación y se solicitó recuperación bajo autorización explícita. No se modificaron settings remotos desde este agente.
- El usuario autorizó iniciar la etapa 3 pese al bloqueo de la etapa 2; esta autorización no aprueba la etapa 2 ni permite omitir las puertas de calidad de la etapa 3.
- La etapa 3 sigue **EN IMPLEMENTACIÓN — BLOQUEADA**. Por autorización expresa, el 2026-12-19 se aplicó `20261219010000_create_private_data_schema.sql` a `main Production`. Como el historial remoto no registraba la migración de perfiles ya existente, primero se marcó `20260504120000` como aplicada sin reejecutarla; el dry-run confirmó que luego solo se aplicaría la migración nueva.
- Se añadió `supabase/tests/rls_isolation.test.sql` con 50 aserciones pgTAP para RLS de tablas, usuarios A/B, suplantación, relaciones hijas y visibilidad de metadatos de Storage. La guía local está en `supabase/README.md`.
- Validación de aplicación después de estos cambios: `npm run lint`, `npm run typecheck`, `npm run test` (17) y `npm run build` pasan.
- Verificación remota de solo lectura posterior: ambas migraciones figuran aplicadas; las 14 tablas privadas tienen RLS habilitado y al menos una política; los cuatro permisos de `storage.objects` quedaron asociados al folder de `auth.uid()`; ambos buckets son privados. En la inspección agregada más reciente previa a estas pruebas se observaron 2 usuarios Auth; no se consultaron datos personales.
- `npm run db:test` no pudo ejecutarse porque no hay PostgreSQL local y Docker/Podman no están disponibles. Por autorización expresa del usuario para probar en `main Production`, la suite corregida se ejecutó en el SQL Editor compartido dentro de una transacción con `ROLLBACK`; `finish(true)` confirmó **50 aserciones aprobadas**.
- Verificación posterior de solo lectura: 0 usuarios fixture, 0 filas de la comida fixture, 0 objetos de Storage fixture y pgTAP no quedó instalado. No se consultaron ni registraron IDs o emails de las cuentas reales.
- La suite SQL usa usuarios sintéticos A/B y comprueba políticas RLS y metadatos de `storage.objects`. Para cumplir la prueba HTTP obligatoria, con autorización expresa se usó un harness local temporal y las dos sesiones Auth verificadas existentes contra `main Production`: A subió y descargó un archivo sintético del bucket privado; B recibió denegación al intentar descargarlo.
- A y B eliminaron los archivos de prueba encontrados en sus propias carpetas. La consulta agregada final encontró 0 objetos con el marcador temporal. El harness se eliminó del código y no quedó funcionalidad de Storage incorporada a la app.
- La aceptación original pedía local o staging aislado. Por decisión expresa del usuario se hizo esta prueba puntual en `main Production`; la desviación queda documentada y no autoriza pruebas futuras en producción. Con autorización, 50/50 pgTAP y descarga HTTP A/B aprobadas, la **etapa 3 queda APROBADA con excepción de entorno**.
- Puertas finales de etapa 3, ejecutadas después de retirar el harness temporal: `npm run lint`, `npm run typecheck`, `npm run test` (17), `npm run build` y `PLAYWRIGHT_BROWSERS_PATH=/tmp/nutritrack-playwright-browsers npm run test:e2e` (10, escritorio/móvil), todas aprobadas.

## Etapa 4 — implementación local

- `/plan` ahora es una página privada de gestión: permite crear/editar borradores, activarlos, archivarlos y crear una nueva versión copiando explícitamente los ítems. Las versiones activas o archivadas son de solo lectura.
- Cada plan permite agregar, editar y quitar ítems por día y comida, indicar cantidad/unidad/estado del peso y marcar carne vacuna. Las porciones de referencia son seleccionables y editables; no se asignan solas ni contienen macros inventados.
- Se añadieron preferencias editables (exclusiones, unidades, agua y límite semanal de carne vacuna), objetivos diarios introducidos manualmente y una opción explícita para aplicar la configuración de referencia.
- Validaciones cubren fechas, cantidades, deduplicación de exclusiones, límite de carne y objetivos incompletos; la UI informa que los nutrientes no configurados permanecen vacíos.
- Las Server Actions exigen sesión verificada, limitan las modificaciones de planes a borradores y filtran por usuario. RLS existente permanece como frontera final; la migración local `20261219020000_stage4_plan_preferences.sql` añade el límite, la marca de carne y la RPC de versionado.
- El usuario confirmó que ejecutó la migración de etapa 4 en `main Production`; el SQL Editor mostró `Success. No rows returned`. No repetí la migración. La verificación de esquema fue 9/9 y el diagnóstico runtime fue 13/13, ambos ejecutados en SQL Editor con fixtures transaccionales revertidos.
- Validación local final de etapa 4: `npm run lint`, `npm run typecheck`, `npm run test` (**22**), `npm run build` y `PLAYWRIGHT_BROWSERS_PATH=/tmp/nutritrack-playwright-browsers npm run test:e2e` (**12**, escritorio/móvil), todas aprobadas. El E2E CRUD persiste entre requests y recargas en el backend HTTP simulado local; la integridad/RLS real del esquema se cubrió aparte con las pruebas pgTAP 9/9, 13/13 y 19/19 en transacciones revertidas.

## Etapa 5 — implementación local en curso

- El usuario aprobó la etapa 4 al confirmar que todas sus pruebas pasaron y pidió continuar con la etapa 5.
- `/alimentacion` ya permite buscar alimentos, registrar manualmente valores con fuente y datos ausentes explícitos, crear/editar/eliminar comidas y confirmar/editar/eliminar porciones. Los registros guardan snapshots nutricionales y referencia de origen; campos desconocidos siguen en `NULL`, mientras cero se conserva como valor real.
- El catálogo de porciones iniciales viene de `docs/02-reglas-de-negocio.md`; no se inventaron macros. Los alimentos envasados se consultan desde el servidor con Open Food Facts, se guardan en el catálogo privado del usuario y no crean consumos hasta que este confirma comida y cantidad.
- La migración `20261221010000_stage5_foods_meals.sql` fue aplicada por el usuario en `main Production`; SQL Editor confirmó `Success. No rows returned`. **No volver a ejecutarla.**
- Verificación remota de solo lectura equivalente a `stage5_schema_diagnostics.sql`: 11/11 condiciones revisadas. `meal_items.quantity` es `numeric` y `quantity_g` ya no existe; la unicidad `(owner_user_id, barcode)` está activa; RLS y políticas esperadas de `foods` están presentes; `food_lookup_logs` tiene RLS y no concede privilegios de tabla a `anon`/`authenticated`; `claim_food_lookup()` es `SECURITY DEFINER`, fija `search_path` vacío, permite ejecución a `authenticated` y la deniega a `anon`. El SQL de migración no se repitió.
- Prueba de aislamiento en `main Production` con las dos cuentas confirmadas, asumiendo el rol `authenticated` y alternando `auth.uid()`: A leyó su alimento, comida y porción de prueba (1/1/1); B no vio ninguno (0/0/0). Todo se ejecutó dentro de una transacción con `ROLLBACK`; una consulta posterior confirmó cero alimentos de prueba persistidos.
- Cobertura local inicial: EAN/UPC, normalización OFF y cálculo nutricional. `npm run lint`, `npm run typecheck` y `npm run test` pasan (32). Nuevo E2E de CRUD de alimentación en backend HTTP simulado: 2/2 (escritorio/móvil), incluye creación del alimento y comida, confirmación/cálculo, edición, persistencia tras recarga y eliminación de comida.
- `next.config.ts` separa `.next-e2e` para que el servidor E2E no choque con un `next dev` que ya esté usando `.next`.
- Integrado `@zxing/browser` con carga diferida en cliente, formatos EAN-13/EAN-8/UPC-A/UPC-E y preferencia por cámara trasera; los errores de permisos o falta de cámara ofrecen ingreso manual. Licencias verificadas: MIT para la capa browser y Apache-2.0 para ZXing library. La prueba unitaria cubre inicio, lectura, cierre/liberación y fallback; la lectura física en Safari/iOS aún requiere validación en dispositivo.
- La batería local final pasó: lint, typecheck, 36 pruebas unitarias, build con `NUTRITRACK_E2E=0` y 14 E2E contra el mock local. La auditoría de dependencias de producción (`npm audit --omit=dev`) reportó cero vulnerabilidades; npm reportó dos advisories de severidad alta en el árbol completo de dependencias, pendientes de identificar fuera del alcance de producción.
- Por decisión del usuario, el registro de alimentos queda en carga manual, sin extracción fotográfica con IA. Se retiraron el endpoint y los componentes de Gemini; no se hizo ninguna llamada a ese proveedor. NutriTrack conserva la declaración de mayoría de edad aprobada previamente.
- Los términos vigentes de Gemini API (23-03-2026) excluyen aplicaciones de consumo, por lo que Gemini no es una opción habilitable para NutriTrack aunque su nivel gratuito no cobre tokens.
- Open Food Facts no cobra por consulta de producto y establece un límite de 15 solicitudes/minuto/IP. La implementación limita el uso global a 10/minuto y atribuye fuente y licencias en la ficha. El usuario confirmó que completó el formulario y proporcionó un email válido; los flags y el `User-Agent` ya están configurados en `.env.local`. No se hizo ninguna consulta externa; las consultas ocurrirán solo cuando se use la búsqueda por código.
- La validación local vigente pasó: lint, typecheck, 42 pruebas unitarias, build y 14 E2E (escritorio/móvil) contra el mock. Las pruebas incluyen bloqueo de Open Food Facts sin requisitos y el `User-Agent` con email de contacto. En remoto se ejecutaron diagnósticos de lectura y una prueba A/B transaccional revertida, sin datos de prueba persistidos. Falta probar físicamente el lector en Safari/iOS; no avanzar a etapa 6 hasta cerrar esta puerta.

## Plan inicial aprobado

1. **Etapa 1 — Base:** Git aislado, estructura Next.js/TypeScript, identidad visual, entorno sin secretos y scripts de calidad.
2. **Etapa 2 — Autenticación:** Supabase Auth con registro, verificación, sesión y recuperación.
3. **Etapa 3 — Datos y aislamiento:** migraciones PostgreSQL, perfiles, RLS en cada tabla privada, Storage privado y pruebas reales entre dos usuarios.
4. **Etapa 4 — Plan y preferencias:** planes versionables, restricciones por usuario y objetivos configurables.
5. **Etapa 5 — Nutrición y códigos de barras:** catálogo, carga manual, adaptador Open Food Facts y alternativas de foto de etiquetas.
6. **Etapa 6 — Foto e IA:** análisis revisable e incertidumbre explícita, con confirmación antes de registrar.
7. **Etapa 7 — Actividad:** formularios por categoría y cálculos documentados; sin descontar gasto de la ingesta.
8. **Etapa 8 — Agua:** registros de agua pura y objetivo editable por cuenta.
9. **Etapa 9 — Mediciones:** carga manual e importación PDF como borrador revisable.
10. **Etapa 10 — Dashboard e informes:** estadísticas e informe privado PDF/CSV.
11. **Etapa 11 — Cierre:** seguridad, pruebas E2E multiusuario, accesibilidad y preparación de despliegue. No desplegar sin autorización expresa.

En cada etapa se implementa solo su alcance, se ejecutan pruebas específicas y luego lint, typecheck, tests y build disponibles. No avanzar si falla una puerta de calidad o si requiere una decisión/acción humana pendiente.

## Historial

| Etapa | Estado | Evidencia / observaciones |
|---|---|---|
| 0 | APROBADA | Auditoría y plan registrados; aprobación del usuario antes de comenzar etapa 1. |
| 1 | APROBADA | Base de aplicación, responsive y batería de calidad completadas. |
| 2 | BLOQUEADA | Implementación local y checks aprobados; falta migración de staging y validación real de email/cuentas. |
| 3 | APROBADA (excepción de entorno autorizada) | Migración verificada; 50/50 pgTAP; A descargó su archivo por Storage API, B recibió denegación; fixtures y pgTAP revertidos y archivos sintéticos eliminados. La prueba se hizo en `main Production` por autorización expresa, no en staging. |
| 4 | APROBADA | El usuario confirmó que todas las pruebas de etapa 4 pasan: SQL de esquema/runtime/suite y E2E local/remoto CRUD, escritorio/móvil. |
| 5 | EN IMPLEMENTACIÓN | CRUD, carga manual y lector ZXing; Open Food Facts configurado tras confirmar el formulario, sin consulta real ejecutada. Migración aplicada, 11/11 condiciones de esquema/seguridad verificadas y aislamiento A/B confirmado en `main Production` con rollback. Sin IA fotográfica por decisión del usuario y términos de Gemini incompatibles con apps de consumo. Pendiente: prueba física de cámara en Safari/iOS. |
| 6 | PENDIENTE | |
| 7 | PENDIENTE | |
| 8 | PENDIENTE | |
| 9 | PENDIENTE | |
| 10 | PENDIENTE | |
| 11 | PENDIENTE | |

## Bloqueos y decisiones pendientes

- La etapa 3 se probó en `main Production` por autorización expresa y quedó aprobada con esa excepción. No repetir pruebas con escrituras/archivos en producción sin autorización específica; preferir un staging aislado cuando esté disponible.
- La migración de etapa 3 sí se aplicó en producción bajo autorización expresa. La suite hizo escrituras temporales dentro de una transacción de prueba, revertida con `ROLLBACK`; el harness HTTP eliminó los archivos sintéticos y la consulta agregada final confirmó cero objetos con su marcador.
- Auditoría de etapa 4 inicial: `/plan` era un placeholder; las preferencias no incluían límite configurable de carne vacuna y no había acción atómica para clonar versiones. La implementación local ya cubre la gestión de planes, ítems, preferencias y objetivos.
- Decisión de implementación alineada con las reglas: editar borradores en el lugar y crear nuevas versiones mediante una copia explícita; guardar exclusiones y el límite de carne vacuna en las preferencias solo al elegir expresamente la configuración de referencia. Los objetivos diarios se ingresan manualmente y quedan vacíos hasta que el usuario los configure.
- El usuario aplicó `20261219020000_stage4_plan_preferences.sql` en `main Production`; el primer intento mostró éxito. Una ejecución posterior de la misma migración falló con `42701` porque la columna `beef_meals_per_week_limit` ya existe. No volver a ejecutar esa migración. El fallo no corresponde a la suite de verificación.
- La primera suite reportó `2 tests failed of 19` por comprobar las filas de la RPC en el mismo statement que la invocaba. Se separó la llamada de versionado y sus verificaciones. El usuario confirmó luego **13/13** en el diagnóstico runtime y **19/19** en la suite completa; ambas incluyen aislamiento A/B, creación/clonado de versión y límites de RPC, y ambas terminan con `ROLLBACK`. Sumado al diagnóstico de esquema **9/9**, la validación SQL de etapa 4 queda aprobada. Se agregó un E2E local que recorre crear, editar, archivar y recargar un plan mediante la UI y Server Actions; sus datos persisten entre requests en un backend HTTP en memoria y se verifican al final. Playwright pasó **12/12** en escritorio y móvil. El modo nuevo de E2E real inicia Next con `.env.local`, inicia sesión en el navegador con la cuenta existente configurada, verifica en Supabase el estado archivado y elimina por ID solo el plan cuyo nombre generó esa prueba, con la sesión publishable de la misma cuenta y RLS. Está bloqueado por defecto y exige `NUTRITRACK_E2E_REAL=1` y `NUTRITRACK_E2E_ALLOW_PRODUCTION=1`; no usa la clave secreta ni el bypass de identidad sintética. No se ejecutó contra remoto porque faltan las credenciales locales de login, que no se pueden derivar de la URL y la clave publishable del proyecto. No volver a ejecutar la migración.
- La primera suite reportó `2 tests failed of 19` por comprobar las filas de la RPC en el mismo statement que la invocaba. Se separó la llamada de versionado y sus verificaciones. El usuario confirmó luego **13/13** en el diagnóstico runtime y **19/19** en la suite completa; ambas incluyen aislamiento A/B, creación/clonado de versión y límites de RPC, y ambas terminan con `ROLLBACK`. Sumado al diagnóstico de esquema **9/9**, la validación SQL de etapa 4 queda aprobada. Se agregó un E2E local que recorre crear, editar, archivar y recargar un plan mediante la UI y Server Actions; sus datos persisten entre requests en un backend HTTP en memoria y se verifican al final. Playwright pasó **12/12** en escritorio y móvil. El modo E2E real inicia sesión con la cuenta existente, verifica persistencia y elimina por RLS solo el plan con nombre generado por prueba; está bloqueado por defecto y requiere `NUTRITRACK_E2E_REAL=1` y `NUTRITRACK_E2E_ALLOW_PRODUCTION=1`, sin usar service role. El primer intento real falló antes de las escrituras CRUD con `Invalid login credentials`; el usuario actualizó la contraseña en `.env.local`. El segundo intento contra `main Production` pasó **12/12** en escritorio y móvil: crear, editar, recargar, archivar, verificar persistencia y ejecutar la limpieza del plan sintético mediante RLS. No se repitió la migración. Las trazas están desactivadas en modo remoto. La verificación técnica está completa; queda a decisión del usuario aprobar etapa 4 y avanzar.
- Repetir recuperación solo cuando el usuario pueda abrir el enlace en el mismo cookie jar que inició la solicitud; confirmar que el callback recibe al menos una cookie de verificador. El último enlace está consumido/vencido; pedir otro solo con autorización explícita.
- Confirmar que el host de `NEXT_PUBLIC_SUPABASE_URL` en `.env.local` coincide con el proyecto staging aislado del Dashboard y que la allowlist de ese proyecto admite `http://localhost:3000/**`. No se leyeron los valores de las claves.
- Repetir recuperación en staging con la corrección local: solicitar un enlace nuevo, abrirlo en el mismo navegador/perfil donde se inició la solicitud y comprobar que el callback recibe el verificador y permite cambiar la contraseña.
- Verificar login/logout y luego repetir el registro/confirmación con una segunda cuenta ficticia independiente; no compartir contraseñas, tokens ni claves API.
- No se hizo commit; los cambios permanecen en la raíz Git local de NutriTrack.
