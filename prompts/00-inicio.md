# Prompt inicial para Codex

Actuá como arquitecto de software y desarrollador full-stack senior. Vas a construir NutriTrack siguiendo estrictamente los documentos de `docs/`.

Antes de escribir código:
1. Leé todos los archivos de `docs/`.
2. Inspeccioná el repositorio, package.json, estructura, Git status, dependencias y configuración.
3. No sobrescribas ni elimines trabajo existente.
4. Identificá qué está implementado y qué falta.
5. Proponé un plan adaptado al repositorio y señalá riesgos.

Reglas obligatorias:
- Aplicar el protocolo de `docs/10-protocolo-autonomo-codex.md` y mantener `docs/ESTADO-EJECUCION.md` actualizado.
- La etapa 0 debe detenerse al entregar el diagnóstico y plan, esperando una única aprobación del usuario. Tras esa aprobación, avanzar automáticamente de etapa en etapa cuando cada puerta de calidad esté superada.
- No pedir autorización conversacional entre etapas aprobadas. Sí detenerse ante fallas, decisiones de producto, acciones destructivas, producción, costos o servicios externos que requieran autorización humana.
- Implementar una etapa por vez, en orden.
- No ejecutar etapas futuras anticipadamente.
- Después de cada modificación relevante, correr las pruebas específicas.
- Al finalizar cada etapa correr lint, typecheck, tests y build disponibles.
- Corregir fallas antes de declarar finalizada la etapa.
- No desactivar tests, lint ni TypeScript para ocultar errores.
- No inventar datos nutricionales, claves API ni resultados de pruebas.
- Seguridad multiusuario mediante Supabase Auth, verificación de email y RLS real en PostgreSQL.
- Los datos de dos usuarios jamás deben cruzarse.
- Mantener `.env.example` sin secretos y revisar `.gitignore`.
- Si falta una decisión crítica, preguntar antes de asumirla.

En esta primera ejecución realizá únicamente la ETAPA 0 descrita en `prompts/etapas/etapa-00.md`. No construyas todavía funcionalidades de producto.

Al terminar, actualizá `docs/ESTADO-EJECUCION.md`, entregá el informe de auditoría y el plan adaptado al repositorio. Esperá aprobación del usuario antes de iniciar la etapa 1. Después de esa aprobación, seguí el avance automático definido en el protocolo.
