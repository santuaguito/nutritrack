import { expect, test } from "@playwright/test";

const supabaseUrl = "http://localhost:54321";

test("a user can create a food and meal, confirm a portion, edit it, and delete the meal", async ({ page }, testInfo) => {
  const userId =
    testInfo.project.name === "mobile"
      ? "d4444444-4444-4444-8444-444444444444"
      : "c3333333-3333-4333-8333-333333333333";
  await fetch(`${supabaseUrl}/__test/reset?user_id=${userId}`, { method: "POST" });
  await page.setExtraHTTPHeaders({ "x-nutritrack-e2e-user": userId });
  await page.goto("/alimentacion");
  await expect(page.getByRole("heading", { level: 1, name: "Alimentación" })).toBeVisible();

  await page.getByText("Agregar alimento manualmente").click();
  const foodForm = page.locator(".food-manual-form form");
  await foodForm.getByLabel("Nombre").fill("Avena E2E");
  await foodForm.getByLabel("Fuente de los datos").fill("Etiqueta E2E");
  await foodForm.getByLabel("Proteínas (g)").fill("13.2");
  await foodForm.getByRole("button", { name: "Guardar alimento" }).click();
  await expect(page.getByText("El alimento se agregó a tu catálogo.")).toBeVisible();

  const mealForm = page.locator(".food-main-column > form").first();
  await mealForm.getByLabel("Comida").selectOption("breakfast");
  await mealForm.getByRole("button", { name: "Crear comida" }).click();
  const mealCard = page.locator(".food-meal-card").first();
  await expect(mealCard.getByRole("heading", { name: "Desayuno" })).toBeVisible();
  await mealCard.getByLabel("Alimento del catálogo").selectOption({ label: "Avena E2E" });
  await mealCard.getByLabel("Cantidad", { exact: true }).fill("40");
  await mealCard.getByRole("button", { name: "Confirmar y agregar" }).click();
  await expect(mealCard.locator(".food-meal-item").getByText("Avena E2E")).toBeVisible();
  await expect(mealCard.getByText("Proteínas")).toBeVisible();
  await expect(mealCard.getByText("5.28 g")).toBeVisible();

  const itemForm = mealCard.locator(".food-item-edit-form");
  await itemForm.getByLabel("Cantidad (g)").fill("60");
  await itemForm.getByRole("button", { name: "Guardar cantidad" }).click();
  await expect(mealCard.getByText("7.92 g")).toBeVisible();
  await page.reload();
  await expect(page.locator(".food-meal-card").first().getByLabel("Cantidad (g)")).toHaveValue("60");

  page.once("dialog", (dialog) => dialog.accept());
  await page.locator(".food-meal-card").first().getByRole("button", { name: "Eliminar comida" }).click();
  await expect(page.getByText("Todavía no registraste comidas.")).toBeVisible();

  const stateResponse = await fetch(`${supabaseUrl}/__test/state?user_id=${userId}`);
  const state = (await stateResponse.json()) as {
    meals: unknown[];
    foods: Array<{ name: string; owner_user_id: string }>;
    mealItems: unknown[];
  };
  expect(state.meals).toHaveLength(0);
  expect(state.mealItems).toHaveLength(0);
  expect(state.foods).toContainEqual(
    expect.objectContaining({ name: "Avena E2E", owner_user_id: userId }),
  );
});
