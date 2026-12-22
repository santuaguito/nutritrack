"use client";

import { useActionState, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { BarcodeScanner } from "./barcode-scanner";
import {
  addMealItemAction,
  createFoodAction,
  createMealAction,
  deleteMealAction,
  deleteMealItemAction,
  updateMealAction,
  updateMealItemAction,
  type FoodActionState,
} from "@/app/actions/foods";

type FoodView = {
  id: string;
  name: string;
  brand: string | null;
  barcode: string | null;
  basis_quantity: number;
  basis_unit: string;
  weight_state: string;
  calories_kcal: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  source_name: string;
  source_reference: string | null;
};

type MealItemView = {
  id: string;
  food_id: string | null;
  food_name_snapshot: string;
  quantity: number;
  quantity_unit: string;
  weight_state: string;
  preparation: string | null;
  calories_kcal: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
  nutrition_source: string | null;
  confirmed_by_user: boolean;
};

type MealView = {
  id: string;
  consumed_at: string;
  meal_type: string;
  notes: string | null;
  items: MealItemView[];
};

type FoodProductPreview = {
  foodId: string | null;
  barcode: string;
  name: string | null;
  brand: string | null;
  packageQuantity: string | null;
  imageUrl: string | null;
  ingredientsText: string | null;
  allergensText: string | null;
  additivesText: string | null;
  basisQuantity: number;
  basisUnit: string;
  weightState: string;
  nutrients: {
    calories_kcal: number | null;
    protein_g: number | null;
    carbs_g: number | null;
    fat_g: number | null;
    saturated_fat_g: number | null;
    sugars_g: number | null;
    fiber_g: number | null;
    salt_g: number | null;
    sodium_mg: number | null;
  };
  sourceName: string;
  sourceReference: string;
  sourceUpdatedAt: string | null;
  fetchedAt: string;
  cached?: boolean;
};

const mealTypeLabels: Record<string, string> = {
  breakfast: "Desayuno",
  lunch: "Almuerzo",
  snack: "Colación",
  dinner: "Cena",
};

const weightLabels: Record<string, string> = {
  raw: "crudo",
  cooked: "cocido",
  dry: "seco",
  as_sold: "tal cual",
  portion: "por porción",
};

function Feedback({ state }: { state: FoodActionState }) {
  if (!state) return null;
  return (
    <p
      className={`auth-feedback auth-feedback-${state.kind === "error" ? "error" : "info"}`}
      role={state.kind === "error" ? "alert" : "status"}
    >
      {state.message}
    </p>
  );
}

function localDateTimeValue(iso?: string) {
  const date = iso ? new Date(iso) : new Date();
  const localTime = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localTime.toISOString().slice(0, 16);
}

function DateTimeField({ value }: { value?: string }) {
  const [dateTime, setDateTime] = useState(() => localDateTimeValue(value));
  const parsedDate = dateTime ? new Date(dateTime) : null;
  const submittedValue =
    parsedDate && Number.isFinite(parsedDate.getTime())
      ? parsedDate.toISOString()
      : "";

  return (
    <label>
      Fecha y hora
      <input
        name="consumedAtLocal"
        onChange={(event) => {
          const nextValue = event.currentTarget.value;
          setDateTime(nextValue);
        }}
        required
        type="datetime-local"
        value={dateTime}
      />
      <input name="consumedAt" type="hidden" value={submittedValue} />
    </label>
  );
}

function MealForm({ meal }: { meal?: MealView }) {
  const [state, action, pending] = useActionState(
    meal ? updateMealAction : createMealAction,
    undefined,
  );

  return (
    <form action={action} className="auth-form plan-form">
      {meal ? <input name="mealId" type="hidden" value={meal.id} /> : null}
      {meal ? <h3>Editar comida</h3> : <h3>Nueva comida</h3>}
      <Feedback state={state} />
      <div className="plan-field-grid">
        <DateTimeField value={meal?.consumed_at} />
        <label>
          Comida
          <select defaultValue={meal?.meal_type ?? "lunch"} name="mealType">
            <option value="breakfast">Desayuno</option>
            <option value="lunch">Almuerzo</option>
            <option value="snack">Colación</option>
            <option value="dinner">Cena</option>
          </select>
        </label>
      </div>
      <label>
        Nota (opcional)
        <textarea defaultValue={meal?.notes ?? ""} maxLength={1000} name="notes" />
      </label>
      <button className="button button-primary" disabled={pending} type="submit">
        {pending ? "Guardando…" : meal ? "Guardar cambios" : "Crear comida"}
      </button>
    </form>
  );
}

function AddMealItemForm({ mealId, foods }: { mealId: string; foods: FoodView[] }) {
  const [state, action, pending] = useActionState(addMealItemAction, undefined);
  const [foodId, setFoodId] = useState("");
  const selectedFood = foods.find((food) => food.id === foodId);

  return (
    <form action={action} className="auth-form plan-item-form">
      <input name="mealId" type="hidden" value={mealId} />
      <h4>Agregar un alimento</h4>
      <Feedback state={state} />
      {foods.length ? (
        <>
          <label>
            Alimento del catálogo
            <select
              name="foodId"
              onChange={(event) => setFoodId(event.currentTarget.value)}
              required
              value={foodId}
            >
              <option value="">Elegir alimento</option>
              {foods.map((food) => (
                <option key={food.id} value={food.id}>
                  {food.name}{food.brand ? ` · ${food.brand}` : ""}
                </option>
              ))}
            </select>
          </label>
          {selectedFood ? (
            <p className="plan-help">
              Base: {selectedFood.basis_quantity} {selectedFood.basis_unit} · peso {weightLabels[selectedFood.weight_state] ?? selectedFood.weight_state}
            </p>
          ) : null}
          <div className="plan-field-grid">
            <label>
              Cantidad
              <input
                defaultValue={selectedFood?.basis_quantity ?? ""}
                key={`${foodId}-quantity`}
                min="0.0001"
                name="quantity"
                required
                step="any"
                type="number"
              />
            </label>
            <label>
              Preparación (opcional)
              <input maxLength={160} name="preparation" />
            </label>
          </div>
          <p className="plan-help">
            Al agregar, confirmás este alimento y esta cantidad como consumidos.
            Los nutrientes ausentes se mantienen como “sin datos”.
          </p>
          <button className="button button-primary" disabled={pending}>
            {pending ? "Agregando…" : "Confirmar y agregar"}
          </button>
        </>
      ) : (
        <p className="plan-help">No hay alimentos disponibles con esa búsqueda.</p>
      )}
    </form>
  );
}

function MealItemEditor({ mealId, item }: { mealId: string; item: MealItemView }) {
  const [state, action, pending] = useActionState(updateMealItemAction, undefined);
  const [removeState, removeAction, removing] = useActionState(
    deleteMealItemAction,
    undefined,
  );
  return (
    <li className="food-meal-item">
      <form action={action} className="auth-form food-item-edit-form">
        <input name="mealId" type="hidden" value={mealId} />
        <input name="itemId" type="hidden" value={item.id} />
        <input name="foodId" type="hidden" value={item.food_id ?? ""} />
        <strong>{item.food_name_snapshot}</strong>
        <div className="plan-field-grid">
          <label>
            Cantidad ({item.quantity_unit})
            <input
              defaultValue={item.quantity}
              min="0.0001"
              name="quantity"
              required
              step="any"
              type="number"
            />
          </label>
          <label>
            Preparación
            <input defaultValue={item.preparation ?? ""} maxLength={160} name="preparation" />
          </label>
        </div>
        <p className="plan-help">
          {weightLabels[item.weight_state] ?? item.weight_state} · {item.confirmed_by_user ? "confirmado" : "pendiente"}
        </p>
        <NutrientSummary
          calories={item.calories_kcal}
          carbs={item.carbs_g}
          fat={item.fat_g}
          protein={item.protein_g}
        />
        {item.nutrition_source ? <p className="plan-help">Fuente: {item.nutrition_source}</p> : null}
        <Feedback state={state} />
        <button className="button button-text" disabled={pending}>
          {pending ? "Guardando…" : "Guardar cantidad"}
        </button>
      </form>
      <form action={removeAction}>
        <input name="mealId" type="hidden" value={mealId} />
        <input name="itemId" type="hidden" value={item.id} />
        <Feedback state={removeState} />
        <button className="button button-text" disabled={removing}>
          {removing ? "Quitando…" : "Quitar alimento"}
        </button>
      </form>
    </li>
  );
}

function NutrientSummary({
  calories,
  protein,
  carbs,
  fat,
}: {
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
}) {
  const values = [
    ["Energía", calories, "kcal"],
    ["Proteínas", protein, "g"],
    ["Carbohidratos", carbs, "g"],
    ["Grasas", fat, "g"],
  ] as const;
  return (
    <dl className="food-nutrient-list">
      {values.map(([label, value, unit]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value === null ? "Sin datos" : `${value} ${unit}`}</dd>
        </div>
      ))}
    </dl>
  );
}

