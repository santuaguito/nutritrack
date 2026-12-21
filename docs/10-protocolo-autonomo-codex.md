# 10. Protocolo de ejecución autónoma y avance entre etapas

## Objetivo

Codex debe trabajar de forma secuencial y autónoma: completar una etapa, ejecutar y documentar sus pruebas, comprobar todos los criterios de aceptación y, únicamente si la etapa queda aprobada, continuar automáticamente con la siguiente. Repetir el ciclo hasta completar la etapa 11.

La autonomía no significa conceder permisos ilimitados ni ignorar riesgos. La seguridad del repositorio, de los datos y de las cuentas tiene prioridad sobre la continuidad automática.

## Máquina de estados obligatoria

Cada etapa debe pasar por estos estados, en este orden:

1. `PENDIENTE`: todavía no comenzó.
2. `EN AUDITORÍA`: Codex leyó el prompt, documentos, estado Git y dependencias.
3. `EN IMPLEMENTACIÓN`: realiza cambios pequeños y acotados.
4. `EN PRUEBAS`: ejecuta pruebas específicas después de cada cambio relevante y la batería completa al terminar.
5. `APROBADA`: todos los criterios y pruebas obligatorios pasan, existe evidencia real y la documentación está actualizada.
6. `BLOQUEADA`: hay fallas, riesgos no resueltos, decisiones humanas pendientes o falta de acceso/configuración.

**Regla de avance:** al llegar a `APROBADA`, Codex queda autorizado por este protocolo a iniciar la etapa siguiente sin pedir una aprobación conversacional adicional. Debe anunciar el resultado y continuar. No debe detenerse simplemente para esperar que el usuario escriba “seguí”.

**Regla de bloqueo:** si una prueba falla, un criterio no se cumple, aparece una decisión funcional importante no especificada o se requiere una acción externa no autorizada, marcar `BLOQUEADA`, explicar exactamente qué falta y detener la cadena. No saltar etapas ni simular resultados.

## Excepción inicial

La etapa 0 es de auditoría y planificación, no de implementación. Al terminar, entregar diagnóstico, plan adaptado al repositorio, riesgos, cambios propuestos y decisiones que requieren confirmación. Detenerse para que el usuario apruebe el plan antes de modificar el proyecto. Una vez que el usuario apruebe esa primera planificación, aplicar el avance automático entre las etapas 1 a 11.

Si el usuario ya dio aprobación explícita del plan en esta misma sesión, no volver a pedirla.

## Puerta de calidad para aprobar una etapa

Una etapa solo puede declararse `APROBADA` si se cumplen todos estos puntos:

- Se implementó el alcance de la etapa y no se adelantaron funcionalidades de etapas futuras.
- Se revisó el diff y no se sobrescribió trabajo ajeno o preexistente.
- Las pruebas específicas de los cambios pasan.
- Pasan los comandos disponibles y pertinentes: `npm run lint`, `npm run typecheck`, `npm run test` y `npm run build` (adaptar solo si el proyecto usa otros comandos y documentarlo).
- Pasan las pruebas de integración/E2E pertinentes; si requieren servicios externos, usar un entorno local o staging aislado.
- No hay errores conocidos ocultos, tests eliminados/desactivados ni reglas relajadas para conseguir un resultado verde.
- Se revisaron seguridad, permisos, privacidad y migraciones relacionadas con la etapa.
- Se actualizó el checklist/estado de etapas y se registraron comandos, salidas y resultados verificables.
- Se identificaron las pruebas manuales que no puedan automatizarse. Si una prueba manual es esencial para la seguridad o aceptación y no fue realizada, la etapa queda `BLOQUEADA`, no aprobada.

Un comando que no existe no se debe informar como aprobado: registrar `NO DISPONIBLE`, explicar por qué y definir una alternativa real. No confundir “no ejecutado” con “pasó”.

## Límites de autonomía y acciones que requieren autorización humana

Codex puede, dentro del entorno de desarrollo autorizado, leer y modificar el código del proyecto, crear tests, instalar dependencias necesarias y de bajo riesgo, ejecutar comandos de desarrollo, lint, tests y build, crear migraciones locales, y corregir sus propios errores.

Codex debe detenerse y pedir autorización antes de:

- Ejecutar cambios destructivos o irreversibles, borrar datos/archivos de usuario, resetear bases de datos no descartables o reescribir historial Git compartido.
- Aplicar migraciones, borrar tablas o modificar datos en staging compartido o producción.
- Desplegar a producción, cambiar DNS/dominios, publicar una app o activar servicios con costos.
- Crear gastos, contratar planes, superar límites pagos o habilitar servicios externos facturables.
- Enviar correos masivos o mensajes reales a usuarios; en desarrollo solo usar destinatarios de prueba autorizados.
- Cambiar permisos, políticas de seguridad, reglas RLS o configuración de autenticación de un proyecto real si el cambio puede afectar usuarios existentes.
- Leer, copiar, imprimir o transmitir secretos; solicitar claves al usuario o introducirlas en archivos versionados.
- Desactivar controles de seguridad, verificación de email, RLS, validaciones, tests o protecciones para destrabar el flujo.
- Tomar decisiones de producto que alteren alcance, privacidad, tratamiento de datos o experiencia de usuario de forma sustancial.

No activar permisos globales de “aceptar todo” o acceso irrestricto al sistema para lograr autonomía. Usar el nivel de permisos más acotado que permita trabajar en el repositorio y entorno local. Las aprobaciones automáticas de etapas no equivalen a aprobación de acciones externas o destructivas.

## Estado persistente y recuperación

Mantener `docs/ESTADO-EJECUCION.md` actualizado al finalizar cada etapa. Debe contener:

- Etapa actual y estado.
- Última etapa aprobada.
- Resumen breve de lo implementado.
- Archivos y migraciones modificados.
- Comandos ejecutados y resultados reales.
- Bloqueos, decisiones pendientes y riesgos.
- Próxima etapa autorizada.

Antes de continuar tras una interrupción, leer este archivo y verificar Git status. No repetir ni omitir trabajo basándose únicamente en el historial conversacional.

## Informe por etapa

Al aprobar una etapa, imprimir un informe conciso con objetivo, archivos modificados, pruebas y resultados, riesgos/pendientes, y la frase `ETAPA N APROBADA — INICIANDO ETAPA N+1`. Después iniciar la siguiente etapa automáticamente.

Si se bloquea, imprimir `ETAPA N BLOQUEADA`, explicar la causa, mostrar evidencia y pedir solo la intervención necesaria.

## Finalización

La cadena termina cuando la etapa 11 queda aprobada. Entregar un informe final con todas las etapas, pruebas, cobertura E2E, estado de seguridad, configuración pendiente del usuario, variables de entorno requeridas (nunca sus valores), instrucciones de ejecución y limitaciones conocidas. No desplegar a producción automáticamente.
