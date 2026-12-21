begin;

create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(50);

insert into auth.users (
  id,
  aud,
  role,
  email,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data
)
values
  (
    '11111111-1111-4111-8111-111111111111',
    'authenticated',
    'authenticated',
    'rls-a@nutritrack.test',
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'authenticated',
    'authenticated',
    'rls-b@nutritrack.test',
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb
  );

insert into public.foods (
  id,
  owner_user_id,
  name,
  basis_quantity,
  basis_unit,
  weight_state,
  source_name
)
values (
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  '11111111-1111-4111-8111-111111111111',
  'RLS fixture food',
  1,
  'fixture',
  'portion',
  'test fixture'
);

insert into public.nutrition_plans (
  id,
  user_id,
  name,
  starts_on
)
values (
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  '11111111-1111-4111-8111-111111111111',
  'RLS fixture plan',
  current_date
);

insert into public.nutrition_plan_items (
  id,
  plan_id,
  weekday,
  meal_type,
  food_id,
  quantity,
  unit,
  weight_state
)
values (
  'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  1,
  'lunch',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  1,
  'fixture',
  'portion'
);

insert into public.daily_targets (id, user_id, effective_from, source)
values (
  'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
  '11111111-1111-4111-8111-111111111111',
  current_date,
  'test fixture'
);

insert into public.meals (id, user_id, meal_type)
values (
  'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
  '11111111-1111-4111-8111-111111111111',
  'snack'
);

insert into public.meal_items (
  id,
  meal_id,
  food_id,
  food_name_snapshot,
  quantity_unit,
  weight_state,
  nutrition_source
)
values (
  'ffffffff-ffff-4fff-8fff-ffffffffffff',
  'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  'RLS fixture food',
  'fixture',
  'portion',
  'test fixture'
);

insert into public.food_photo_analyses (
  id,
  user_id,
  storage_path,
  provider
)
values (
  '12121212-1212-4212-8212-121212121212',
  '11111111-1111-4111-8111-111111111111',
  '11111111-1111-4111-8111-111111111111/photo.jpg',
  'test fixture'
);

insert into public.body_measurements (
  id,
  user_id,
  measured_at,
  measurement_type,
  value,
  unit,
  method,
  source
)
values (
  '13131313-1313-4313-8313-131313131313',
  '11111111-1111-4111-8111-111111111111',
  now(),
  'fixture',
  1,
  'fixture',
  'fixture',
  'test fixture'
);

insert into public.documents (id, user_id, storage_path, document_type)
values (
  '14141414-1414-4414-8414-141414141414',
  '11111111-1111-4111-8111-111111111111',
  '11111111-1111-4111-8111-111111111111/document.pdf',
  'test fixture'
);

insert into public.activities (
  id,
  user_id,
  activity_type,
  started_at,
  duration_minutes,
  intensity
)
values (
  '15151515-1515-4515-8515-151515151515',
  '11111111-1111-4111-8111-111111111111',
  'running',
  now(),
  1,
  'fixture'
);

insert into public.activity_metrics (
  id,
  activity_id,
  metric_type,
  value,
  unit
)
values (
  '16161616-1616-4616-8616-161616161616',
  '15151515-1515-4515-8515-151515151515',
  'fixture',
  1,
  'fixture'
);

insert into public.water_logs (id, user_id, amount_ml)
values (
  '17171717-1717-4717-8717-171717171717',
  '11111111-1111-4111-8111-111111111111',
  1
);

insert into storage.objects (id, bucket_id, name)
values (
  '18181818-1818-4818-8818-181818181818',
  'nutritrack-documents',
  '11111111-1111-4111-8111-111111111111/fixture.pdf'
);

select is(
  (
    select count(*)::integer
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'r'
      and c.relname = any (array[
        'profiles',
        'user_preferences',
        'nutrition_plans',
        'nutrition_plan_items',
        'daily_targets',
        'foods',
        'meals',
        'meal_items',
        'food_photo_analyses',
        'body_measurements',
        'documents',
        'activities',
        'activity_metrics',
        'water_logs'
      ])
  ),
  14,
  'all private tables exist'
);

