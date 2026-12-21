# ETAPA 6 — Fotografía e IA revisable

Objetivo: permitir cargar foto de una comida y recibir una propuesta que el usuario confirma.

Tareas:
1. Subir imagen a Storage privado con límites de formato/tamaño.
2. Implementar endpoint server-side para proveedor IA intercambiable.
3. Solicitar respuesta estructurada: alimentos visibles, ingredientes probables, cantidad estimada si es posible, incertidumbre y preguntas.
4. No permitir que IA invente gramos exactos ni nutrientes finales.
5. Mostrar borrador editable.
6. Requerir confirmación explícita antes de crear comida.
7. Calcular nutrientes consultando catálogo validado.
8. Mantener análisis y fotos privados por usuario.

Pruebas: schema de respuesta IA con datos inválidos/ambiguos; mock del proveedor para UI, además de prueba de endpoint; confirmación obligatoria; aislamiento de fotos y análisis A/B; E2E flujo completo. Batería completa.

Aceptación: ningún resultado de IA se registra como comida confirmada sin acción del usuario.
