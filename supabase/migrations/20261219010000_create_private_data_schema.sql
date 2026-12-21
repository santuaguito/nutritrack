begin;

create policy "profiles_delete_own"
  on public.profiles
  for delete
  to authenticated
  using ((select auth.uid()) = id);

grant delete on public.profiles to authenticated;

create table public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dietary_exclusions jsonb not null default '[]'::jsonb
    check (jsonb_typeof(dietary_exclusions) = 'array'),
  units text not null default 'metric'
    check (units in ('metric', 'imperial')),
  water_goal_ml integer not null default 2500
    check (water_goal_ml > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.user_preferences (user_id)
select id
from auth.users
on conflict (user_id) do nothing;

create table public.nutrition_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  version integer not null default 1 check (version > 0),
  starts_on date not null,
  ends_on date,
  status text not null default 'draft'
    check (status in ('draft', 'active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on),
  unique (user_id, name, version)
);

create table public.foods (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users (id) on delete cascade,
  barcode text,
  name text not null check (length(btrim(name)) > 0),
  brand text,
  image_url text,
  ingredients_text text,
  allergens_text text,
  additives_text text,
  basis_quantity numeric(12, 4) not null check (basis_quantity > 0),
  basis_unit text not null check (length(btrim(basis_unit)) > 0),
  calories_kcal numeric(12, 4) check (calories_kcal is null or calories_kcal >= 0),
  protein_g numeric(12, 4) check (protein_g is null or protein_g >= 0),
  carbs_g numeric(12, 4) check (carbs_g is null or carbs_g >= 0),
  fat_g numeric(12, 4) check (fat_g is null or fat_g >= 0),
  saturated_fat_g numeric(12, 4)
    check (saturated_fat_g is null or saturated_fat_g >= 0),
  sugars_g numeric(12, 4) check (sugars_g is null or sugars_g >= 0),
  fiber_g numeric(12, 4) check (fiber_g is null or fiber_g >= 0),
  salt_g numeric(12, 4) check (salt_g is null or salt_g >= 0),
  sodium_mg numeric(12, 4) check (sodium_mg is null or sodium_mg >= 0),
  weight_state text not null
    check (weight_state in ('raw', 'cooked', 'dry', 'as_sold', 'portion')),
  source_name text not null check (length(btrim(source_name)) > 0),
  source_reference text,
  source_updated_at timestamptz,
  fetched_at timestamptz,
  country text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.nutrition_plan_items (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.nutrition_plans (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  meal_type text not null
    check (meal_type in ('breakfast', 'lunch', 'snack', 'dinner')),
  food_id uuid references public.foods (id) on delete set null,
  description text not null default '',
  quantity numeric(12, 4) not null check (quantity > 0),
  unit text not null check (length(btrim(unit)) > 0),
  weight_state text not null
    check (weight_state in ('raw', 'cooked', 'dry', 'as_sold', 'portion')),
  created_at timestamptz not null default now(),
  check (food_id is not null or length(btrim(description)) > 0)
);

create table public.daily_targets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  effective_from date not null,
  calories_kcal numeric(12, 4) check (calories_kcal is null or calories_kcal >= 0),
  protein_g numeric(12, 4) check (protein_g is null or protein_g >= 0),
  carbs_g numeric(12, 4) check (carbs_g is null or carbs_g >= 0),
  fat_g numeric(12, 4) check (fat_g is null or fat_g >= 0),
  fiber_g numeric(12, 4) check (fiber_g is null or fiber_g >= 0),
  source text not null check (length(btrim(source)) > 0),
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, effective_from)
);

create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  consumed_at timestamptz not null default now(),
  meal_type text not null
    check (meal_type in ('breakfast', 'lunch', 'snack', 'dinner')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals (id) on delete cascade,
  food_id uuid references public.foods (id) on delete set null,
  food_name_snapshot text not null
    check (length(btrim(food_name_snapshot)) > 0),
  quantity_g numeric(12, 4) check (quantity_g is null or quantity_g > 0),
  quantity_unit text not null check (length(btrim(quantity_unit)) > 0),
  weight_state text not null
    check (weight_state in ('raw', 'cooked', 'dry', 'as_sold', 'portion')),
  preparation text,
  calories_kcal numeric(12, 4) check (calories_kcal is null or calories_kcal >= 0),
  protein_g numeric(12, 4) check (protein_g is null or protein_g >= 0),
  carbs_g numeric(12, 4) check (carbs_g is null or carbs_g >= 0),
  fat_g numeric(12, 4) check (fat_g is null or fat_g >= 0),
  saturated_fat_g numeric(12, 4)
    check (saturated_fat_g is null or saturated_fat_g >= 0),
  sugars_g numeric(12, 4) check (sugars_g is null or sugars_g >= 0),
  fiber_g numeric(12, 4) check (fiber_g is null or fiber_g >= 0),
  salt_g numeric(12, 4) check (salt_g is null or salt_g >= 0),
  sodium_mg numeric(12, 4) check (sodium_mg is null or sodium_mg >= 0),
  nutrition_source text,
  confirmed_by_user boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.food_photo_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null
    check (
      split_part(storage_path, '/', 1) = user_id::text
      and split_part(storage_path, '/', 2) <> ''
    ),
  provider text not null check (length(btrim(provider)) > 0),
  raw_result jsonb,
  confidence numeric(5, 4)
    check (confidence is null or confidence between 0 and 1),
  status text not null default 'pending_review'
    check (status in ('pending_review', 'reviewed', 'rejected')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  measured_at timestamptz not null,
  measurement_type text not null check (length(btrim(measurement_type)) > 0),
  value numeric(12, 4) not null check (value > 0),
  unit text not null check (length(btrim(unit)) > 0),
  method text not null check (length(btrim(method)) > 0),
  source text not null check (length(btrim(source)) > 0),
  status text not null default 'confirmed'
    check (status in ('pending_review', 'confirmed')),
  notes text,
  created_at timestamptz not null default now()
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null
    check (
      split_part(storage_path, '/', 1) = user_id::text
      and split_part(storage_path, '/', 2) <> ''
    ),
  document_type text not null check (length(btrim(document_type)) > 0),
  uploaded_at timestamptz not null default now(),
  extraction_status text not null default 'pending_review'
    check (extraction_status in ('pending_review', 'reviewed', 'failed')),
  extracted_data jsonb
);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  activity_type text not null
    check (
      activity_type in (
        'running', 'gym', 'crossfit', 'walking', 'cycling',
        'swimming', 'soccer', 'tennis', 'other'
      )
    ),
  started_at timestamptz not null,
  duration_minutes integer not null check (duration_minutes > 0),
  intensity text not null check (length(btrim(intensity)) > 0),
  session_type text,
  calories_estimated numeric(12, 4)
    check (calories_estimated is null or calories_estimated >= 0),
  calorie_method text,
  calorie_confidence numeric(5, 4)
    check (calorie_confidence is null or calorie_confidence between 0 and 1),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.activity_metrics (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid not null references public.activities (id) on delete cascade,
  metric_type text not null check (length(btrim(metric_type)) > 0),
  value numeric(12, 4) not null,
  unit text not null check (length(btrim(unit)) > 0),
  created_at timestamptz not null default now()
);

create table public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  consumed_at timestamptz not null default now(),
  amount_ml integer not null check (amount_ml > 0),
  beverage_type text not null default 'plain_water'
    check (beverage_type = 'plain_water'),
  created_at timestamptz not null default now()
);

create index nutrition_plans_owner_dates_idx
  on public.nutrition_plans (user_id, starts_on desc);
create index nutrition_plan_items_plan_meal_idx
  on public.nutrition_plan_items (plan_id, weekday, meal_type);
create index daily_targets_owner_date_idx
  on public.daily_targets (user_id, effective_from desc);
create index foods_barcode_idx
  on public.foods (barcode)
  where barcode is not null;
create index foods_owner_name_idx
  on public.foods (owner_user_id, name);
create index meals_owner_consumed_idx
  on public.meals (user_id, consumed_at desc);
create index meal_items_meal_idx
  on public.meal_items (meal_id);
create index meal_items_food_idx
  on public.meal_items (food_id)
  where food_id is not null;
create index food_photo_analyses_owner_created_idx
  on public.food_photo_analyses (user_id, created_at desc);
create index body_measurements_owner_measured_idx
  on public.body_measurements (user_id, measured_at desc);
create index documents_owner_uploaded_idx
  on public.documents (user_id, uploaded_at desc);
create index activities_owner_started_idx
  on public.activities (user_id, started_at desc);
create index activity_metrics_activity_idx
  on public.activity_metrics (activity_id);
create index water_logs_owner_consumed_idx
  on public.water_logs (user_id, consumed_at desc);

alter table public.user_preferences enable row level security;
alter table public.nutrition_plans enable row level security;
alter table public.nutrition_plan_items enable row level security;
alter table public.daily_targets enable row level security;
alter table public.foods enable row level security;
alter table public.meals enable row level security;
alter table public.meal_items enable row level security;
alter table public.food_photo_analyses enable row level security;
alter table public.body_measurements enable row level security;
alter table public.documents enable row level security;
alter table public.activities enable row level security;
alter table public.activity_metrics enable row level security;
alter table public.water_logs enable row level security;

revoke all on
  public.user_preferences,
  public.nutrition_plans,
  public.nutrition_plan_items,
  public.daily_targets,
  public.foods,
  public.meals,
  public.meal_items,
  public.food_photo_analyses,
  public.body_measurements,
  public.documents,
  public.activities,
  public.activity_metrics,
  public.water_logs
from public, anon, authenticated;

grant select, insert, update, delete on
  public.user_preferences,
  public.nutrition_plans,
  public.nutrition_plan_items,
  public.daily_targets,
  public.meals,
  public.meal_items,
  public.food_photo_analyses,
  public.body_measurements,
  public.documents,
  public.activities,
  public.activity_metrics,
  public.water_logs
to authenticated;
grant select on public.foods to anon, authenticated;
grant insert, update, delete on public.foods to authenticated;

create policy "user_preferences_owner_all"
  on public.user_preferences
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "nutrition_plans_owner_all"
  on public.nutrition_plans
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "nutrition_plan_items_owner_all"
  on public.nutrition_plan_items
  for all to authenticated
  using (
    exists (
      select 1
      from public.nutrition_plans p
      where p.id = nutrition_plan_items.plan_id
        and p.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.nutrition_plans p
      where p.id = nutrition_plan_items.plan_id
        and p.user_id = (select auth.uid())
    )
    and (
      nutrition_plan_items.food_id is null
      or exists (
        select 1
        from public.foods f
        where f.id = nutrition_plan_items.food_id
          and (
            f.owner_user_id is null
            or f.owner_user_id = (select auth.uid())
          )
      )
    )
  );

create policy "daily_targets_owner_all"
  on public.daily_targets
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "foods_read_shared_or_own"
  on public.foods
  for select to anon, authenticated
  using (
    owner_user_id is null
    or owner_user_id = (select auth.uid())
  );
create policy "foods_manage_own"
  on public.foods
  for all to authenticated
  using (owner_user_id = (select auth.uid()))
  with check (owner_user_id = (select auth.uid()));

create policy "meals_owner_all"
  on public.meals
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "meal_items_owner_all"
  on public.meal_items
  for all to authenticated
  using (
    exists (
      select 1
      from public.meals m
      where m.id = meal_items.meal_id
        and m.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.meals m
      where m.id = meal_items.meal_id
        and m.user_id = (select auth.uid())
    )
    and (
      meal_items.food_id is null
      or exists (
        select 1
        from public.foods f
        where f.id = meal_items.food_id
          and (
            f.owner_user_id is null
            or f.owner_user_id = (select auth.uid())
          )
      )
    )
  );

create policy "food_photo_analyses_owner_all"
  on public.food_photo_analyses
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "body_measurements_owner_all"
  on public.body_measurements
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "documents_owner_all"
  on public.documents
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "activities_owner_all"
  on public.activities
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "activity_metrics_owner_all"
  on public.activity_metrics
  for all to authenticated
  using (
    exists (
      select 1
      from public.activities a
      where a.id = activity_metrics.activity_id
        and a.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.activities a
      where a.id = activity_metrics.activity_id
        and a.user_id = (select auth.uid())
    )
  );

create policy "water_logs_owner_all"
  on public.water_logs
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

insert into storage.buckets (id, name, public)
values
  ('nutritrack-food-photos', 'nutritrack-food-photos', false),
  ('nutritrack-documents', 'nutritrack-documents', false)
on conflict (id) do update
set public = false;

create policy "nutritrack_storage_select_own"
  on storage.objects
  for select to authenticated
  using (
    bucket_id in ('nutritrack-food-photos', 'nutritrack-documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "nutritrack_storage_insert_own"
  on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('nutritrack-food-photos', 'nutritrack-documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "nutritrack_storage_update_own"
  on storage.objects
  for update to authenticated
  using (
    bucket_id in ('nutritrack-food-photos', 'nutritrack-documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('nutritrack-food-photos', 'nutritrack-documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "nutritrack_storage_delete_own"
  on storage.objects
  for delete to authenticated
  using (
    bucket_id in ('nutritrack-food-photos', 'nutritrack-documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create or replace function public.nutritrack_handle_new_user_preferences()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke all on function public.nutritrack_handle_new_user_preferences()
  from public, anon, authenticated;

create trigger nutritrack_create_preferences_after_signup
  after insert on auth.users
  for each row execute function public.nutritrack_handle_new_user_preferences();

commit;
