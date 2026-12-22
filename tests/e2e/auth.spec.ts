import { expect, test } from "@playwright/test";

test("registration explains email verification without submitting a request", async ({
  page,
}) => {
  await page.goto("/registro");

  await expect(
    page.getByRole("heading", { level: 1, name: "Crear una cuenta" }),
  ).toBeVisible();
  await expect(
    page.getByText("Te enviaremos un enlace para confirmar tu email antes de acceder."),
  ).toBeVisible();
  await expect(
    page.getByRole("checkbox", { name: "Confirmo que tengo 18 años o más." }),
  ).toHaveAttribute("required", "");
  await expect(page.getByRole("textbox", { name: "Email" })).toBeVisible();
});

test("private modules redirect unauthenticated visitors to login", async ({
  page,
}) => {
  await page.goto("/plan");

  await expect(page).toHaveURL(/\/login\?next=/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Iniciar sesión" }),
  ).toBeVisible();
  await expect(page.locator('input[name="next"]')).toHaveValue("/plan");
});

test("registration validates passwords before contacting Supabase", async ({
  page,
}) => {
  await page.goto("/registro");
  await page.getByRole("textbox", { name: "Email" }).fill("tester@example.test");
  await page.getByLabel("Contraseña", { exact: true }).fill("long-enough-password");
  await page
    .getByLabel("Repetí la contraseña")
    .fill("different-password");
  await page.getByRole("checkbox", { name: "Confirmo que tengo 18 años o más." }).check();
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  await expect(page.getByText("Revisá los datos ingresados.", { exact: true })).toBeVisible();
  await expect(page.locator("#passwordConfirmation-error")).toHaveText(
    "Las contraseñas no coinciden.",
  );
});
