# ETAPA 1 — Base de aplicación

Objetivo: dejar una base Next.js/TypeScript funcional y responsive sin implementar todavía módulos de negocio.

Tareas:
1. Crear o adaptar estructura de rutas/layout.
2. Configurar TypeScript estricto, lint, typecheck, Vitest y Playwright si corresponde.
3. Crear sistema visual base, navegación responsive y páginas placeholder para módulos.
4. Crear `.env.example` sin secretos y verificar `.gitignore`.
5. Crear página inicial y estados de error/not-found.

Pruebas después de cada modificación: ejecutar lint/typecheck; tests de componentes afectados. Al finalizar: lint, typecheck, test y build. Agregar prueba E2E de carga de página y navegación básica.

Aceptación: app arranca localmente, navegación usable en móvil/desktop, scripts funcionan y no hay secretos versionados.


## Requisito de identidad visual

Esta etapa debe establecer la base visual distintiva definida en `docs/04-ux-y-diseno.md`. No uses una plantilla genérica de dashboard ni copies una app existente. Antes de replicar componentes por toda la aplicación, define y documenta tokens visuales, tipografía, paleta, iconografía, componentes base y una primera pantalla representativa. El diseño debe ser amigable, cálido, claro y original, con excelente adaptación móvil. Revisa capturas reales en móvil y desktop y corrige problemas visibles. Los criterios de aceptación visual de `docs/04-ux-y-diseno.md` son obligatorios para aprobar esta etapa.
