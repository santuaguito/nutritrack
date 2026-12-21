# 2. Reglas de negocio

## Plan de referencia inicial (editable)
| Alimento/grupo | Porción | Estado |
|---|---:|---|
| Pollo/carne vacuna/cerdo | 170 g | Cocido |
| Arroz/quinoa/fideos | 110 g aprox. | Cocido |
| Garbanzos | 110 g | Cocido |
| Papa/batata | 150 g | Crudo |
| Calabaza | 150 g | Crudo |
| Pan integral | 60 g | Tal cual |
| Avena | 40–45 g | Seco |
| Huevos | 2 unidades, aprox. 100–110 g sin cáscara | Porción |
| Yogur | 120–150 g | Tal cual |
| Proteína en polvo | 15–30 g | Seco |
| Frutos secos | 20 g | Tal cual |
| Aceite de oliva | 10 ml por almuerzo y cena | Tal cual |

Restricciones iniciales del plan de referencia: pescado/atún, palta, quesos, ricota y queso untable. Guardarlas como preferencias editables de la cuenta correspondiente, no como regla global.

El plan limita carne vacuna magra a un máximo de 3 veces por semana. Debe ser configurable.

Agua: 2500 ml/día como valor inicial editable, no recomendación universal. Creatina 5 g/día solo como dato opcional si el usuario confirma indicación profesional; no sugerir suplementos.

## Nutrición
- Valores por 100 g o por porción, con unidad, estado crudo/cocido/seco y fuente.
- No mezclar registros crudos y cocidos.
- Si falta un dato, mostrar “sin datos”; no inventar.
- Objetivos diarios no se calculan arbitrariamente.
- Las equivalencias y planes deben ser versionables.

## Calorías de actividad
- Mostrar siempre que es una estimación.
- Guardar método y entradas utilizadas.
- Método MET aproximado: kcal = MET × 3.5 × peso_kg / 200 × minutos.
- Los MET deben provenir de tabla documentada y editable en código/base de datos.
- Running con distancia: usar un método documentado y consistente basado en distancia y peso cuando corresponda.
- CrossFit es variable: usar estimación prudente/rango cuando el método lo permita y mostrar incertidumbre.
- Si no hay peso reciente confirmado, permitir guardar sin estimación o usar el último peso confirmado indicando su fecha.
- No sumar ni restar gasto de actividad automáticamente al objetivo de alimentación.

## Agua
- Solo `plain_water` suma al contador.
- Validar cantidad > 0 y unidad ml.
- No incluir mate ni otras bebidas en el flujo de agua pura.

## Mediciones
- Guardar método, fecha, valor, unidad y fuente.
- Datos extraídos de PDF quedan `pending_review`.
- No completar ni inferir valores faltantes.
- Separar gráficos por método cuando corresponda.

## Propiedad de datos
- Todo registro personal pertenece a un único `user_id`.
- El servidor obtiene el usuario desde la sesión autenticada, nunca confía en un `user_id` enviado por el cliente.
- Consultas y mutaciones se ejecutan bajo RLS.
- Una relación hija debe heredar y verificar la propiedad del registro padre.


## Productos escaneados y fuentes externas
- El código de barras identifica un producto/presentación, no confirma que el contenido del paquete se haya consumido. La cantidad ingerida siempre la ingresa o confirma el usuario.
- Fuente primaria inicial: Open Food Facts. Consultar por código desde una ruta server-side y solicitar solo los campos necesarios. Identificar claramente la fuente y respetar sus condiciones de uso, atribución y licencia aplicables.
- Normalizar unidades sin perder el valor original ni la base (por 100 g, por 100 ml o por porción). No comparar ni sumar valores con bases incompatibles.
- No convertir automáticamente sal a sodio ni viceversa salvo conversión explícita, documentada y testeada. No inferir alérgenos por ausencia de declaración.
- Distinguir “sin información declarada” de “no contiene”. Ingredientes, alérgenos y nutrientes ausentes se muestran como no disponibles, nunca como cero o libres de alérgenos.
- Cachear respuestas de forma prudente para evitar consultas repetidas; permitir actualizar la ficha desde la fuente. Registrar fecha de última consulta.
- Si falla el proveedor, hay timeout, límite de consultas o producto inexistente, ofrecer reintento limitado, ingreso manual o fotografía de etiquetas. No bloquear el registro manual.
- Los valores obtenidos de la API no se consideran confirmados como consumo hasta que el usuario confirma producto y cantidad.