function MealCard({ meal, foods }: { meal: MealView; foods: FoodView[] }) {
  const [state, deleteAction, deleting] = useActionState(deleteMealAction, undefined);
  const localDate = new Date(meal.consumed_at).toLocaleString("es-AR", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <article className="plan-card food-meal-card">
      <header className="plan-card-heading">
        <p className="eyebrow">{localDate}</p>
        <h3>{mealTypeLabels[meal.meal_type] ?? meal.meal_type}</h3>
      </header>
      <MealForm meal={meal} />
      {meal.items.length ? (
        <ul className="food-meal-items">
          {meal.items.map((item) => (
            <MealItemEditor item={item} key={item.id} mealId={meal.id} />
          ))}
        </ul>
      ) : (
        <p className="plan-empty-state">Todavía no agregaste alimentos a esta comida.</p>
      )}
      <AddMealItemForm foods={foods} mealId={meal.id} />
      <form
        action={deleteAction}
        onSubmit={(event) => {
          if (!window.confirm("¿Eliminar esta comida y todos sus alimentos?")) {
            event.preventDefault();
          }
        }}
      >
        <input name="mealId" type="hidden" value={meal.id} />
        <Feedback state={state} />
        <button className="button button-text" disabled={deleting}>
          {deleting ? "Eliminando…" : "Eliminar comida"}
        </button>
      </form>
    </article>
  );
}

