# 4. UX y diseño

## Estilo
- Moderno, claro, sobrio y responsive.
- Mobile-first.
- Formularios simples y accesibles.
- Diferenciar claramente datos confirmados, estimados y pendientes de revisión.
- No usar solo colores para comunicar errores o estados.

## Navegación
Inicio, Alimentación, Mi plan, Actividad, Agua, Mediciones, Estadísticas y Perfil.

## Autenticación
- Pantalla de registro: email, contraseña y confirmación de contraseña.
- Mensaje claro para verificar email.
- Pantalla de confirmación/retorno del enlace.
- Login.
- Solicitud de recuperación y pantalla para establecer contraseña nueva.
- Cerrar sesión.
- Mensajes de error que no revelen si una dirección ajena está registrada.
- No mostrar datos privados hasta tener sesión válida y email verificado.
- Incluir estados de carga y errores.

## Dashboard
Tarjetas independientes para ingesta, macros, actividad estimada, agua pura y última medición. Si no hay objetivo configurado, mostrar “Objetivo no configurado”, no cero.

## Flujos
### Comida manual
Elegir fecha/tipo -> buscar alimento -> cantidad/estado -> ver nutrientes/fuente -> confirmar -> actualizar resumen.

### Comida por foto
Subir foto -> análisis -> revisar alimentos, cantidades, confianza y dudas -> corregir -> confirmar -> calcular con catálogo -> guardar.

### Actividad
Elegir categoría -> formulario específico -> duración/intensidad/métricas -> estimación con método -> guardar. CrossFit ofrece WOD, EMOM, AMRAP, fuerza, halterofilia, gimnasia o mixto.

### Agua
Botones 250/500/750/1000 ml y personalizado -> guardar agua pura -> actualizar progreso. No ofrecer mate ni otras bebidas.

### Mediciones
Carga manual o PDF -> mostrar borrador -> revisar cada valor/método -> confirmar.

## Resumen semanal para el nutricionista
Agregar una sección “Informe semanal” con:
- Selector de semana/rango de fechas.
- Vista previa antes de exportar.
- Resumen de ingesta por día y por tipo de comida.
- Totales/promedios de nutrientes cuando los datos lo permitan.
- Agua pura: litros por día, total de la semana y promedio por día.
- Días sin registros claramente señalados.
- Botón para descargar PDF y opción CSV.
- Fecha de generación y rango informado.
- Aviso de que el informe refleja datos registrados por el usuario y no constituye una evaluación médica.

El informe debe ser privado: solo el usuario dueño puede generarlo o descargarlo. No compartir automáticamente ni crear enlaces públicos permanentes.

## Accesibilidad
Etiquetas visibles, teclado, foco, contraste, textos de error asociados y controles con nombres accesibles.


## Identidad visual: amigable, distintiva y no genérica

### Objetivo de diseño

NutriTrack debe sentirse como un compañero cotidiano de bienestar: cercano, claro, optimista y confiable. Tiene que ser visualmente reconocible y tener personalidad propia, sin parecer una plantilla de dashboard generada por IA ni una copia de otras apps de nutrición.

No alcanza con cambiar colores de una plantilla. La identidad debe surgir de la combinación de composición, tipografía, jerarquía, lenguaje visual, componentes, ilustraciones/íconos, visualización de datos y microinteracciones.

### Principios obligatorios

- Diseñar una identidad visual propia antes de construir las pantallas principales. Definir una pequeña guía de diseño con paleta, tipografías, escala de espacios, radios, sombras, bordes, iconografía, estados y componentes.
- Priorizar calidez y claridad: superficies suaves, contraste legible, espacios generosos y jerarquía visual simple. Evitar una interfaz fría, clínica o excesivamente corporativa.
- Elegir una paleta distintiva y coherente. No recurrir automáticamente al degradado violeta/azul, fondos negros con brillos, neón, glassmorphism excesivo ni al típico fondo blanco con tarjetas idénticas.
- Usar color con propósito: diferenciar alimentación, hidratación, actividad y progreso sin convertir cada bloque en un arcoíris. Verificar contraste y accesibilidad.
- Dar personalidad a los datos: gráficos y progresos deben ser fáciles de leer, cálidos y visualmente consistentes. No usar gráficos decorativos que no aporten información.
- Usar iconos de una misma familia y estilo. No mezclar emojis aleatorios, iconos outline y pictogramas de estilos distintos.
- Incorporar ilustraciones o recursos gráficos originales y discretos cuando ayuden a explicar o humanizar la experiencia. No usar imágenes de stock genéricas como decoración.
- Escribir microcopy en español natural, cercano y respetuoso. Evitar tono infantil, juicioso, médico o culpabilizador. No etiquetar alimentos como “buenos” o “malos”.
- Diseñar estados vacíos, carga, error, éxito y primer uso con el mismo cuidado que las pantallas con datos. Los estados vacíos deben orientar al usuario con una acción concreta.
- Mantener una experiencia responsive excelente, especialmente en móvil. No reducir simplemente la versión desktop: adaptar navegación, jerarquía, controles y visualizaciones al uso con una mano.
- Mantener accesibilidad: contraste suficiente, tamaños legibles, foco visible, navegación por teclado, etiquetas accesibles y no depender solo del color.

### Evitar expresamente el aspecto de “app hecha por IA”

No utilizar sin justificación:
- El patrón repetido de encabezado genérico + cuatro tarjetas estadísticas iguales + gráfico estándar + lista de actividad.
- Gradientes llamativos aplicados a botones, fondos y tarjetas solo para que parezca moderno.
- Exceso de tarjetas flotantes, bordes redondeados exagerados, sombras difusas y efectos de vidrio.
- Emojis como sistema principal de iconografía.
- Textos de relleno, métricas inventadas, gráficos ficticios o números de ejemplo presentados como datos reales.
- Copiar literalmente la estructura visual de competidores, templates, dashboards SaaS o diseños de referencia.

### Dirección creativa y entregables de la etapa visual

Antes de implementar el dashboard:
1. Revisar el producto, usuarios y tareas principales para que el diseño responda a necesidades reales.
2. Proponer una dirección visual propia y justificar brevemente las decisiones.
3. Definir tokens reutilizables (colores, tipografía, espaciado, radios, elevación, estados y breakpoints) y componentes base.
4. Crear una pantalla representativa de inicio/dashboard y validar su personalidad antes de replicar el sistema al resto de las secciones.
5. Implementar el resto de las pantallas con consistencia, sin forzar que todas tengan la misma composición.
6. Revisar capturas reales de la aplicación en móvil y desktop, corregir desbordes, jerarquía, densidad, contraste y consistencia.

Codex debe tomar decisiones visuales concretas sin detenerse a pedir aprobación por cada color o componente. Si hay varias direcciones viables, elegir una y documentar la decisión. Solo debe preguntar si falta una definición de marca o una preferencia que cambie sustancialmente el producto.

### Criterios de aceptación visual

- La interfaz tiene una identidad reconocible y consistente, no parece una plantilla genérica.
- El dashboard prioriza las acciones cotidianas y no solo muestra métricas.
- Las secciones de alimentación, agua, actividad e informes tienen personalidad coherente y jerarquía adecuada a su contenido.
- La versión móvil está diseñada y comprobada en un viewport estrecho; no presenta scroll horizontal accidental ni controles difíciles de usar.
- Se revisaron capturas de al menos dashboard, registro de comida, hidratación e informe semanal en móvil y desktop.
- Los estados vacíos, errores, carga y confirmación están diseñados y no son mensajes improvisados.
- No hay datos ficticios presentados como información del usuario.
- Los componentes respetan accesibilidad y contraste.

