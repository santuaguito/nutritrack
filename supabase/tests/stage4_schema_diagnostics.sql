with function_info as (
  select p.oid, p.prosecdef, p.proconfig
  from pg_proc p
  where p.oid = to_regprocedure(
    'public.create_nutrition_plan_version(uuid,date)'
  )
),
checks as (
  select
    'beef limit column'::text as check_name,
    exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'user_preferences'
        and column_name = 'beef_meals_per_week_limit'
        and data_type = 'smallint'
    ) as passed,
    coalesce(
      (
        select data_type
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'user_preferences'
          and column_name = 'beef_meals_per_week_limit'
      ),
      'missing'
    ) as actual,
    'smallint column exists'::text as expected
  union all
  select
    'beef flag nullability',
    exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'nutrition_plan_items'
        and column_name = 'is_beef'
        and is_nullable = 'NO'
    ),
    coalesce(
      (
        select is_nullable
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'nutrition_plan_items'
          and column_name = 'is_beef'
      ),
      'missing'
    ),
    'NO'
  union all
  select
    'beef flag default',
    exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'nutrition_plan_items'
        and column_name = 'is_beef'
        and column_default like 'false%'
    ),
    coalesce(
      (
        select column_default
        from information_schema.columns
        where table_schema = 'public'
          and table_name = 'nutrition_plan_items'
          and column_name = 'is_beef'
      ),
      'missing'
    ),
    'false default'
  union all
  select
    'version RPC exists',
    exists (select 1 from function_info),
    coalesce(
      (
        select oid::regprocedure::text
        from function_info
      ),
      'missing'
    ),
    'public.create_nutrition_plan_version(uuid,date)'
  union all
  select
    'version RPC security',
    coalesce(
      (
        select not prosecdef
        from function_info
      ),
      false
    ),
    coalesce(
      (
        select case when prosecdef then 'SECURITY DEFINER' else 'SECURITY INVOKER' end
        from function_info
      ),
      'missing'
    ),
    'SECURITY INVOKER'
  union all
  select
    'version RPC search_path',
    coalesce(
      (
        select proconfig @> array['search_path=""']::text[]
        from function_info
      ),
      false
    ),
    coalesce(
      (
        select array_to_string(proconfig, ', ')
        from function_info
      ),
      'missing'
    ),
    'search_path=""'
  union all
  select
    'authenticated execute grant',
    coalesce(
      (
        select has_function_privilege('authenticated', oid, 'EXECUTE')
        from function_info
      ),
      false
    ),
    coalesce(
      (
        select has_function_privilege('authenticated', oid, 'EXECUTE')::text
        from function_info
      ),
      'function missing'
    ),
    'true'
  union all
  select
    'anon execute grant',
    coalesce(
      (
        select not has_function_privilege('anon', oid, 'EXECUTE')
        from function_info
      ),
      false
    ),
    coalesce(
      (
        select has_function_privilege('anon', oid, 'EXECUTE')::text
        from function_info
      ),
      'function missing'
    ),
    'false'
  union all
  select
    'owner RLS policies',
    (
      select count(distinct tablename) = 4
      from pg_policies
      where schemaname = 'public'
        and policyname in (
          'user_preferences_owner_all',
          'nutrition_plans_owner_all',
          'nutrition_plan_items_owner_all',
          'daily_targets_owner_all'
        )
    ),
    (
      select count(distinct tablename)::text
      from pg_policies
      where schemaname = 'public'
        and policyname in (
          'user_preferences_owner_all',
          'nutrition_plans_owner_all',
          'nutrition_plan_items_owner_all',
          'daily_targets_owner_all'
        )
    ),
    '4 owner policies'
)
select check_name, passed, actual, expected
from checks
order by check_name;