function BarcodeLookup() {
  const router = useRouter();
  const [barcode, setBarcode] = useState("");
  const [product, setProduct] = useState<FoodProductPreview | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const lookup = useCallback(async (value: string) => {
    setBarcode(value);
    setProduct(null);
    setMessage(null);
    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/foods/barcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ barcode: value }),
      });
      const payload = (await response.json()) as {
        product?: FoodProductPreview;
        notice?: string;
        error?: string;
        cached?: boolean;
      };
      if (!response.ok || !payload.product) {
        setError(payload.error ?? "No pudimos cargar ese producto.");
        return;
      }
      setProduct(payload.product);
      setMessage(
        payload.notice ??
          (payload.cached
            ? "Ficha recuperada de tu catálogo; todavía no se agregó a una comida."
            : "Ficha lista para revisar; todavía no se agregó a una comida."),
      );
      router.refresh();
    } catch {
      setError("No pudimos consultar el producto. Podés registrarlo manualmente.");
    } finally {
      setPending(false);
    }
  }, [router]);

  return (
    <section aria-labelledby="barcode-title" className="plan-panel">
      <p className="eyebrow">Productos envasados</p>
      <h2 id="barcode-title">Buscar por código</h2>
      <p className="plan-help">
        La cámara lee en navegadores compatibles. Si el permiso o el lector no está disponible, ingresá el número.
      </p>
      <BarcodeScanner onCode={lookup} />
      <form
        className="auth-form barcode-form"
        onSubmit={(event) => {
          event.preventDefault();
          void lookup(barcode);
        }}
      >
        <label htmlFor="food-barcode">Código EAN/UPC</label>
        <input
          autoComplete="off"
          id="food-barcode"
          inputMode="numeric"
          maxLength={32}
          onChange={(event) => setBarcode(event.currentTarget.value)}
          value={barcode}
        />
        <button className="button button-primary" disabled={pending || !barcode.trim()}>
          {pending ? "Buscando…" : "Buscar producto"}
        </button>
      </form>
      {error ? <p className="auth-feedback auth-feedback-error" role="alert">{error}</p> : null}
      {product ? (
        <div className="food-product-preview">
          <h3>{product.name ?? "Nombre no disponible"}</h3>
          {product.brand ? <p>{product.brand}</p> : null}
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt={`Envase de ${product.name ?? "producto"}`} height="120" src={product.imageUrl} width="120" />
          ) : null}
          <p>Presentación declarada: {product.packageQuantity ?? "Sin datos"}</p>
          <p>Valores disponibles por 100 {product.basisUnit}.</p>
          <NutrientSummary
            calories={product.nutrients.calories_kcal}
            carbs={product.nutrients.carbs_g}
            fat={product.nutrients.fat_g}
            protein={product.nutrients.protein_g}
          />
          <dl className="food-product-details">
            <div><dt>Ingredientes</dt><dd>{product.ingredientsText ?? "Sin datos declarados"}</dd></div>
            <div><dt>Alérgenos</dt><dd>{product.allergensText ?? "Sin datos declarados"}</dd></div>
            <div><dt>Aditivos</dt><dd>{product.additivesText ?? "Sin datos declarados"}</dd></div>
          </dl>
          <p className="plan-help">
            Fuente: <a href={product.sourceReference} rel="noreferrer" target="_blank">Open Food Facts</a>. Los datos están bajo{" "}
            <a href="https://opendatacommons.org/licenses/odbl/1.0/" rel="noreferrer" target="_blank">ODbL</a>/
            <a href="https://opendatacommons.org/licenses/dbcl/1.0/" rel="noreferrer" target="_blank">DBCL</a>; las imágenes, bajo{" "}
            <a href="https://creativecommons.org/licenses/by-sa/3.0/" rel="noreferrer" target="_blank">CC BY-SA 3.0</a>. Pueden ser incompletos y requieren revisión.
          </p>
          {product.foodId ? (
            <p className="auth-feedback auth-feedback-info" role="status">
              {message} Para registrarlo, elegí la comida, revisá la cantidad y confirmá.
            </p>
          ) : (
            <p className="auth-feedback auth-feedback-info" role="status">
              No hay nombre suficiente para guardarlo. Completá la ficha manualmente antes de registrar el consumo.
            </p>
          )}
        </div>
      ) : null}
      {message && !product ? <p className="auth-feedback auth-feedback-info" role="status">{message}</p> : null}
    </section>
  );
}

