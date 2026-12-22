begin;

-- Keep meal portions in their entered unit (g, ml, unidades, porción, ...).
alter table public.meal_items
  rename column quantity_g to quantity;

alter table public.foods
  add constraint foods_owner_barcode_unique unique (owner_user_id, barcode);

-- Shared starter entries contain only the portions documented by NutriTrack.
-- No nutrient values are inferred; every nutrient remains NULL until a source
-- with compatible data is available.
insert into public.foods (
  owner_user_id,
  name,
  basis_quantity,
  basis_unit,
  weight_state,
  source_name,
  source_reference
)
values
  (null, 'Pollo', 170, 'g', 'cooked', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Carne vacuna magra', 170, 'g', 'cooked', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Cerdo', 170, 'g', 'cooked', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Arroz', 110, 'g', 'cooked', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Quinoa', 110, 'g', 'cooked', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Fideos', 110, 'g', 'cooked', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Garbanzos', 110, 'g', 'cooked', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Papa', 150, 'g', 'raw', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Batata', 150, 'g', 'raw', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Calabaza', 150, 'g', 'raw', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Pan integral', 60, 'g', 'as_sold', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Avena', 40, 'g', 'dry', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Huevo', 2, 'unidades', 'portion', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Yogur', 120, 'g', 'as_sold', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Proteína en polvo', 15, 'g', 'dry', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Frutos secos', 20, 'g', 'as_sold', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable'),
  (null, 'Aceite de oliva', 10, 'ml', 'as_sold', 'NutriTrack · porciones de referencia', 'docs/02-reglas-de-negocio.md#plan-de-referencia-inicial-editable');

create table public.food_lookup_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index food_lookup_logs_created_at_idx
  on public.food_lookup_logs (created_at desc);

alter table public.food_lookup_logs enable row level security;
revoke all on public.food_lookup_logs from public, anon, authenticated;

create or replace function public.claim_food_lookup()
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  current_user_id uuid := auth.uid();
  recent_lookups integer;
begin
  if current_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  -- Serialize all users against OFF's shared outbound IP limit. Ten requests
  -- per rolling minute leaves headroom below the provider's 15/minute limit.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('nutritrack:open-food-facts:global', 0)
  );

  delete from public.food_lookup_logs log
  where log.created_at < pg_catalog.now() - interval '5 minutes';

  select pg_catalog.count(*)::integer
  into recent_lookups
  from public.food_lookup_logs log
  where log.created_at >= pg_catalog.now() - interval '1 minute';

  if recent_lookups >= 10 then
    return false;
  end if;

  insert into public.food_lookup_logs (user_id)
  values (current_user_id);

  return true;
end;
$function$;

revoke all on function public.claim_food_lookup() from public, anon, authenticated;
grant execute on function public.claim_food_lookup() to authenticated;

commit;
