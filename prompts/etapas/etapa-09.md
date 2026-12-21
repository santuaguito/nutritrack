# ETAPA 9 — Mediciones e importación PDF

Objetivo: registrar evolución corporal manualmente y asistir con extracción de PDF.

Tareas:
1. CRUD de mediciones con fecha, tipo, valor, unidad, método y notas.
2. Historial por tipo de medición.
3. Subida de PDF a Storage privado.
4. Extracción server-side de texto/datos sin completar valores ausentes.
5. Mostrar cada valor detectado como borrador editable.
6. Confirmación humana antes de guardar.
7. Separar series por método de medición cuando corresponda.

Pruebas: unidades y validaciones; PDF sin texto/escaneado; datos faltantes; estado pending_review; aislamiento de archivos y mediciones A/B; E2E carga manual y PDF. Batería completa.

Aceptación: ningún dato extraído se confirma sin revisión del usuario.
