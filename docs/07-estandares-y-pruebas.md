# 7. Estándares de código y pruebas

## Calidad
- TypeScript estricto.
- Evitar `any`; si es inevitable, justificarlo y limitarlo.
- Validar entradas con Zod en servidor y formularios.
- Componentes pequeños y reutilizables.
- Lógica de dominio fuera de componentes React.
- Manejar loading, empty, success y error.
- No duplicar lógica de autorización.
- No dejar `console.log`, secretos o datos personales en producción.
- No ignorar errores de TypeScript/lint.

## Scripts esperados
Configurar, según el stack final:
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run test:e2e`
- `npm run build`

Si algún script no existe, agregarlo en la etapa base o documentar por qué no aplica.

## Pruebas por modificación
- Cambio de función: unit tests de casos normales, límites y errores.
- Cambio de formulario: validación, errores, accesibilidad básica y submit.
- Cambio de API/server action: usuario autenticado, no autenticado, payload inválido y autorización.
- Cambio de base de datos: migración limpia y políticas RLS.
- Cambio visual: responsive y prueba E2E del flujo afectado.
- Cambio de cálculo: ejemplos numéricos y valores límite.
- Cambio de dependencias/configuración: typecheck, lint, tests y build.

## Pruebas multiusuario
Además de tests unitarios, mantener pruebas de integración con dos usuarios autenticados independientes. Ver `docs/05-seguridad-y-privacidad.md`.

## No hacer
- No borrar pruebas para conseguir un build verde.
- No marcar tests como skipped sin justificación.
- No usar mocks como única prueba de RLS.
- No probar aislamiento solamente ocultando botones en frontend.
- No usar datos reales de salud en fixtures o capturas.


## Pruebas específicas de escaneo de productos
- Decodificación: EAN-13/EAN-8 y UPC admitidos; código vacío, inválido o truncado.
- API: producto encontrado, inexistente, sin nutrientes, respuesta parcial, JSON inesperado, timeout, proveedor no disponible y rate limit.
- Normalización: por 100 g, por 100 ml y por porción; unidades, decimales, valores nulos y campos no declarados. Verificar que null nunca se transforme en cero.
- Seguridad: endpoint requiere sesión; usuario no autenticado rechazado; límites de frecuencia; no se acepta `user_id` del cliente; alimentos privados no se filtran entre usuarios.
- Flujo: escanear, revisar ficha, editar cantidad, confirmar y verificar snapshot nutricional en comida; cancelar no crea registros.
- Fallback: ingreso manual y foto de etiqueta disponibles cuando el producto no existe o el proveedor falla. IA no inventa texto ilegible ni nutrientes faltantes.
- E2E móvil: permisos de cámara concedidos/denegados, cámara no disponible, ingreso manual y navegación accesible.
- Ejecutar lint, typecheck, unit tests, integración, E2E y build después de cambios de esta etapa.
