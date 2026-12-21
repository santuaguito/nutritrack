# 6. Plan de implementación por etapas

## Protocolo obligatorio para cada etapa

Aplicar además `docs/10-protocolo-autonomo-codex.md`: una vez aprobada una etapa con evidencia, iniciar automáticamente la siguiente sin pedir confirmación adicional. Detenerse ante bloqueos o acciones reservadas a autorización humana. Registrar siempre el avance en `docs/ESTADO-EJECUCION.md`.

1. Leer este documento y el prompt de la etapa.
2. Inspeccionar archivos y estado Git; no asumir que el repositorio está vacío.
3. Definir archivos que se modificarán y riesgos.
4. Implementar en cambios pequeños.
5. Después de cada cambio relevante ejecutar pruebas de esa parte.
6. Al terminar ejecutar batería completa disponible: lint, typecheck, unit tests, build y E2E pertinentes.
7. Corregir fallas y repetir.
8. Actualizar documentación y checklist.
9. Entregar resumen con archivos tocados, comandos exactos y resultados.
10. No comenzar etapa siguiente si queda una prueba fallida o un criterio sin cumplir. Si todos pasan, iniciar la siguiente automáticamente; no esperar autorización conversacional.

## Etapas
- 0: Auditoría y plan.
- 1: Base de aplicación.
- 2: Autenticación y verificación.
- 3: Esquema de datos, RLS y aislamiento.
- 4: Plan nutricional y preferencias.
- 5: Catálogo nutricional, comidas manuales y escaneo de productos por código de barras (lector + Open Food Facts + fallback por foto de etiqueta).
- 6: Fotografía e IA revisable.
- 7: Actividad física.
- 8: Agua pura.
- 9: Mediciones y PDF.
- 10: Dashboard, estadísticas e informe semanal exportable para nutricionista.
- 11: Seguridad final, E2E, accesibilidad y despliegue.

## Entrega al final de cada etapa
Codex debe presentar:
- Objetivo cumplido.
- Archivos creados/modificados.
- Migraciones agregadas.
- Pruebas ejecutadas (comando y resultado).
- Pruebas manuales que debe realizar el usuario.
- Variables de entorno nuevas.
- Riesgos o pendientes.
- Confirmación explícita: `ETAPA APROBADA` o `ETAPA BLOQUEADA`.

No afirmar que una prueba pasó si no se ejecutó.