select ok(
  not exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind = 'r'
      and c.relname = any (array[
        'profiles',
        'user_preferences',
        'nutrition_plans',
        'nutrition_plan_items',
        'daily_targets',
        'foods',
        'meals',
        'meal_items',
        'food_photo_analyses',
        'body_measurements',
        'documents',
        'activities',
        'activity_metrics',
        'water_logs'
      ])
      and not c.relrowsecurity
  ),
  'RLS is enabled on every private table'
);

select is(
  (
    select count(distinct tablename)::integer
    from pg_policies
    where schemaname = 'public'
      and tablename = any (array[
        'profiles',
        'user_preferences',
        'nutrition_plans',
        'nutrition_plan_items',
        'daily_targets',
        'foods',
        'meals',
        'meal_items',
        'food_photo_analyses',
        'body_measurements',
        'documents',
        'activities',
        'activity_metrics',
        'water_logs'
      ])
  ),
  14,
  'every private table has an RLS policy'
);

select ok(
  coalesce(
    (
      select count(*) = 2 and bool_and(not public)
      from storage.buckets
      where id in ('nutritrack-food-photos', 'nutritrack-documents')
    ),
    false
  ),
  'both NutriTrack Storage buckets exist and are private'
);

select is(
  (
    select count(*)::integer
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname like 'nutritrack_storage_%_own'
  ),
  4,
  'Storage has SELECT, INSERT, UPDATE, and DELETE ownership policies'
);

select ok(
  not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname like 'nutritrack_storage_%_own'
      and (
        not (roles @> array['authenticated']::name[])
        or concat_ws(' ', qual, with_check) not like '%foldername%'
      )
  ),
  'Storage policies restrict access to the authenticated user folder'
);

