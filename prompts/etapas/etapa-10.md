# ETAPA 10 — Dashboard, estadísticas e informe semanal para nutricionista

Objetivo: reunir la información propia del usuario y permitir generar un informe semanal claro para compartir voluntariamente con su nutricionista.

Tareas:
1. Tarjetas de ingesta/macros, actividad/gasto estimado, agua pura y última medición.
2. Rango de fechas y vistas semanal/mensual.
3. Gráficos de peso/mediciones respetando método.
4. Historial de comidas, actividades y agua.
5. Estados sin datos y objetivos no configurados.
6. Mantener actividad separada de ingesta; no mostrar calorías netas.
7. Implementar “Informe semanal” con selección de semana/rango.
8. El informe debe incluir:
   - alimentos y cantidades por día y por tipo de comida;
   - totales/promedios de calorías y macros solo cuando haya información nutricional suficiente;
   - agua pura en litros por día, total semanal y promedio diario;
   - días sin registros claramente identificados;
   - fecha de generación, rango de fechas y zona horaria.
9. Generar PDF descargable como formato principal y CSV opcional.
10. Excluir mate, café, té y otras bebidas del cálculo de agua pura.
11. No incluir análisis de IA no confirmados como ingesta definitiva.
12. Incluir nota: informe basado en registros del usuario, sujeto a omisiones y no constituye diagnóstico ni prescripción.
13. Consultas server-side limitadas al usuario autenticado; el informe es privado y no se comparte automáticamente.

Pruebas:
- Unitarias de agregación semanal, conversión ml a litros, promedios y límites de fecha/zona horaria.
- Distinguir día sin registros de día con 0 ml registrados.
- Excluir tipos de bebida distintos de `plain_water`.
- Excluir análisis de comida pendientes/no confirmados.
- Verificar PDF/CSV, unidades, fechas y formato.
- Aislamiento A/B: el informe de A no debe contener ningún dato de B.
- E2E generar y descargar informe de una semana.
- Ejecutar lint, typecheck, tests y build.

Aceptación: el usuario puede descargar un informe semanal entendible para su nutricionista, con ingesta y litros de agua pura, sin datos de otros usuarios ni estimaciones no confirmadas. No avanzar si falla la prueba de aislamiento.
