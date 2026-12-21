# ETAPA 3 — Esquema, RLS y aislamiento multiusuario

Objetivo: garantizar en PostgreSQL que los datos de cada cuenta son privados.

Tareas:
1. Crear migraciones SQL versionadas para perfiles, preferencias y tablas base definidas en `docs/03-arquitectura-y-datos.md`.
2. Activar RLS explícitamente en todas las tablas privadas.
3. Crear políticas de SELECT/INSERT/UPDATE/DELETE por propietario.
4. Para tablas hijas, validar la propiedad mediante la relación con el padre.
5. No confiar en `user_id` enviado por el cliente; derivar identidad de sesión.
6. Configurar buckets privados de Storage y políticas de acceso.
7. Crear fixtures/scripts de prueba aislados para dos usuarios A y B.
8. Documentar cómo aplicar migraciones y resetear entorno local.

Pruebas de integración obligatorias, no solo mocks:
- A crea registro; A lo lee.
- B no puede leer por listado ni por ID.
- B no puede modificar ni borrar registro de A.
- B no puede crear registros hijos sobre un padre de A.
- A y B sí operan sobre sus propios datos.
- Usuario anónimo no accede.
- Intentar falsificar `user_id` no permite suplantación.
- Storage: B no descarga archivos de A.
- Verificar políticas de todas las tablas privadas.

Ejecutar migraciones desde una base limpia y correr suite de aislamiento. Luego lint, typecheck, tests y build.

Aceptación: pruebas A/B pasan contra Supabase local o staging aislado. Si RLS no está probado realmente, etapa BLOQUEADA.
