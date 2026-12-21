"use client";

import { useActionState, useState } from "react";
import {
  activatePlanAction,
  addPlanItemAction,
  applyReferencePreferencesAction,
  archivePlanAction,
  createPlanAction,
  createPlanVersionAction,
  removeDailyTargetAction,
  removePlanItemAction,
  saveDailyTargetAction,
  updatePlanAction,
  updatePlanItemAction,
  updatePreferencesAction,
  type PlanActionState,
} from "@/app/actions/plans";
import {
  getReferencePortion,
  referencePortions,
} from "@/lib/plans/reference-portions";

export type PlanItemView = {
  id: string;
  weekday: number;
  meal_type: "breakfast" | "lunch" | "snack" | "dinner";
  description: string;
  quantity: number;
  unit: string;
  weight_state: "raw" | "cooked" | "dry" | "as_sold" | "portion";
  is_beef: boolean;
};

export type PlanView = {
  id: string;
  name: string;
  version: number;
  starts_on: string;
  ends_on: string | null;
  status: "draft" | "active" | "archived";
  items: PlanItemView[];
};

export type PreferencesView = {
  dietary_exclusions: string[];
  units: "metric" | "imperial";
  water_goal_ml: number;
  beef_meals_per_week_limit: number | null;
};

export type DailyTargetView = {
  id: string;
  effective_from: string;
  calories_kcal: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  fiber_g: number | null;
};

const weekdays = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 0, label: "Domingo" },
];

const mealTypes = [
  { value: "breakfast", label: "Desayuno" },
  { value: "lunch", label: "Almuerzo" },
  { value: "snack", label: "Colación" },
  { value: "dinner", label: "Cena" },
] as const;

const weightStates = [
  { value: "raw", label: "Crudo" },
  { value: "cooked", label: "Cocido" },
  { value: "dry", label: "Seco" },
  { value: "as_sold", label: "Tal cual" },
  { value: "portion", label: "Porción" },
] as const;

function Feedback({ state }: { state: PlanActionState }) {
  if (!state) {
    return null;
  }

  const isError = state.kind === "error";
  return (
    <p
      className={`auth-feedback auth-feedback-${isError ? "error" : "info"}`}
      role={isError ? "alert" : "status"}
    >
      {state.message}
    </p>
  );
}

function weekdayLabel(value: number) {
  return weekdays.find((day) => day.value === value)?.label ?? "Día";
}

function mealLabel(value: PlanItemView["meal_type"]) {
  return mealTypes.find((meal) => meal.value === value)?.label ?? value;
}

function weightStateLabel(value: PlanItemView["weight_state"]) {
  return weightStates.find((state) => state.value === value)?.label ?? value;
}

function updateWeightState(
  value: string,
  setValue: (nextValue: PlanItemView["weight_state"]) => void,
) {
  const selected = weightStates.find((weight) => weight.value === value);
  if (selected) {
    setValue(selected.value);
  }
}

function CreatePlanForm() {
  const [state, action, pending] = useActionState(createPlanAction, undefined);
  return (
    <form action={action} className="auth-form plan-form">
      <h3>Crear un plan</h3>
      <Feedback state={state} />
      <label htmlFor="new-plan-name">Nombre</label>
      <input id="new-plan-name" maxLength={80} name="name" required />
      <label htmlFor="new-plan-start">Fecha de inicio</label>
      <input
        id="new-plan-start"
        name="startsOn"
        required
        type="date"
        defaultValue={new Date().toISOString().slice(0, 10)}
      />
      <label htmlFor="new-plan-end">Fecha de fin (opcional)</label>
      <input id="new-plan-end" name="endsOn" type="date" />
      <button className="button button-primary" disabled={pending}>
        {pending ? "Creando…" : "Crear borrador"}
      </button>
    </form>
  );
}

