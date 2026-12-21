begin;

create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(13);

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
    '33333333-3333-4333-8333-333333333333',
    'authenticated',
    'authenticated',
    'stage4-a@nutritrack.test',
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb
  ),
  (
    '44444444-4444-4444-8444-444444444444',
    'authenticated',
    'authenticated',
    'stage4-b@nutritrack.test',
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb
  );

insert into public.nutrition_plans (
  id,
  user_id,
  name,
  version,
  starts_on
)
values (
  '55555555-5555-4555-8555-555555555555',
  '33333333-3333-4333-8333-333333333333',
  'Stage 4 fixture plan',
  1,
  current_date
);

insert into public.nutrition_plan_items (
  id,
  plan_id,
  weekday,
  meal_type,
  description,
  quantity,
  unit,
  weight_state,
  is_beef
)
values (
  '66666666-6666-4666-8666-666666666666',
  '55555555-5555-4555-8555-555555555555',
  1,
  'lunch',
  'Stage 4 synthetic beef item',
  170,
  'g',
  'cooked',
  true
);

update public.user_preferences
set beef_meals_per_week_limit = 2
where user_id = '33333333-3333-4333-8333-333333333333';

set local role authenticated;
select set_config(
  'request.jwt.claim.sub',
  '33333333-3333-4333-8333-333333333333',
  true
);

select set_config(
  'nutritrack_stage4.tap01',
  is(
    (select count(*)::integer from public.user_preferences),
    1,
    'A reads only their own preferences'
  ),
  true
);

select set_config(
  'nutritrack_stage4.tap02',
  is(
    (
      select beef_meals_per_week_limit
      from public.user_preferences
      where user_id = '33333333-3333-4333-8333-333333333333'
    ),
    2::smallint,
    'A reads their configured beef limit'
  ),
  true
);

select set_config(
  'nutritrack_stage4.tap03',
  is(
    (select count(*)::integer from public.nutrition_plans),
    1,
    'A reads their own plan'
  ),
  true
);

select set_config(
  'nutritrack_stage4.tap04',
  is(
    (select count(*)::integer from public.nutrition_plan_items),
    1,
    'A reads their own plan item'
  ),
  true
);

with changed as (
  update public.user_preferences
  set beef_meals_per_week_limit = 3
  where user_id = '33333333-3333-4333-8333-333333333333'
  returning user_id
)
select set_config(
  'nutritrack_stage4.tap05',
  is(
    (select count(*)::integer from changed),
    1,
    'A can update their own beef limit'
  ),
  true
);

select set_config(
  'nutritrack_stage4.generated_plan_id',
  public.create_nutrition_plan_version(
    '55555555-5555-4555-8555-555555555555',
    current_date + 7
  )::text,
  true
);

select set_config(
  'nutritrack_stage4.tap06',
  is(
    (
      select count(*)::integer
      from public.nutrition_plans p
      where p.id = current_setting(
        'nutritrack_stage4.generated_plan_id'
      )::uuid
        and p.version = 2
        and p.status = 'draft'
    ),
    1,
    'A can create the next draft version'
  ),
  true
);

select set_config(
  'nutritrack_stage4.tap07',
  is(
    (
      select count(*)::integer
      from public.nutrition_plan_items i
      where i.plan_id = current_setting(
        'nutritrack_stage4.generated_plan_id'
      )::uuid
        and i.is_beef
    ),
    1,
    'versioning copies the beef flag'
  ),
  true
);

reset role;
select set_config(
  'request.jwt.claim.sub',
  '44444444-4444-4444-8444-444444444444',
  true
);
set local role authenticated;

select set_config(
  'nutritrack_stage4.tap08',
  is(
    (select count(*)::integer from public.user_preferences),
    1,
    'B reads only their own preferences'
  ),
  true
);

select set_config(
  'nutritrack_stage4.tap09',
  is(
    (
      select count(*)::integer
      from public.user_preferences
      where user_id = '33333333-3333-4333-8333-333333333333'
    ),
    0,
    'B cannot read A preferences'
  ),
  true
);

select set_config(
  'nutritrack_stage4.tap10',
  is(
    (select count(*)::integer from public.nutrition_plans),
    0,
    'B cannot read A plans'
  ),
  true
);

select set_config(
  'nutritrack_stage4.tap11',
  is(
    (select count(*)::integer from public.nutrition_plan_items),
    0,
    'B cannot read A plan items'
  ),
  true
);

select set_config(
  'nutritrack_stage4.tap12',
  throws_ok(
    $$select public.create_nutrition_plan_version(
        '55555555-5555-4555-8555-555555555555',
        current_date + 7
      )$$,
    '42501',
    'Plan not found or inaccessible',
    'B cannot create a version of A plan'
  ),
  true
);

with changed as (
  update public.user_preferences
  set beef_meals_per_week_limit = 0
  where user_id = '33333333-3333-4333-8333-333333333333'
  returning user_id
)
select set_config(
  'nutritrack_stage4.tap13',
  is(
    (select count(*)::integer from changed),
    0,
    'B cannot change A preferences'
  ),
  true
);

reset role;
select
  array[
    current_setting('nutritrack_stage4.tap01'),
    current_setting('nutritrack_stage4.tap02'),
    current_setting('nutritrack_stage4.tap03'),
    current_setting('nutritrack_stage4.tap04'),
    current_setting('nutritrack_stage4.tap05'),
    current_setting('nutritrack_stage4.tap06'),
    current_setting('nutritrack_stage4.tap07'),
    current_setting('nutritrack_stage4.tap08'),
    current_setting('nutritrack_stage4.tap09'),
    current_setting('nutritrack_stage4.tap10'),
    current_setting('nutritrack_stage4.tap11'),
    current_setting('nutritrack_stage4.tap12'),
    current_setting('nutritrack_stage4.tap13')
  ] as assertion_results;

rollback;
