# Identidad visual de NutriTrack

## Dirección

Una compañía cotidiana y serena, no una pantalla clínica ni un tablero de métricas. La composición prioriza orientación y acciones, y no presenta registros ficticios. El motivo gráfico de una hoja que crece junto a un sol tenue alude a un proceso personal sin prometer resultados.

## Tokens

| Uso | Token | Valor |
|---|---|---|
| Texto principal | `--ink` | `#263A33` |
| Texto secundario | `--ink-soft` | `#586A61` |
| Fondo | `--canvas` | `#F7F6F0` |
| Superficie | `--paper` | `#FFFEFA` |
| Verde principal | `--sage-deep` | `#456B55` |
| Verde oscuro/acción | `--sage-dark` | `#315440` |
| Arcilla de acento | `--clay` | `#D88868` |
| Sol | `--sun` | `#F0C982` |
| Borde | `--line` | `#E5E6DC` |
| Foco accesible | `--focus` | `#94613D` |

La tipografía de interfaz usa una pila sans del sistema; los encabezados usan Georgia para una voz editorial más cálida. La familia de iconos es Lucide, con trazos consistentes. El espaciado usa incrementos de 4–8 px; las superficies usan radios de 13–30 px y elevación suave, no sombras decorativas repetidas.

## Componentes y responsive

- Navegación lateral completa en escritorio y barra inferior de cinco accesos en móvil, con las secciones restantes agrupadas en “Más”.
- Superficies marfil y verde salvia; arcilla y amarillo se reservan para acentos.
- Estados vacíos y páginas aún no habilitadas explicitan que no hay datos, sin mostrar métricas de ejemplo.
- El foco por teclado es visible, los iconos decorativos se ocultan a tecnologías de asistencia y la navegación expresa la página actual.
- Breakpoint móvil principal: 680 px; se adapta la jerarquía y navegación, no solo el ancho de las columnas.

## Primera pantalla

El inicio prioriza orientación y acceso a secciones, no estadísticas sin datos. La ilustración botánica es CSS original y decorativa; no requiere servicios ni imágenes externas. Los tokens y estilos están centralizados en `src/app/globals.css`.