function ManualFoodForm() {
  const [state, action, pending] = useActionState(createFoodAction, undefined);
  return (
    <details className="plan-panel food-manual-form">
      <summary>Agregar alimento manualmente</summary>
      <p className="plan-help">
        Ingresá solo valores que tengas en una etiqueta o fuente identificable. Dejá vacío lo que no figure.
      </p>
      <form action={action} className="auth-form">
        <Feedback state={state} />
        <label>Nombre<input maxLength={160} name="name" required /></label>
        <label>Marca (opcional)<input maxLength={120} name="brand" /></label>
        <div className="plan-field-grid">
          <label>Base numérica<input defaultValue="100" min="0.0001" name="basisQuantity" required step="any" type="number" /></label>
          <label>Unidad de la base<input defaultValue="g" maxLength={24} name="basisUnit" required /></label>
        </div>
        <label>Estado del peso
          <select defaultValue="as_sold" name="weightState">
            <option value="raw">Crudo</option><option value="cooked">Cocido</option><option value="dry">Seco</option><option value="as_sold">Tal cual</option><option value="portion">Por porción</option>
          </select>
        </label>
        <div className="plan-field-grid">
          <label>Calorías (kcal)<input min="0" name="caloriesKcal" step="any" type="number" /></label>
          <label>Proteínas (g)<input min="0" name="proteinG" step="any" type="number" /></label>
          <label>Carbohidratos (g)<input min="0" name="carbsG" step="any" type="number" /></label>
          <label>Grasas (g)<input min="0" name="fatG" step="any" type="number" /></label>
          <label>Grasas saturadas (g)<input min="0" name="saturatedFatG" step="any" type="number" /></label>
          <label>Azúcares (g)<input min="0" name="sugarsG" step="any" type="number" /></label>
          <label>Fibra (g)<input min="0" name="fiberG" step="any" type="number" /></label>
          <label>Sal (g)<input min="0" name="saltG" step="any" type="number" /></label>
          <label>Sodio (mg)<input min="0" name="sodiumMg" step="any" type="number" /></label>
        </div>
        <label>Ingredientes (opcional)<textarea maxLength={8000} name="ingredientsText" /></label>
        <label>Alérgenos (opcional)<textarea maxLength={2000} name="allergensText" /></label>
        <label>Aditivos (opcional)<textarea maxLength={2000} name="additivesText" /></label>
        <label>Fuente de los datos<input maxLength={120} name="sourceName" placeholder="Ej.: etiqueta del envase" required /></label>
        <label>Referencia (opcional)<input maxLength={1000} name="sourceReference" /></label>
        <button className="button button-primary" disabled={pending}>{pending ? "Guardando…" : "Guardar alimento"}</button>
      </form>
    </details>
  );
}

