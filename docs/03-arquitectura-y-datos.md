# 3. Arquitectura y modelo de datos

## Stack sugerido
- Next.js App Router + TypeScript.
- Supabase: PostgreSQL, Auth y Storage privado.
- Zod, React Hook Form.
- Vitest y Testing Library.
- Playwright para E2E.
- Recharts.
- Vercel.

Inspeccionar el repositorio y versiones existentes antes de instalar o actualizar dependencias. No hacer upgrades mayores innecesarios.

## Capas
- UI: páginas, componentes y formularios.
- Aplicación: casos de uso/servicios.
- Dominio: validaciones y cálculos puros.
- Infraestructura: Supabase, Storage, IA y fuentes nutricionales.
- Integraciones externas solo desde servidor.

## Entidades/tablas
Todas las tablas privadas deben tener `user_id` directo o una relación de propiedad validada.

- `profiles`: id UUID igual a `auth.users.id`, display_name, timezone, timestamps.
- `user_preferences`: user_id, dietary_exclusions JSONB, units, water_goal_ml.
- `nutrition_plans`: id, user_id, name, version, starts_on, ends_on, status.
- `nutrition_plan_items`: id, plan_id, weekday, meal_type, food_id nullable, description, quantity, unit, weight_state.
- `daily_targets`: id, user_id, effective_from, calories_kcal nullable, protein_g, carbs_g, fat_g, fiber_g, source, confirmed_at.
- `foods`: id, owner_user_id nullable (null para catálogo compartido importado; user UUID para alimento privado), barcode nullable, name, brand, image_url nullable, ingredients_text nullable, allergens_text nullable, additives_text nullable, basis_quantity, basis_unit, calories_kcal, protein_g, carbs_g, fat_g, saturated_fat_g nullable, sugars_g nullable, fiber_g nullable, salt_g nullable, sodium_mg nullable, weight_state, source_name, source_reference, source_updated_at nullable, fetched_at nullable, country.
- `meals`: id, user_id, consumed_at, meal_type, notes.
- `meal_items`: id, meal_id, food_id nullable, food_name_snapshot, quantity_g nullable, quantity_unit, weight_state, preparation, nutrient snapshots, nutrition_source, confirmed_by_user.
- `food_photo_analyses`: id, user_id, storage_path, provider, raw_result JSONB, confidence, status, reviewed_at.
- `food_lookup_logs` (opcional, solo metadatos): id, user_id, barcode, provider, lookup_status, created_at; no almacenar tokens ni datos personales del proveedor.
- `body_measurements`: id, user_id, measured_at, measurement_type, value, unit, method, source, status, notes.
- `documents`: id, user_id, storage_path, document_type, uploaded_at, extraction_status, extracted_data JSONB.
- `activities`: id, user_id, activity_type, started_at, duration_minutes, intensity, session_type nullable, calories_estimated nullable, calorie_method nullable, calorie_confidence nullable, notes.
- `activity_metrics`: id, activity_id, metric_type, value, unit.
- `activity_exercises` (futuro): id, activity_id, exercise_name, sets, reps, weight_kg, notes.
- `water_logs`: id, user_id, consumed_at, amount_ml, beverage_type restringido a `plain_water`.

## Integración de código de barras
- Implementar un adaptador `FoodProductProvider` en servidor para desacoplar Open Food Facts y permitir otro proveedor en el futuro.
- Endpoint autenticado, por ejemplo `POST /api/foods/barcode`, validado con Zod. El servidor obtiene el `user_id` de la sesión; nunca acepta propiedad del cliente.
- Lector de cámara en cliente solo decodifica el número; validar longitud/formato y permitir entrada manual. No subir imágenes de cámara si solo se necesita leer el código.
- Consultar Open Food Facts desde servidor, con User-Agent identificable, timeout, manejo de errores y rate limit. Solicitar campos explícitos; no depender de la respuesta completa. No exponer secretos ni credenciales en frontend.
- Normalizar respuesta conservando `source_reference`, `source_name`, `fetched_at`, unidades originales y valores nulos. La ausencia de campo no equivale a cero.
- Catálogo externo compartido: lectura pública solo de fichas normalizadas aprobadas/importadas; escritura y actualización únicamente desde backend confiable. Alimentos personalizados permanecen privados y con RLS por `owner_user_id`. Si el diseño no permite RLS seguro para ambos casos, separar catálogo global y alimentos privados en tablas distintas.
- Evitar guardar la foto del producto para el escaneo normal. Si se fotografían ingredientes/tabla, guardar en Storage privado con `user_id` y política RLS equivalente.
- Aplicar términos, atribución y obligaciones de licencia de Open Food Facts antes de publicar; documentar atribución en la interfaz/ sección de fuentes.

## Reglas de datos
- UUID, timestamps con zona horaria e índices por `user_id` + fecha.
- Migraciones SQL versionadas.
- RLS activado en cada tabla expuesta.
- Políticas SELECT/INSERT/UPDATE/DELETE por dueño.
- En tablas hijas, validar propiedad a través del padre (por ejemplo `meal_items` -> `meals`, `activity_metrics` -> `activities`, plan items -> plan).
- Buckets privados para fotos y PDF con políticas equivalentes.
- Nunca exponer `service_role` ni secretos al cliente.
- Crear perfiles mediante trigger seguro o función server-side idempotente vinculada a `auth.users`.
- No habilitar acceso a datos de otro usuario por ser tester o por conocer su UUID.

## Informes semanales
- Generar los datos del informe en servidor consultando exclusivamente registros del usuario autenticado.
- PDF como formato principal para entregar al nutricionista; CSV opcional para análisis.
- No persistir copias duplicadas del informe salvo que exista una necesidad clara.
- Si se guardan informes generados, asociarlos al `user_id` y usar Storage privado.
- Incluir zona horaria, fechas, unidades y fecha de generación.
- Los datos faltantes deben quedar identificados como “sin registro” o “no disponible”.
- Agregar pruebas que comprueben que el informe de A nunca contiene registros de B.

## Cálculos
Implementar funciones puras testeables para nutrientes, MET, running y agregación de agua. No mezclar lógica de cálculo en componentes visuales.
