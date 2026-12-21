# NutriTrack — documentación para construir con Codex

Especificación funcional y técnica dividida en etapas. Incluye una identidad visual amigable y distintiva (no genérica), pruebas obligatorias después de cada modificación y un sistema multiusuario con registro, verificación de email y aislamiento estricto de información.

## Inicio rápido

1. Descargá y descomprimí el ZIP.
2. Abrí la carpeta del proyecto en Visual Studio Code.
3. Iniciá Codex desde esa carpeta.
4. Pegá el contenido de `prompts/00-inicio.md`.
5. Pegá `prompts/00-inicio.md`. Codex realizará la auditoría de la etapa 0 y te presentará el plan. Aprobá ese plan una sola vez.
6. Luego Codex avanzará automáticamente por las etapas 1 a 11: implementa, prueba, registra evidencia y continúa solo cuando la etapa queda aprobada.
7. Si aparece una falla, decisión importante o acción externa/destructiva, se detiene y te explica qué necesita. No habilites permisos irrestrictos para acelerar el proceso.

## Orden de etapas

| Etapa | Resultado |
|---|---|
| 0 | Auditoría del repositorio y plan técnico |
| 1 | Base de aplicación, estructura, estilos y calidad |
| 2 | Supabase Auth: registro, login, verificación de email y recuperación |
| 3 | Base de datos, perfiles, RLS y pruebas de aislamiento multiusuario |
| 4 | Plan nutricional, preferencias y objetivos configurables |
| 5 | Catálogo nutricional, registro manual y escaneo de códigos de barras |
| 6 | Registro de comidas con fotografía e IA revisable |
| 7 | Actividad física: running, gimnasio, CrossFit y otras |
| 8 | Hidratación: solo agua pura |
| 9 | Mediciones corporales e importación revisable de PDF |
| 10 | Dashboard, estadísticas e informe semanal PDF/CSV para nutricionista |
| 11 | Seguridad, pruebas E2E, accesibilidad y preparación de despliegue |

## Regla de trabajo no negociable

Después de **cada modificación de código, configuración, migración o dependencia**, Codex debe ejecutar las pruebas correspondientes antes de seguir. Como mínimo, cuando existan los scripts:
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`

Además, debe ejecutar pruebas específicas de la funcionalidad modificada. Si una prueba falla, debe corregirla y volver a ejecutar la batería afectada. No debe ocultar errores, borrar tests, desactivar reglas, usar `any` para silenciar TypeScript ni marcar tareas como terminadas sin evidencia.

## Multiusuario: requisito crítico

Cada persona debe poder:
- Crear su propia cuenta con email y contraseña.
- Verificar su dirección de email antes de acceder a las funciones privadas.
- Iniciar y cerrar sesión.
- Recuperar su contraseña.
- Tener su propio perfil, preferencias, comidas, actividades, agua, planes y mediciones.

**Los datos de usuarios diferentes nunca se deben cruzar.** El aislamiento debe estar garantizado en PostgreSQL mediante Row Level Security (RLS), no solamente ocultando datos en la interfaz. Las pruebas deben crear al menos dos usuarios y demostrar que A no puede leer, modificar ni borrar datos de B, incluso llamando directamente a la API.

## Ejecución autónoma con controles

El protocolo completo está en `docs/10-protocolo-autonomo-codex.md`. El progreso persistente se registra en `docs/ESTADO-EJECUCION.md`. La aprobación automática significa avanzar a la siguiente etapa después de superar todas las pruebas; no autoriza despliegues, gastos, operaciones destructivas ni cambios en producción.

## Documentos

- `docs/01-producto-y-alcance.md`
- `docs/02-reglas-de-negocio.md`
- `docs/03-arquitectura-y-datos.md`
- `docs/04-ux-y-diseno.md`
- `docs/05-seguridad-y-privacidad.md`
- `docs/06-plan-implementacion.md`
- `docs/07-estandares-y-pruebas.md`
- `docs/08-configuracion-y-entornos.md`
- `docs/09-criterios-de-aceptacion.md`
- `docs/10-protocolo-autonomo-codex.md`
- `docs/ESTADO-EJECUCION.md`

La etapa 5 incluye escaneo EAN/UPC con Open Food Facts, revisión de datos y alternativa de carga mediante foto de etiquetas.
- `prompts/00-inicio.md`
- `prompts/etapas/etapa-00.md` a `etapa-11.md`

El nombre NutriTrack es provisorio y debe quedar centralizado para poder cambiarlo fácilmente.

## Desarrollo local

Requisitos: Node.js 20.9 o posterior y npm.

```bash
npm install
npm run dev
```

La base de aplicación es una navegación responsive con secciones placeholder; los módulos aún no están implementados. Los comandos de calidad disponibles son:

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

`npm run test:e2e` inicia Next.js en `localhost:3101` junto con un backend Supabase HTTP simulado, aislado en memoria en `localhost:54321`. El E2E de planes valida crear, editar, archivar y recargar un plan sin usar credenciales reales ni escribir datos remotos; Playwright inyecta una URL y clave ficticias al servidor de prueba. Las variables de ejemplo para desarrollo normal están en `.env.example`; no copies secretos a archivos versionados. La guía visual está en `docs/identidad-visual.md`.

## Supabase Auth (etapa 2)

1. Copiá `.env.example` a `.env.local` y configurá la URL y publishable key de un proyecto de desarrollo/staging aislado. La aplicación también acepta `NEXT_PUBLIC_SUPABASE_ANON_KEY` como nombre legacy.
2. Configurá `NEXT_PUBLIC_SITE_URL` para el origen local o de staging.
3. En Supabase, mantené activa la confirmación de email y permití el callback `/auth/callback` para cada entorno.
4. Configurá SMTP con un buzón de pruebas autorizado antes de solicitar confirmaciones o recuperación. No uses direcciones reales de terceros.
5. La migración `supabase/migrations/20260504120000_create_profiles.sql` crea perfiles con RLS y un trigger de alta. Revisala y aplicala manualmente solo en el proyecto aislado autorizado; la app no ejecuta migraciones remotas.

Las rutas de cuenta son `/registro`, `/login`, `/verificar`, `/olvide-contrasena` y `/actualizar-contrasena`. Los módulos y el perfil exigen una sesión válida y email confirmado tanto en Proxy como en servidor.