export function FoodLog({
  foods,
  meals,
  searchQuery,
}: {
  foods: FoodView[];
  meals: MealView[];
  searchQuery: string;
}) {
  return (
    <section aria-labelledby="food-page-title" className="section-page food-page">
      <p className="eyebrow">Tu registro personal</p>
      <h1 id="food-page-title">Alimentación</h1>
      <p className="section-intro">
        Registrá comidas y cantidades con datos nutricionales trazables. Los nutrientes que falten quedan como “sin datos”.
      </p>

      <div className="food-log-layout">
        <div className="food-main-column">
          <MealForm />
          <section aria-labelledby="meal-history-title" className="food-meal-section">
            <div className="food-section-heading">
              <p className="eyebrow">Tus registros</p>
              <h2 id="meal-history-title">Comidas recientes</h2>
            </div>
            {meals.length ? (
              <div className="food-meal-list">
                {meals.map((meal) => <MealCard foods={foods} key={meal.id} meal={meal} />)}
              </div>
            ) : (
              <p className="food-empty-state">Todavía no registraste comidas. Creá una y agregá alimentos desde tu catálogo.</p>
            )}
          </section>
        </div>

        <aside className="food-side-column">
          <BarcodeLookup />
          <section aria-labelledby="food-catalog-title" className="plan-panel">
            <p className="eyebrow">Alimentos disponibles</p>
            <h2 id="food-catalog-title">Catálogo</h2>
            <form action="/alimentacion" className="auth-form food-search-form" method="get">
              <label htmlFor="food-query">Buscar por nombre o marca</label>
              <input id="food-query" maxLength={60} name="q" defaultValue={searchQuery} />
              <button className="button button-secondary">Buscar</button>
            </form>
            {foods.length ? (
              <ul className="food-catalog-list">
                {foods.map((food) => (
                  <li key={food.id}>
                    <strong>{food.name}</strong>
                    {food.brand ? <span>{food.brand}</span> : null}
                    <small>Base: {food.basis_quantity} {food.basis_unit} · {weightLabels[food.weight_state] ?? food.weight_state}</small>
                    <NutrientSummary calories={food.calories_kcal} carbs={food.carbs_g} fat={food.fat_g} protein={food.protein_g} />
                    <small>Fuente: {food.source_name}{food.source_reference ? ` · ${food.source_reference}` : ""}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="food-empty-state">No encontramos alimentos con esa búsqueda.</p>
            )}
          </section>
          <ManualFoodForm />
        </aside>
      </div>
    </section>
  );
}
