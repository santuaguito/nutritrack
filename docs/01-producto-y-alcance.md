# 1. Producto y alcance

## Visión

Aplicación web responsive, mobile-first y multiusuario para registrar y analizar alimentación, plan nutricional, actividad física, agua pura y mediciones corporales. Inicialmente puede ser usada por un grupo pequeño de testers, cada uno con una cuenta independiente.

## Módulos
1. Registro, autenticación y perfil de usuario.
2. Dashboard.
3. Alimentación: carga manual y análisis asistido por fotografía.
4. Mi plan: plan semanal, porciones, restricciones y objetivos configurables.
5. Actividad física: running, gimnasio/musculación, CrossFit y otras actividades.
6. Agua: registro exclusivo de agua pura.
7. Mediciones: carga manual e importación de PDF.
8. Estadísticas e historial.
9. Resumen semanal exportable para compartir con el nutricionista.

## Resumen semanal para el nutricionista
- Permitir elegir una semana o rango de fechas.
- Generar un informe legible en PDF y una exportación CSV opcional.
- Incluir alimentos y cantidades registradas por día y por comida.
- Mostrar totales y promedios diarios de calorías y macros únicamente cuando existan datos nutricionales suficientes y objetivos configurados.
- Mostrar agua pura en litros por día, total semanal y promedio diario. Excluir mate y cualquier otra bebida.
- Indicar días sin registros y datos incompletos; no asumir que ausencia de registro equivale a ayuno o consumo cero.
- Diferenciar alimentos confirmados por el usuario de estimaciones pendientes/no confirmadas. No incluir estimaciones de IA como consumos definitivos.
- Incluir rango de fechas, fecha de generación y zona horaria.
- Permitir descargar el informe y compartirlo voluntariamente. No enviar automáticamente datos al nutricionista.
- El informe debe ser descriptivo, sin diagnóstico, prescripción ni juicio sobre el cumplimiento del plan.

## Multiusuario y testers
- Registro público habilitable mediante configuración.
- Cada persona se registra con email y contraseña.
- Verificación de email obligatoria antes de usar las secciones privadas.
- Perfil propio creado al registrarse.
- Login, logout y recuperación de contraseña.
- Una cuenta solo puede acceder a sus propios datos.
- No existe un perfil administrador que pueda consultar datos privados de otros usuarios en el MVP.
- Los datos de prueba de una cuenta deben permanecer separados de los demás.
- El entorno de desarrollo/staging debe permitir probar el registro con cuentas diferentes.
- Nunca compartir usuarios ni credenciales de prueba reales entre testers.

## Alimentación
- Registrar desayuno, almuerzo, merienda, cena y colaciones.
- Añadir alimentos desde catálogo, indicando cantidad, unidad y estado del peso: crudo, cocido o seco.
- Calcular calorías, proteínas, carbohidratos, grasas y fibra desde registros nutricionales identificados.
- Editar y eliminar registros propios.
- Comparar ingesta con objetivos diarios configurados y con las porciones del plan.
- Mostrar fuente del dato nutricional cuando esté disponible.

## Escaneo de productos por código de barras
- Permitir abrir la cámara desde “Agregar alimento” y escanear códigos EAN-13/EAN-8 y UPC-A/UPC-E cuando el lector/dispositivo los soporte.
- Resolver el código en el servidor consultando primero Open Food Facts. No llamar al proveedor directamente desde el navegador.
- Mostrar nombre, marca, imagen si existe, tamaño de porción, ingredientes, aditivos, alérgenos y nutrientes disponibles (energía, proteínas, carbohidratos, grasas, grasas saturadas, azúcares, fibra y sal/sodio). Mostrar unidades y base de cálculo tal como informa la fuente.
- Mostrar fuente, fecha de consulta y campos faltantes. Los datos externos son informativos y pueden estar incompletos, desactualizados o ser aportados por la comunidad.
- Antes de guardar una comida, el usuario debe revisar producto, porción y cantidad consumida y confirmar. No registrar automáticamente el contenido completo del envase como consumido.
- Si el código no existe o la respuesta no contiene datos nutricionales suficientes, ofrecer búsqueda manual y captura de fotos de ingredientes/tabla nutricional para extracción asistida por IA. La extracción queda pendiente de revisión; no completar datos ilegibles ni inventar valores.
- Permitir corregir un dato para el registro propio sin modificar silenciosamente el dato de origen externo. Guardar snapshot de los nutrientes usados en cada comida.
- Si no hay cámara/permisos, permitir ingresar el código manualmente.

## Fotografía e IA
- La IA propone alimentos visibles, ingredientes probables y cantidades aproximadas.
- Debe expresar incertidumbre; no afirmar peso exacto, ingredientes ocultos, aceite o cocción no observables.
- El usuario confirma o corrige antes de guardar.
- No guardar análisis como ingesta definitiva sin confirmación.
- Los nutrientes finales proceden de la base nutricional, no de números inventados por el modelo visual.
- La foto y el resultado quedan privados para el usuario propietario.

## Plan nutricional
- Crear, editar, versionar y archivar planes.
- Cargar el plan de referencia inicial del usuario, pero hacerlo editable.
- Configurar objetivos de calorías y macros solo si el usuario/profesional los ingresa o confirma.
- Restricciones alimentarias configurables por usuario.
- No imponer el plan de una persona a los demás usuarios.

## Actividad física
Categorías iniciales:
- Running.
- Gimnasio / musculación.
- CrossFit.
- Caminata.
- Ciclismo / bicicleta fija.
- Natación.
- Fútbol.
- Tenis.
- Otra actividad personalizable.

Campos comunes: fecha/hora, tipo, duración, intensidad, calorías estimadas, método de cálculo y notas.

Campos específicos:
- Running: distancia, ritmo y elevación opcional.
- Gimnasio: tipo de sesión y grupos musculares; ejercicios, series, repeticiones y cargas como ampliación.
- CrossFit: WOD, EMOM, AMRAP, fuerza, halterofilia, gimnasia o mixto; duración, intensidad y observaciones. Rondas, repeticiones y cargas opcionales.
- Ciclismo: distancia y velocidad.
- Otras: métricas opcionales.

El gasto es una estimación, no una medición clínica. Mostrarlo separado de la ingesta; no generar calorías netas ni descontar automáticamente ejercicio de objetivos de comida.

## Hidratación
- Registrar solo agua pura.
- Accesos rápidos: 250, 500, 750 y 1000 ml, más cantidad personalizada.
- Fecha y hora de cada registro.
- Objetivo configurable por usuario.
- El plan de referencia indica 2500 ml/día, pero es solo un valor inicial editable.
- Mate, café, té, jugos y otras bebidas no suman al contador de agua pura.

## Mediciones
- Carga manual y mediante PDF.
- Peso, porcentaje graso, masa muscular, masa adiposa, cintura, cadera, perímetros, pliegues y campos extensibles.
- Guardar fecha, valor, unidad, método y fuente.
- PDF extraído queda como borrador y requiere confirmación.
- No comparar automáticamente métodos diferentes como equivalentes.

## Fuera del MVP
- Diagnóstico médico o prescripción nutricional.
- Cambios autónomos del plan por IA.
- Integración Garmin/Apple Health.
- Comunidad, retos o rankings.
- Rutinas generadas automáticamente.
