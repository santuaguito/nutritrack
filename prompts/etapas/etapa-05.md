# ETAPA 5 — Catálogo nutricional y registro manual

Objetivo: registrar comidas y calcular nutrientes desde datos trazables.

Tareas:
1. Crear catálogo inicial de alimentos con fuente y estado crudo/cocido/seco.
2. Implementar búsqueda de alimentos.
3. Registrar desayuno, almuerzo, merienda, cena y colaciones.
4. Permitir cantidad, unidad, preparación y estado del peso.
5. Calcular calorías, proteínas, carbohidratos, grasas y fibra mediante funciones puras.
6. Guardar snapshots de valores y fuente para que cambios futuros del catálogo no alteren registros históricos.
7. Permitir editar/eliminar comidas propias.
8. Implementar escaneo de código de barras EAN/UPC con lector compatible con web móvil; permitir ingreso manual del número como fallback.
9. Crear adaptador server-side para consultar Open Food Facts por código. Solicitar campos necesarios y normalizar producto, marca, ingredientes, alérgenos, aditivos, nutrientes, unidades, base de cálculo, referencia y fecha de consulta.
10. Mostrar ficha del producto con fuente y datos faltantes; nunca interpretar un campo ausente como cero o como ausencia de alérgenos.
11. Exigir confirmación del usuario de producto, porción y cantidad realmente consumida antes de crear `meal_item`. Guardar snapshot nutricional y referencia de origen.
12. Si no se encuentra el producto o el proveedor falla, ofrecer reintento limitado, búsqueda/carga manual y foto de tabla nutricional e ingredientes para extracción IA revisable. No inventar información ilegible.
13. Implementar timeout, rate limit, cache prudente, logs sin datos sensibles y manejo de errores. Revisar atribución/licencia y términos de Open Food Facts.

Dependencias: validar compatibilidad de librería lectora con el framework y navegadores móviles existentes antes de instalar. No elegir una librería sin inspeccionar el proyecto.

Pruebas: cálculo con casos conocidos, límites y datos faltantes; formularios; integración de propiedad; E2E de registrar/editar/eliminar comida. Para código de barras, probar EAN/UPC válido e inválido, producto encontrado/no encontrado, respuesta parcial, timeout, rate limit, normalización por 100 g/100 ml/porción, null distinto de cero, confirmación antes de guardar, fallback manual/foto y aislamiento entre dos usuarios. Ejecutar batería completa tras cada cambio.

Aceptación: no hay valores inventados; si no existe fuente, informar dato faltante. El escaneo nunca registra consumo sin confirmación de cantidad y todos los registros conservan su fuente.
