import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { spawn } from "node:child_process";

const backendPort = 54321;
const nextPort = 3101;
const e2eUserId = "a1111111-1111-4111-8111-111111111111";
let plans = [];
let planItems = [];
let foods = [
  {
    id: "f1111111-1111-4111-8111-111111111111",
    owner_user_id: null,
    name: "Arroz de prueba",
    brand: null,
    barcode: null,
    basis_quantity: 100,
    basis_unit: "g",
    weight_state: "cooked",
    calories_kcal: 130,
    protein_g: 2.7,
    carbs_g: 28,
    fat_g: 0.3,
    saturated_fat_g: null,
    sugars_g: null,
    fiber_g: null,
    salt_g: null,
    sodium_mg: null,
    source_name: "Fixture E2E",
    source_reference: null,
    ingredients_text: null,
    allergens_text: null,
    additives_text: null,
    image_url: null,
    source_updated_at: null,
    fetched_at: null,
  },
];
let meals = [];
let mealItems = [];

function send(response, status, body, headers = {}) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    ...headers,
  });
  response.end(body === undefined ? "" : JSON.stringify(body));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("end", () => {
      if (!body) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}

function matches(row, searchParams) {
  for (const [key, expression] of searchParams.entries()) {
    if (key === "select" || key === "order" || key === "limit") continue;
    if (expression.startsWith("eq.")) {
      if (String(row[key]) !== expression.slice(3)) return false;
      continue;
    }
    if (expression.startsWith("in.(") && expression.endsWith(")")) {
      const values = expression.slice(4, -1).split(",");
      if (!values.includes(String(row[key]))) return false;
      continue;
    }
  }
  return true;
}

function sortRows(rows, orderExpression) {
  if (!orderExpression) return rows;
  const order = orderExpression.split(",");
  return [...rows].sort((left, right) => {
    for (const clause of order) {
      const [field, direction] = clause.split(".");
      const comparison = String(left[field] ?? "").localeCompare(
        String(right[field] ?? ""),
      );
      if (comparison !== 0) {
        return direction === "desc" ? -comparison : comparison;
      }
    }
    return 0;
  });
}

async function handleRest(request, response, url) {
  const table = url.pathname.slice("/rest/v1/".length);
  if (table === "rpc/create_nutrition_plan_version" && request.method === "POST") {
    const body = await readJson(request);
    const source = plans.find(
      (plan) =>
        plan.id === body?.p_source_plan_id && plan.user_id === e2eUserId,
    );
    if (!source) {
      send(response, 403, {
        code: "42501",
        message: "Plan not found or inaccessible",
      });
      return;
    }
    const siblings = plans.filter(
      (plan) => plan.user_id === e2eUserId && plan.name === source.name,
    );
    const nextPlan = {
      ...source,
      id: randomUUID(),
      version: Math.max(...siblings.map((plan) => plan.version)) + 1,
      starts_on: body.p_starts_on,
      status: "draft",
    };
    plans.push(nextPlan);
    planItems.push(
      ...planItems
        .filter((item) => item.plan_id === source.id)
        .map((item) => ({ ...item, id: randomUUID(), plan_id: nextPlan.id })),
    );
    send(response, 200, nextPlan.id);
    return;
  }

  if (!["nutrition_plans", "nutrition_plan_items", "user_preferences", "daily_targets"].includes(table)) {
    if (!["foods", "meals", "meal_items"].includes(table)) {
      send(response, 404, { message: "Unknown mock table" });
      return;
    }
  }

  if (request.method === "GET") {
    let rows =
      table === "nutrition_plans"
        ? plans
        : table === "nutrition_plan_items"
          ? planItems
          : table === "user_preferences"
            ? [
                {
                  user_id: e2eUserId,
                  dietary_exclusions: [],
                  units: "metric",
                  water_goal_ml: 2500,
                  beef_meals_per_week_limit: null,
                },
              ]
            : table === "foods"
              ? foods
              : table === "meals"
                ? meals.map((meal) => ({
                    ...meal,
                    meal_items: mealItems.filter((item) => item.meal_id === meal.id),
                  }))
                : table === "meal_items"
                  ? mealItems
                  : [];
    rows = rows.filter((row) => matches(row, url.searchParams));
    rows = sortRows(rows, url.searchParams.get("order"));
    send(response, 200, rows);
    return;
  }

  if (request.method === "POST" && table === "nutrition_plans") {
    const body = await readJson(request);
    const created = { id: randomUUID(), ...body };
    plans.push(created);
    send(response, 201, undefined, { prefer: "return=minimal" });
    return;
  }

  if (request.method === "POST" && ["foods", "meals", "meal_items"].includes(table)) {
    const body = await readJson(request);
    const tableRows = table === "foods" ? foods : table === "meals" ? meals : mealItems;
    const created = { id: randomUUID(), ...body };
    tableRows.push(created);
    send(response, 201, undefined, { prefer: "return=minimal" });
    return;
  }

  if (request.method === "DELETE" && ["foods", "meals", "meal_items"].includes(table)) {
    const tableRows = table === "foods" ? foods : table === "meals" ? meals : mealItems;
    const removed = tableRows.filter((row) => matches(row, url.searchParams));
    const removedIds = new Set(removed.map((row) => row.id));
    const kept = tableRows.filter((row) => !removedIds.has(row.id));
    if (table === "foods") foods = kept;
    if (table === "meals") {
      meals = kept;
      mealItems = mealItems.filter((item) => !removedIds.has(item.meal_id));
    }
    if (table === "meal_items") mealItems = kept;
    send(response, 200, removed);
    return;
  }

  if (request.method === "PATCH") {
    const body = await readJson(request);
    const tableRows = table === "nutrition_plans" ? plans : table === "nutrition_plan_items" ? planItems : table === "foods" ? foods : table === "meals" ? meals : mealItems;
    const changed = tableRows.filter((row) => matches(row, url.searchParams));
    for (const row of changed) Object.assign(row, body);
    const returnsRepresentation = request.headers.prefer?.includes(
      "return=representation",
    );
    if (!returnsRepresentation) {
      send(response, 204);
      return;
    }
    if (request.headers.accept?.includes("vnd.pgrst.object+json")) {
      send(response, 200, changed[0] ?? null);
      return;
    }
    send(response, 200, changed);
    return;
  }

  send(response, 405, { message: "Unsupported mock method" });
}

const backend = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", `http://localhost:${backendPort}`);
    if (url.pathname === "/__test/reset" && request.method === "POST") {
      const userId = url.searchParams.get("user_id");
      const removedPlanIds = new Set(
        plans.filter((plan) => plan.user_id === userId).map((plan) => plan.id),
      );
      plans = plans.filter((plan) => plan.user_id !== userId);
      planItems = planItems.filter((item) => !removedPlanIds.has(item.plan_id));
      const removedMealIds = new Set(meals.filter((meal) => meal.user_id === userId).map((meal) => meal.id));
      meals = meals.filter((meal) => meal.user_id !== userId);
      mealItems = mealItems.filter((item) => !removedMealIds.has(item.meal_id));
      foods = foods.filter((food) => food.owner_user_id !== userId);
      send(response, 200, { ok: true });
      return;
    }
    if (url.pathname === "/__test/state" && request.method === "GET") {
      const userId = url.searchParams.get("user_id");
      const userPlans = plans.filter((plan) => plan.user_id === userId);
      const userPlanIds = new Set(userPlans.map((plan) => plan.id));
      send(response, 200, {
        plans: userPlans,
        planItems: planItems.filter((item) => userPlanIds.has(item.plan_id)),
        meals: meals.filter((meal) => meal.user_id === userId),
        mealItems: mealItems.filter((item) => userPlanIds.has(item.meal_id) || meals.some((meal) => meal.id === item.meal_id && meal.user_id === userId)),
        foods: foods.filter((food) => food.owner_user_id === null || food.owner_user_id === userId),
      });
      return;
    }
    if (url.pathname.startsWith("/rest/v1/")) {
      await handleRest(request, response, url);
      return;
    }
    send(response, 404, { message: "Unknown mock endpoint" });
  } catch (error) {
    console.error("Mock Supabase request failed", error);
    send(response, 500, { message: "Mock Supabase request failed" });
  }
});

await new Promise((resolve, reject) => {
  backend.once("error", reject);
  backend.listen(backendPort, "127.0.0.1", resolve);
});

const next = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "--hostname", "localhost", "--port", String(nextPort)],
  {
    env: {
      ...process.env,
      NUTRITRACK_E2E: "1",
      NEXT_PUBLIC_SUPABASE_URL: `http://localhost:${backendPort}`,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "e2e-local-publishable-key",
      NEXT_PUBLIC_SITE_URL: `http://localhost:${nextPort}`,
    },
    stdio: "inherit",
  },
);

function stop() {
  next.kill("SIGTERM");
  backend.close();
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
next.on("exit", (code) => {
  backend.close();
  process.exit(code ?? 1);
});
