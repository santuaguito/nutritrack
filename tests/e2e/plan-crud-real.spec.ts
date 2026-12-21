import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const realSupabaseE2E = process.env.NUTRITRACK_E2E_REAL === "1";

if (realSupabaseE2E) {
  test("real Supabase: the existing user can create, edit, reload, and archive a plan", async ({
    page,
  }, testInfo) => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const email = process.env.E2E_SUPABASE_EMAIL;
    const password = process.env.E2E_SUPABASE_PASSWORD;
    if (!url || !key || !email || !password) {
      throw new Error("Falta configuración local para el E2E real de Supabase.");
    }

    const supabase = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({ email, password });
    expect(authError, "La cuenta configurada debe poder iniciar sesión").toBeNull();
    const userId = authData.user?.id;
    expect(userId, "Supabase debe devolver el usuario autenticado").toBeTruthy();
    if (!userId) return;

    const planName = `NutriTrack E2E ${testInfo.project.name} ${crypto.randomUUID()}`;
    const editedName = `${planName} editado`;

    try {
      await page.goto("/login?next=%2Fplan");
      await page.getByLabel("Email", { exact: true }).fill(email);
      await page.getByLabel("Contraseña", { exact: true }).fill(password);
      await page.getByRole("button", { name: "Iniciar sesión" }).click();
      await expect(page).toHaveURL(/\/plan(?:\?.*)?$/);
      await expect(
        page.getByRole("heading", { level: 1, name: "Mi plan y preferencias" }),
      ).toBeVisible();

      await page.getByLabel("Nombre", { exact: true }).first().fill(planName);
      await page.getByRole("button", { name: "Crear borrador" }).click();

      let planCard = page.locator(".plan-card").filter({
        has: page.getByRole("heading", { name: planName }),
      });
      await expect(planCard).toBeVisible();
      await planCard.getByLabel("Nombre", { exact: true }).fill(editedName);
      await planCard.getByRole("button", { name: "Guardar plan" }).click();

      planCard = page.locator(".plan-card").filter({
        has: page.getByRole("heading", { name: editedName }),
      });
      await expect(planCard).toBeVisible();
      await page.reload();

      const reloadedPlan = page.locator(".plan-card").filter({
        has: page.getByRole("heading", { name: editedName }),
      });
      await expect(reloadedPlan).toBeVisible();
      await reloadedPlan.getByRole("button", { name: "Archivar" }).click();
      await expect(reloadedPlan.getByText("Versión 1 · Archivado")).toBeVisible();
      await expect(
        reloadedPlan.getByRole("button", { name: "Archivar" }),
      ).toHaveCount(0);
      await page.reload();
      await expect(
        page
          .locator(".plan-card")
          .filter({ has: page.getByRole("heading", { name: editedName }) })
          .getByText("Versión 1 · Archivado"),
      ).toBeVisible();

      const { data: persistedPlan, error: readError } = await supabase
        .from("nutrition_plans")
        .select("id, user_id, name, status")
        .eq("user_id", userId)
        .eq("name", editedName)
        .single();
      expect(readError).toBeNull();
      expect(persistedPlan).toMatchObject({
        user_id: userId,
        name: editedName,
        status: "archived",
      });
    } finally {
      const { data: fixtures, error: fixtureReadError } = await supabase
        .from("nutrition_plans")
        .select("id")
        .eq("user_id", userId)
        .in("name", [planName, editedName]);
      if (fixtureReadError) {
        throw new Error("No se pudo localizar el plan temporal para limpiarlo.");
      }
      const ids = (fixtures ?? []).map((plan) => plan.id);
      if (ids.length > 0) {
        const { error: cleanupError } = await supabase
          .from("nutrition_plans")
          .delete()
          .eq("user_id", userId)
          .in("id", ids);
        if (cleanupError) {
          throw new Error("No se pudo borrar el plan temporal con RLS.");
        }
      }
      await supabase.auth.signOut();
    }
  });
}
