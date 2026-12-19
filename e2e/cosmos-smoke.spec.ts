import { expect, test } from "@playwright/test";

test("Acessibilidade aplica Fonte para Dislexia e Alto Contraste via navbar", async ({
  page,
}) => {
  await page.goto("/universo");
  await page.getByRole("button", { name: /Acessibilidade/i }).click();

  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Fonte para dislexia" }).click();
  await page.getByRole("button", { name: "Alto contraste" }).click();

  const attrs = await page.evaluate(() => ({
    dyslexia: document.documentElement.dataset.a11yDyslexia,
    contrast: document.documentElement.dataset.a11yContrast,
  }));
  expect(attrs.dyslexia).toBe("true");
  expect(attrs.contrast).toBe("high");
});

test("Enciclopédia em /universo carrega catálogo e filtra busca sem acento", async ({
  page,
}) => {
  await page.goto("/universo");
  await expect(
    page.getByRole("heading", { name: /Enciclopédia Completa/i })
  ).toBeVisible();
  const search = page.getByRole("searchbox", { name: "Buscar verbete" });
  await search.fill("alcantara");
  await expect(page.getByText(/Alcântara/i).first()).toBeVisible();
});

test("Cúpula /sistema-solar carrega sem título duplicado e sem erros de página", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/sistema-solar");
  const title = await page.title();
  expect(title).toContain("Cosmos");
  expect(title).not.toContain("| Cosmos | Cosmos");
  expect(pageErrors).toEqual([]);
});

test("APIs de pontuação no servidor e telemetria privada respondem com segurança", async ({
  request,
}) => {
  const probe = await request.post("/api/quiz/party/score", {
    data: {
      roomCode: "MARS74",
      trackId: "misto",
      roundIdx: 0,
      chosenIndex: -1,
      elapsedMs: 15000,
    },
  });
  expect(probe.ok()).toBeTruthy();
  const probeJson = (await probe.json()) as {
    correct: boolean;
    pointsEarned: number;
  };
  expect(probeJson.correct).toBe(false);
  expect(probeJson.pointsEarned).toBe(0);

  const telemetry = await request.post("/api/telemetry", {
    data: {
      kind: "runtime_error",
      route: "/hoje?api_key=SECRET123",
      message: "Falha para ana@example.com",
    },
  });
  expect(telemetry.status()).toBe(202);
});

test("Rota inexistente retorna 404 Sinal perdido com citação histórica da Apollo 13", async ({
  page,
}) => {
  const response = await page.goto("/rota-inexistente-e2e-404");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Sinal perdido" })
  ).toBeVisible();
  await expect(page.getByText(/Houston, we've had a problem/i)).toBeVisible();
});