function PlanItemForm({ planId }: { planId: string }) {
  const [state, action, pending] = useActionState(addPlanItemAction, undefined);
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("g");
  const [weightState, setWeightState] =
    useState<(typeof weightStates)[number]["value"]>("as_sold");
  const [isBeef, setIsBeef] = useState(false);

  function selectReferencePortion(id: string) {
    const portion = getReferencePortion(id);
    if (!portion) {
      return;
    }

    setDescription(portion.description);
    setQuantity(String(portion.quantity));
    setUnit(portion.unit);
    setWeightState(portion.weightState);
    setIsBeef(portion.isBeef);
  }

  return (
    <form action={action} className="auth-form plan-item-form">
      <input name="planId" type="hidden" value={planId} />
      <h4>Agregar un ítem</h4>
      <Feedback state={state} />
      <label htmlFor={`reference-${planId}`}>Porción de referencia (opcional)</label>
      <select
        id={`reference-${planId}`}
        onChange={(event) => selectReferencePortion(event.currentTarget.value)}
        defaultValue=""
      >
        <option value="">Elegir una porción o completar manualmente</option>
        {referencePortions.map((portion) => (
          <option key={portion.id} value={portion.id}>
            {portion.label}
          </option>
        ))}
      </select>
      <p className="plan-help">
        Las cantidades de referencia son editables. No incluyen valores
        nutricionales ni se asignan a días automáticamente.
      </p>
      <div className="plan-field-grid">
        <label>
          Día
          <select name="weekday" defaultValue="1">
            {weekdays.map((day) => (
              <option key={day.value} value={day.value}>
                {day.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Comida
          <select name="mealType" defaultValue="lunch">
            {mealTypes.map((meal) => (
              <option key={meal.value} value={meal.value}>
                {meal.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label htmlFor={`item-description-${planId}`}>Alimento o descripción</label>
      <input
        id={`item-description-${planId}`}
        maxLength={160}
        name="description"
        onChange={(event) => setDescription(event.currentTarget.value)}
        required
        value={description}
      />
      <div className="plan-field-grid">
        <label>
          Cantidad
          <input
            min="0.01"
            name="quantity"
            onChange={(event) => setQuantity(event.currentTarget.value)}
            required
            step="any"
            type="number"
            value={quantity}
          />
        </label>
        <label>
          Unidad
          <input
            maxLength={24}
            name="unit"
            onChange={(event) => setUnit(event.currentTarget.value)}
            required
            value={unit}
          />
        </label>
        <label>
          Estado del peso
          <select
            name="weightState"
            onChange={(event) =>
              updateWeightState(event.currentTarget.value, setWeightState)
            }
            value={weightState}
          >
            {weightStates.map((weight) => (
              <option key={weight.value} value={weight.value}>
                {weight.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="plan-checkbox">
        <input
          checked={isBeef}
          name="isBeef"
          onChange={(event) => setIsBeef(event.currentTarget.checked)}
          type="checkbox"
        />
        Este ítem es carne vacuna magra
      </label>
      <button className="button button-primary" disabled={pending}>
        {pending ? "Agregando…" : "Agregar al plan"}
      </button>
    </form>
  );
}

function PlanItemEditor({
  item,
  planId,
  editable,
}: {
  item: PlanItemView;
  planId: string;
  editable: boolean;
}) {
  const [state, action, pending] = useActionState(
    updatePlanItemAction,
    undefined,
  );
  const [removeState, removeAction, removing] = useActionState(
    removePlanItemAction,
    undefined,
  );
  const [description, setDescription] = useState(item.description);
  const [quantity, setQuantity] = useState(String(item.quantity));
  const [unit, setUnit] = useState(item.unit);
  const [weightState, setWeightState] = useState(item.weight_state);
  const [isBeef, setIsBeef] = useState(item.is_beef);

  if (!editable) {
    return (
      <li className="plan-item-summary">
        <strong>
          {weekdayLabel(item.weekday)} · {mealLabel(item.meal_type)}
        </strong>
        <span>
          {item.description} — {item.quantity} {item.unit},{" "}
          {weightStateLabel(item.weight_state)}
          {item.is_beef ? " · carne vacuna" : ""}
        </span>
      </li>
    );
  }

  return (
    <li className="plan-item-edit">
      <form action={action} className="auth-form">
        <input name="planId" type="hidden" value={planId} />
        <input name="itemId" type="hidden" value={item.id} />
        <Feedback state={state} />
        <div className="plan-field-grid">
          <label>
            Día
            <select name="weekday" defaultValue={String(item.weekday)}>
              {weekdays.map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Comida
            <select name="mealType" defaultValue={item.meal_type}>
              {mealTypes.map((meal) => (
                <option key={meal.value} value={meal.value}>
                  {meal.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Alimento o descripción
            <input
              maxLength={160}
              name="description"
              onChange={(event) => setDescription(event.currentTarget.value)}
              required
              value={description}
            />
          </label>
          <label>
            Cantidad
            <input
              min="0.01"
              name="quantity"
              onChange={(event) => setQuantity(event.currentTarget.value)}
              required
              step="any"
              type="number"
              value={quantity}
            />
          </label>
          <label>
            Unidad
            <input
              maxLength={24}
              name="unit"
              onChange={(event) => setUnit(event.currentTarget.value)}
              required
              value={unit}
            />
          </label>
          <label>
            Estado del peso
            <select
              name="weightState"
              onChange={(event) =>
                updateWeightState(event.currentTarget.value, setWeightState)
              }
              value={weightState}
            >
              {weightStates.map((weight) => (
                <option key={weight.value} value={weight.value}>
                  {weight.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="plan-checkbox">
          <input
            checked={isBeef}
            name="isBeef"
            onChange={(event) => setIsBeef(event.currentTarget.checked)}
            type="checkbox"
          />
          Carne vacuna magra
        </label>
        <div className="plan-action-row">
          <button className="button button-primary" disabled={pending}>
            {pending ? "Guardando…" : "Guardar ítem"}
          </button>
        </div>
        <Feedback state={removeState} />
      </form>
      <form action={removeAction}>
        <input name="planId" type="hidden" value={planId} />
        <input name="itemId" type="hidden" value={item.id} />
        <button className="button button-text" disabled={removing}>
          {removing ? "Quitando…" : "Quitar ítem"}
        </button>
      </form>
    </li>
  );
}

function PlanCard({ plan }: { plan: PlanView }) {
  const [editState, editAction, editing] = useActionState(
    updatePlanAction,
    undefined,
  );
  const [versionState, versionAction, versioning] = useActionState(
    createPlanVersionAction,
    undefined,
  );
  const [activateState, activateAction, activating] = useActionState(
    activatePlanAction,
    undefined,
  );
  const [archiveState, archiveAction, archiving] = useActionState(
    archivePlanAction,
    undefined,
  );
  const editable = plan.status === "draft";

  return (
    <article className="plan-card">
      <header className="plan-card-heading">
        <div>
          <p className="eyebrow">
            Versión {plan.version} ·{" "}
            {plan.status === "draft"
              ? "Borrador"
              : plan.status === "active"
                ? "Activo"
                : "Archivado"}
          </p>
          <h3>{plan.name}</h3>
          <p className="plan-help">
            Desde {plan.starts_on}
            {plan.ends_on ? ` hasta ${plan.ends_on}` : ""}
          </p>
        </div>
      </header>

      {editable ? (
        <form action={editAction} className="auth-form plan-form">
          <input name="planId" type="hidden" value={plan.id} />
          <Feedback state={editState} />
          <label htmlFor={`plan-name-${plan.id}`}>Nombre</label>
          <input
            defaultValue={plan.name}
            id={`plan-name-${plan.id}`}
            maxLength={80}
            name="name"
            required
          />
          <div className="plan-field-grid">
            <label>
              Inicio
              <input
                defaultValue={plan.starts_on}
                name="startsOn"
                required
                type="date"
              />
            </label>
            <label>
              Fin (opcional)
              <input
                defaultValue={plan.ends_on ?? ""}
                name="endsOn"
                type="date"
              />
            </label>
          </div>
          <div className="plan-action-row">
            <button className="button button-primary" disabled={editing}>
              {editing ? "Guardando…" : "Guardar plan"}
            </button>
          </div>
        </form>
      ) : null}

      <section aria-label={`Ítems de ${plan.name}`}>
        <h4>Semana del plan</h4>
        {plan.items.length ? (
          <ul className="plan-item-list">
            {plan.items.map((item) => (
              <PlanItemEditor
                editable={editable}
                item={item}
                key={item.id}
                planId={plan.id}
              />
            ))}
          </ul>
        ) : (
          <p className="plan-help">Todavía no agregaste ítems.</p>
        )}
        {editable ? <PlanItemForm planId={plan.id} /> : null}
      </section>

      <div className="plan-action-group">
        {plan.status === "draft" ? (
          <>
            <form action={activateAction}>
              <input name="planId" type="hidden" value={plan.id} />
              <button className="button button-primary" disabled={activating}>
                {activating ? "Activando…" : "Activar plan"}
              </button>
            </form>
            <Feedback state={activateState} />
          </>
        ) : null}
        {plan.status !== "archived" ? (
          <form action={archiveAction}>
            <input name="planId" type="hidden" value={plan.id} />
            <button className="button button-text" disabled={archiving}>
              {archiving ? "Archivando…" : "Archivar"}
            </button>
            <Feedback state={archiveState} />
          </form>
        ) : null}
      </div>

      <form action={versionAction} className="auth-form plan-version-form">
        <input name="planId" type="hidden" value={plan.id} />
        <label htmlFor={`version-start-${plan.id}`}>
          Inicio de la nueva versión
        </label>
        <input
          defaultValue={new Date().toISOString().slice(0, 10)}
          id={`version-start-${plan.id}`}
          name="startsOn"
          required
          type="date"
        />
        <button className="button button-primary" disabled={versioning}>
          {versioning ? "Copiando…" : "Crear nueva versión"}
        </button>
        <Feedback state={versionState} />
      </form>
    </article>
  );
}

function PreferencesPanel({
  preferences,
}: {
  preferences: PreferencesView | null;
}) {
  const [state, action, pending] = useActionState(
    updatePreferencesAction,
    undefined,
  );
  const [referenceState, referenceAction, applying] = useActionState(
    applyReferencePreferencesAction,
    undefined,
  );

  if (!preferences) {
    return (
      <p className="auth-feedback auth-feedback-error" role="alert">
        No pudimos cargar tus preferencias.
      </p>
    );
  }

  return (
    <section aria-labelledby="preferences-title" className="plan-panel">
      <h2 id="preferences-title">Preferencias de tu cuenta</h2>
      <p className="plan-help">
        Son privadas y editables. La plantilla de referencia solo se aplica
        cuando la elegís.
      </p>
      <form action={action} className="auth-form">
        <Feedback state={state} />
        <label htmlFor="dietary-exclusions">Exclusiones alimentarias</label>
        <textarea
          id="dietary-exclusions"
          name="dietaryExclusions"
          rows={4}
          defaultValue={preferences.dietary_exclusions.join("\n")}
        />
        <p className="plan-help">Una por línea o separadas por coma.</p>
        <label htmlFor="units">Unidades preferidas</label>
        <select defaultValue={preferences.units} id="units" name="units">
          <option value="metric">Métricas</option>
          <option value="imperial">Imperiales</option>
        </select>
        <label htmlFor="water-goal">Objetivo de agua pura (ml/día)</label>
        <input
          defaultValue={preferences.water_goal_ml}
          id="water-goal"
          min="1"
          name="waterGoalMl"
          required
          type="number"
        />
        <label htmlFor="beef-limit">
          Máximo de comidas con carne vacuna por semana
        </label>
        <input
          defaultValue={preferences.beef_meals_per_week_limit ?? ""}
          id="beef-limit"
          max="7"
          min="0"
          name="beefMealsPerWeekLimit"
          type="number"
        />
        <p className="plan-help">
          Dejalo vacío si no querés configurar un límite; 0 significa que no
          incluís carne vacuna.
        </p>
        <button className="button button-primary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar preferencias"}
        </button>
      </form>
      <form action={referenceAction} className="plan-reference-action">
        <input name="intent" type="hidden" value="apply-reference" />
        <button className="button button-primary" disabled={applying}>
          {applying
            ? "Aplicando…"
            : "Aplicar preferencias del plan de referencia"}
        </button>
        <Feedback state={referenceState} />
      </form>
    </section>
  );
}

function DailyTargetsPanel({
  targets,
  today,
}: {
  targets: DailyTargetView[];
  today: string;
}) {
  const [state, action, pending] = useActionState(
    saveDailyTargetAction,
    undefined,
  );

  return (
    <section aria-labelledby="targets-title" className="plan-panel">
      <h2 id="targets-title">Objetivos diarios</h2>
      <p className="plan-help">
        Ingresá solo valores que tengas definidos. Los campos vacíos quedan sin
        objetivo; no calculamos calorías ni macros por defecto.
      </p>
      <form action={action} className="auth-form">
        <Feedback state={state} />
        <label htmlFor="target-date">Vigente desde</label>
        <input
          defaultValue={today}
          id="target-date"
          name="effectiveFrom"
          required
          type="date"
        />
        <div className="plan-field-grid">
          <label>
            Calorías (kcal)
            <input min="0" name="caloriesKcal" step="any" type="number" />
          </label>
          <label>
            Proteína (g)
            <input min="0" name="proteinG" step="any" type="number" />
          </label>
          <label>
            Carbohidratos (g)
            <input min="0" name="carbsG" step="any" type="number" />
          </label>
          <label>
            Grasas (g)
            <input min="0" name="fatG" step="any" type="number" />
          </label>
          <label>
            Fibra (g)
            <input min="0" name="fiberG" step="any" type="number" />
          </label>
        </div>
        <button className="button button-primary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar objetivo"}
        </button>
      </form>
      {targets.length ? (
        <ul className="target-list">
          {targets.map((target) => (
            <TargetRow key={target.id} target={target} />
          ))}
        </ul>
      ) : (
        <p className="plan-empty-state">Objetivo no configurado.</p>
      )}
    </section>
  );
}

function TargetRow({ target }: { target: DailyTargetView }) {
  const [state, action, pending] = useActionState(
    removeDailyTargetAction,
    undefined,
  );
  const values = [
    target.calories_kcal === null
      ? null
      : `${target.calories_kcal} kcal`,
    target.protein_g === null ? null : `${target.protein_g} g proteína`,
    target.carbs_g === null ? null : `${target.carbs_g} g carbohidratos`,
    target.fat_g === null ? null : `${target.fat_g} g grasas`,
    target.fiber_g === null ? null : `${target.fiber_g} g fibra`,
  ].filter((value): value is string => value !== null);

  return (
    <li className="target-row">
      <div>
        <strong>Desde {target.effective_from}</strong>
        <p>{values.join(" · ")}</p>
      </div>
      <form action={action}>
        <input name="targetId" type="hidden" value={target.id} />
        <button className="button button-text" disabled={pending}>
          {pending ? "Quitando…" : "Quitar"}
        </button>
        <Feedback state={state} />
      </form>
    </li>
  );
}

export function PlanManagement({
  plans,
  preferences,
  targets,
  today,
}: {
  plans: PlanView[];
  preferences: PreferencesView | null;
  targets: DailyTargetView[];
  today: string;
}) {
  return (
    <section aria-labelledby="plan-title" className="section-page plan-page">
      <p className="eyebrow">Tu espacio, a tu manera</p>
      <h1 id="plan-title">Mi plan y preferencias</h1>
      <p className="section-intro">
        Organizá tus opciones por día y comida. Las porciones son editables y
        no incluyen valores nutricionales.
      </p>

      <div className="plan-layout">
        <div className="plan-main-column">
          <CreatePlanForm />
          <section aria-labelledby="plans-title" className="plan-panel">
            <h2 id="plans-title">Tus planes</h2>
            {plans.length ? (
              <div className="plan-list">
                {plans.map((plan) => (
                  <PlanCard key={plan.id} plan={plan} />
                ))}
              </div>
            ) : (
              <p className="plan-empty-state">
                Todavía no creaste un plan. Podés empezar con un borrador vacío
                y agregar solo lo que elijas.
              </p>
            )}
          </section>
        </div>
        <aside className="plan-side-column">
          <PreferencesPanel preferences={preferences} />
          <DailyTargetsPanel targets={targets} today={today} />
        </aside>
      </div>
    </section>
  );
}
