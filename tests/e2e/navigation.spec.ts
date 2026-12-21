import { expect, test } from "@playwright/test";

test("home loads and the public directory lists the modules", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: /pequeños pasos/i }),
  ).toBeVisible();
  const horizontalOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(horizontalOverflow).toBe(false);
  await expect(
    page.getByRole("link", { name: "Conocer las secciones" }),
  ).toHaveAttribute("href", "/secciones");
  const planCard = page.locator(".space-card").filter({ hasText: "Mi plan" });
  await expect(planCard).toHaveAttribute("href", "/plan");
  await expect(planCard).toContainText("Disponible");
  await page.goto("/secciones");

  await expect(page).toHaveURL(/\/secciones$/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Todas las secciones",
    }),
  ).toBeVisible();
  await expect(
    page.locator(".directory-grid").getByRole("link", { name: /^Agua/ }),
  ).toHaveAttribute("href", "/agua");
  const planDirectoryCard = page
    .locator(".directory-grid")
    .getByRole("link", { name: /Mi plan/ });
  await expect(planDirectoryCard).toContainText("Disponible");
});

test("unknown routes show the not-found page", async ({ page }) => {
  await page.goto("/seccion-inexistente");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Este camino todavía no existe",
    }),
  ).toBeVisible();
});