select is(
  (select count(*)::integer from public.profiles
   where id = '11111111-1111-4111-8111-111111111111'),
  1,
  'signup trigger creates user A profile'
);
select is(
  (select count(*)::integer from public.profiles
   where id = '22222222-2222-4222-8222-222222222222'),
  1,
  'signup trigger creates user B profile'
);
select is(
  (select water_goal_ml from public.user_preferences
   where user_id = '11111111-1111-4111-8111-111111111111'),
  2500,
  'signup trigger creates preferences with the documented default'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-4111-8111-111111111111', true);

select is((select count(*)::integer from public.profiles), 1, 'A reads own profile');
select is((select count(*)::integer from public.user_preferences), 1, 'A reads own preferences');
select is((select count(*)::integer from public.nutrition_plans), 1, 'A reads own plan');
select is((select count(*)::integer from public.nutrition_plan_items), 1, 'A reads own plan items');
select is((select count(*)::integer from public.meals), 1, 'A reads own meal');
select is((select count(*)::integer from public.meal_items), 1, 'A reads own meal items');
select is((select count(*)::integer from public.activities), 1, 'A reads own activity');
select is((select count(*)::integer from public.activity_metrics), 1, 'A reads own activity metrics');
select is((select count(*)::integer from public.daily_targets), 1, 'A reads own daily targets');
select is((select count(*)::integer from public.water_logs), 1, 'A reads own water logs');
select is((select count(*)::integer from public.body_measurements), 1, 'A reads own measurements');
select is((select count(*)::integer from public.documents), 1, 'A reads own documents');
select is((select count(*)::integer from public.food_photo_analyses), 1, 'A reads own photo analyses');
select is(
  (select count(*)::integer from storage.objects
   where bucket_id = 'nutritrack-documents'),
  1,
  'A reads own Storage object metadata'
);
with inserted as (
  insert into public.meals (user_id, meal_type)
  values ('11111111-1111-4111-8111-111111111111', 'snack')
  returning id
)
select is(
  (select count(*)::integer from inserted),
  1,
  'A creates a meal owned by A'
);

reset role;
select set_config('request.jwt.claim.sub', '22222222-2222-4222-8222-222222222222', true);
set local role authenticated;

select is((select count(*)::integer from public.profiles), 1, 'B reads own profile');
select is(
  (select count(*)::integer from public.profiles
   where id = '11111111-1111-4111-8111-111111111111'),
  0,
  'B cannot read A profile'
);
select is((select count(*)::integer from public.user_preferences), 1, 'B reads own preferences');
select is(
  (select count(*)::integer from public.user_preferences
   where user_id = '11111111-1111-4111-8111-111111111111'),
  0,
  'B cannot read A preferences'
);
select is((select count(*)::integer from public.meals), 0, 'B cannot list A meals');
select is(
  (select count(*)::integer from public.meals
   where id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'),
  0,
  'B cannot read A meal by ID'
);
with changed as (
  update public.meals
  set notes = 'unauthorized'
  where id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'
  returning id
)
select is(
  (select count(*)::integer from changed),
  0,
  'B cannot update A meal'
);
with removed as (
  delete from public.meals
  where id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'
  returning id
)
select is(
  (select count(*)::integer from removed),
  0,
  'B cannot delete A meal'
);
select throws_ok(
  $$insert into public.meals (user_id, meal_type)
    values ('11111111-1111-4111-8111-111111111111', 'snack')$$,
  '42501',
  'new row violates row-level security policy for table "meals"',
  'B cannot spoof user_id when creating a meal'
);
select is((select count(*)::integer from public.meal_items), 0, 'B cannot read A meal items');
select throws_ok(
  $$insert into public.meal_items (
      meal_id, food_name_snapshot, quantity_unit, weight_state
    ) values (
      'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', 'fixture', 'fixture', 'portion'
    )$$,
  '42501',
  'new row violates row-level security policy for table "meal_items"',
  'B cannot add an item to A meal'
);
select is((select count(*)::integer from public.foods), 0, 'B cannot read A private foods');
select is((select count(*)::integer from public.nutrition_plans), 0, 'B cannot read A plans');
select throws_ok(
  $$insert into public.nutrition_plan_items (
      plan_id, weekday, meal_type, description, quantity, unit, weight_state
    ) values (
      'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 1, 'lunch', 'fixture', 1, 'fixture', 'portion'
    )$$,
  '42501',
  'new row violates row-level security policy for table "nutrition_plan_items"',
  'B cannot add an item to A plan'
);
select is((select count(*)::integer from public.activities), 0, 'B cannot read A activities');
select throws_ok(
  $$insert into public.activity_metrics (activity_id, metric_type, value, unit)
    values ('15151515-1515-4515-8515-151515151515', 'fixture', 1, 'fixture')$$,
  '42501',
  'new row violates row-level security policy for table "activity_metrics"',
  'B cannot add a metric to A activity'
);
select is((select count(*)::integer from public.daily_targets), 0, 'B cannot read A daily targets');
select is((select count(*)::integer from public.water_logs), 0, 'B cannot read A water logs');
select is((select count(*)::integer from public.body_measurements), 0, 'B cannot read A measurements');
select is((select count(*)::integer from public.documents), 0, 'B cannot read A documents');
select is((select count(*)::integer from public.food_photo_analyses), 0, 'B cannot read A photo analyses');
select is(
  (select count(*)::integer from storage.objects
   where bucket_id = 'nutritrack-documents'),
  0,
  'B cannot read A Storage object metadata'
);
with inserted as (
  insert into public.meals (user_id, meal_type)
  values ('22222222-2222-4222-8222-222222222222', 'snack')
  returning id
)
select is(
  (select count(*)::integer from inserted),
  1,
  'B creates a meal owned by B'
);
select is((select count(*)::integer from public.meals), 1, 'B reads own meal');

select ok(
  not has_table_privilege('anon', 'public.meals', 'SELECT'),
  'anonymous role has no SELECT grant on private meals'
);
reset role;
set local role anon;
select throws_ok(
  $$select * from public.meals$$,
  '42501',
  'permission denied for table meals',
  'anonymous role cannot query private meals'
);

reset role;
select * from finish(true);
select 'pgTAP passed: 50 assertions' as result;
rollback;
