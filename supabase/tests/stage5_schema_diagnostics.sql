with lookup_function as (
  select p.oid, p.prosecdef, p.proconfig
  from pg_proc p
  where p.oid = to_regprocedure('public.claim_food_lookup()')
), checks as (
  select
    'meal_items generic quantity'::text as check_name,
    exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'meal_items'
        and column_name = 'quantity' and data_type = 'numeric'
    ) as passed,
    coalesce((select data_type from information_schema.columns where table_schema = 'public' and table_name = 'meal_items' and column_name = 'quantity'), 'missing') as actual,
    'numeric column named quantity'::text as expected
  union all
  select 'legacy meal_items quantity_g removed',
    not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'meal_items' and column_name = 'quantity_g'),
    coalesce((select data_type from information_schema.columns where table_schema = 'public' and table_name = 'meal_items' and column_name = 'quantity_g'), 'missing'),
    'column absent'
  union all
  select 'unique owner barcode constraint',
    exists (select 1 from pg_constraint where conrelid = 'public.foods'::regclass and conname = 'foods_owner_barcode_unique' and contype = 'u'),
    coalesce((select contype::text from pg_constraint where conrelid = 'public.foods'::regclass and conname = 'foods_owner_barcode_unique'), 'missing'),
    'unique constraint'
  union all
  select 'foods row level security',
    (select relrowsecurity from pg_class where oid = 'public.foods'::regclass),
    (select relrowsecurity::text from pg_class where oid = 'public.foods'::regclass),
    'true'
  union all
  select 'shared-or-owner food read policy',
    exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'foods' and policyname = 'foods_read_shared_or_own'),
    coalesce((select policyname from pg_policies where schemaname = 'public' and tablename = 'foods' and policyname = 'foods_read_shared_or_own'), 'missing'),
    'foods_read_shared_or_own'
  union all
  select 'owner-only food write policy',
    exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'foods' and policyname = 'foods_manage_own' and cmd = 'ALL'),
    coalesce((select cmd from pg_policies where schemaname = 'public' and tablename = 'foods' and policyname = 'foods_manage_own'), 'missing'),
    'ALL'
  union all
  select 'lookup log RLS enabled',
    (select relrowsecurity from pg_class where oid = 'public.food_lookup_logs'::regclass),
    (select relrowsecurity::text from pg_class where oid = 'public.food_lookup_logs'::regclass),
    'true'
  union all
  select 'lookup logs inaccessible to authenticated',
    not has_table_privilege('authenticated', 'public.food_lookup_logs', 'SELECT,INSERT,UPDATE,DELETE'),
    has_table_privilege('authenticated', 'public.food_lookup_logs', 'SELECT,INSERT,UPDATE,DELETE')::text,
    'false'
  union all
  select 'lookup RPC security and search path',
    coalesce((select prosecdef and proconfig @> array['search_path=""']::text[] from lookup_function), false),
    coalesce((select format('security_definer=%s; config=%s', prosecdef, coalesce(array_to_string(proconfig, ', '), 'none')) from lookup_function), 'missing'),
    'SECURITY DEFINER; search_path=""'
  union all
  select 'authenticated can execute lookup RPC',
    coalesce((select has_function_privilege('authenticated', oid, 'EXECUTE') from lookup_function), false),
    coalesce((select has_function_privilege('authenticated', oid, 'EXECUTE')::text from lookup_function), 'missing'),
    'true'
  union all
  select 'anonymous cannot execute lookup RPC',
    coalesce((select not has_function_privilege('anon', oid, 'EXECUTE') from lookup_function), false),
    coalesce((select has_function_privilege('anon', oid, 'EXECUTE')::text from lookup_function), 'missing'),
    'false'
)
select
  check_name,
  case when passed then 'PASS' else 'FAIL' end as result,
  actual,
  expected
from checks
order by check_name;
