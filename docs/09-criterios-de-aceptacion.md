# 9. Criterios de aceptación globales

## Cuenta y usuarios
- [ ] Una persona puede registrarse con email y contraseña.
- [ ] La app informa que debe verificar el email.
- [ ] Antes de verificar, no accede a las secciones privadas.
- [ ] Tras verificar, puede iniciar sesión y usar la app.
- [ ] Puede cerrar sesión y recuperar contraseña.
- [ ] Cada usuario ve solo su perfil y sus registros.
- [ ] Pruebas A/B demuestran que no hay lectura, edición, borrado ni descarga cruzada.

## Alimentación
- [ ] Se registran comidas y colaciones.
- [ ] Cantidad y estado crudo/cocido/seco son explícitos.
- [ ] Nutrientes muestran fuente y no se inventan.
- [ ] La IA requiere revisión/confirmación.

## Escaneo de productos
- [ ] Se puede escanear un código EAN/UPC con cámara en dispositivos compatibles.
- [ ] Se puede ingresar el código manualmente si no hay cámara o se deniegan permisos.
- [ ] La consulta a Open Food Facts se realiza desde el servidor.
- [ ] Se muestran ingredientes, alérgenos y nutrientes disponibles con unidades, base y fuente.
- [ ] Los campos ausentes se muestran como no disponibles, nunca como cero o “libre de”.
- [ ] El usuario revisa producto y cantidad consumida antes de guardar.
- [ ] El producto no encontrado o la API caída no impiden el registro manual ni la foto de etiqueta como alternativa.
- [ ] La comida guarda snapshot de los datos nutricionales confirmados y fuente.
- [ ] Se verifican rate limit, errores del proveedor y aislamiento de datos entre usuarios.

## Actividad
- [ ] Running, gimnasio, CrossFit y otras categorías funcionan.
- [ ] CrossFit ofrece tipos WOD, EMOM, AMRAP, fuerza, halterofilia, gimnasia y mixto.
- [ ] La estimación calórica indica método e incertidumbre.
- [ ] Actividad no se descuenta automáticamente de ingesta.

## Agua
- [ ] Solo agua pura suma al total.
- [ ] Mate y otras bebidas no suman.
- [ ] Objetivo configurable por cuenta.

## Mediciones
- [ ] Carga manual funciona.
- [ ] PDF se revisa antes de confirmar.
- [ ] Se registra método y unidad.

## Informe semanal para nutricionista
- [ ] Se puede seleccionar una semana o rango de fechas.
- [ ] El informe detalla alimentos/cantidades por día y comida.
- [ ] Muestra litros de agua pura por día, total semanal y promedio diario.
- [ ] Mate y otras bebidas quedan excluidas del cálculo de agua.
- [ ] Distingue días sin registros de días con consumo cero.
- [ ] No incluye análisis de IA sin confirmar como ingesta real.
- [ ] PDF se descarga correctamente y CSV opcional conserva unidades y fechas.
- [ ] Solo el usuario propietario puede generar/descargar su informe.

## Calidad
- [ ] Lint, typecheck, tests y build pasan.
- [ ] Flujos críticos tienen pruebas E2E.
- [ ] RLS probado con usuarios distintos.
- [ ] Diseño responsive y accesible.


## Aceptación de diseño e identidad visual

La aplicación debe tener una identidad visual propia, amigable y distintiva. No se acepta como terminado un diseño que sea solo una plantilla estándar con colores cambiados. Verificar los principios y criterios de `docs/04-ux-y-diseno.md`, incluyendo revisión de capturas reales en móvil y desktop, estados vacíos/carga/error, accesibilidad y consistencia entre secciones.
