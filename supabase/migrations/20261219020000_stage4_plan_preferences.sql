begin;

alter table public.user_preferences
  add column beef_meals_per_week_limit smallint
    check (
      beef_meals_per_week_limit is null
      or beef_meals_per_week_limit between 0 and 7
    );

alter table public.nutrition_plan_items
  add column is_beef boolean not null default false;

create or replace function public.create_nutrition_plan_version(
  p_source_plan_id uuid,
  p_starts_on date
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  source_plan public.nutrition_plans%rowtype;
  next_version integer;
  new_plan_id uuid;
begin
  select p.*
  into source_plan
  from public.nutrition_plans p
  where p.id = p_source_plan_id
    and p.user_id = auth.uid();

  if not found then
    raise exception 'Plan not found or inaccessible'
      using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(
    hashtextextended(auth.uid()::text || ':' || source_plan.name, 0)
  );

  select coalesce(max(p.version), 0) + 1
  into next_version
  from public.nutrition_plans p
  where p.user_id = auth.uid()
    and p.name = source_plan.name;

  insert into public.nutrition_plans (
    user_id,
    name,
    version,
    starts_on,
    status
  )
  values (
    auth.uid(),
    source_plan.name,
    next_version,
    p_starts_on,
    'draft'
  )
  returning id into new_plan_id;

  insert into public.nutrition_plan_items (
    plan_id,
    weekday,
    meal_type,
    food_id,
    description,
    quantity,
    unit,
    weight_state,
    is_beef
  )
  select
    new_plan_id,
    item.weekday,
    item.meal_type,
    item.food_id,
    item.description,
    item.quantity,
    item.unit,
    item.weight_state,
    item.is_beef
  from public.nutrition_plan_items item
  where item.plan_id = source_plan.id;

  return new_plan_id;
end;
$function$;

revoke all on function public.create_nutrition_plan_version(uuid, date)
  from public, anon, authenticated;
grant execute on function public.create_nutrition_plan_version(uuid, date)
  to authenticated;

commit;
