import { expect, test } from "@playwright/test";

const supabaseUrl = "http://localhost:54321";
test("an authenticated user can create, edit, archive, and reload a plan", async ({
  page,
}, testInfo) => {
  const userId =
    testInfo.project.name === "mobile"
      ? "b2222222-2222-4222-8222-222222222222"
      : "a1111111-1111-4111-8111-111111111111";
  await fetch(`${supabaseUrl}/__test/reset?user_id=${userId}`, {
    method: "POST",
  });
  await page.setExtraHTTPHeaders({
    "x-nutritrack-e2e-user": userId,
  });
  await page.goto("/plan");
  await expect(
    page.getByRole("heading", { level: 1, name: "Mi plan y preferencias" }),
  ).toBeVisible();

  await page.getByLabel("Nombre", { exact: true }).first().fill("Plan E2E inicial");
  await page.getByRole("button", { name: "Crear borrador" }).click();

  const planCard = page.locator(".plan-card").filter({
    has: page.getByRole("heading", { name: "Plan E2E inicial" }),
  });
  await expect(planCard).toBeVisible();

  await planCard.getByLabel("Nombre", { exact: true }).fill("Plan E2E editado");
  await planCard.getByRole("button", { name: "Guardar plan" }).click();
  const editedPlanCard = page.locator(".plan-card").filter({
    has: page.getByRole("heading", { name: "Plan E2E editado" }),
  });
  await expect(
    editedPlanCard.getByRole("heading", { name: "Plan E2E editado" }),
  ).toBeVisible();

  await page.reload();
  const reloadedPlan = page.locator(".plan-card").filter({
    has: page.getByRole("heading", { name: "Plan E2E editado" }),
  });
  await expect(reloadedPlan).toBeVisible();

  await reloadedPlan.getByRole("button", { name: "Archivar" }).click();
  await expect(reloadedPlan.getByText("Versión 1 · Archivado")).toBeVisible();
  await expect(
    reloadedPlan.getByRole("button", { name: "Archivar" }),
  ).toHaveCount(0);

  await page.reload();
  const archivedPlan = page.locator(".plan-card").filter({
    has: page.getByRole("heading", { name: "Plan E2E editado" }),
  });
  await expect(archivedPlan.getByText("Versión 1 · Archivado")).toBeVisible();

  const stateResponse = await fetch(
    `${supabaseUrl}/__test/state?user_id=${userId}`,
  );
  const state = (await stateResponse.json()) as {
    plans: Array<{ name: string; status: string; user_id: string }>;
  };
  expect(state.plans).toEqual([
    expect.objectContaining({
      name: "Plan E2E editado",
      status: "archived",
      user_id: userId,
    }),
  ]);
});
