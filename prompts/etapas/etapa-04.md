# ETAPA 4 — Plan nutricional y preferencias

Objetivo: cada usuario administra su propio plan, exclusiones y objetivos.

Tareas:
1. CRUD de planes nutricionales versionados.
2. CRUD de ítems por día y tipo de comida.
3. Preferencias y exclusiones editables por usuario.
4. Objetivos diarios configurables; no inferir macros/calorías arbitrariamente.
5. Cargar porciones de referencia indicadas en `docs/02-reglas-de-negocio.md` como plantilla inicial seleccionable, nunca asignarla a todos automáticamente.
6. Indicar peso crudo/cocido/seco y unidades.
7. Aplicar RLS y validaciones.

Pruebas: unitarias de validación/versionado; integración A/B para que un usuario no vea planes ajenos; E2E crear/editar/archivar plan; lint, typecheck, test y build.

Aceptación: plan y preferencias aislados por cuenta y totalmente editables.
