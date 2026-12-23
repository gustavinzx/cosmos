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

test("Verbete público SEO carrega JSON-LD, abre glossário e gera OG PNG", async ({
  page,
  request,
}) => {
  await page.goto("/universo/enciclopedia/brasil-meteorito-do-bendego");
  await expect(
    page.getByRole("heading", { name: "Meteorito do Bendegó" })
  ).toBeVisible();

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(jsonLd).toContain("DefinedTerm");
  expect(jsonLd).toContain("Meteorito do Bendegó");

  await page.getByRole("button", { name: /siderito/i }).click();
  await expect(
    page.getByRole("complementary", { name: /Definição de Siderito/i })
  ).toBeVisible();

  const ogResponse = await request.get(
    "/api/og/verbete/brasil-meteorito-do-bendego"
  );
  expect(ogResponse.status()).toBe(200);
  expect(ogResponse.headers()["content-type"]).toContain("image/png");
});

test("Comparador de Tamanhos calcula razão Sol × Terra e troca preset para VY Canis Majoris", async ({
  page,
}) => {
  await page.goto("/universo/comparador");
  await expect(
    page.getByRole("heading", { name: "Comparador de Tamanhos" })
  ).toBeVisible();
  await expect(page.getByText("109,3×")).toBeVisible();

  await page.getByRole("button", { name: "Sol × VY Canis Majoris" }).click();
  await expect(page.getByText(/1\.418×/)).toBeVisible();
});

test("Hub Brasil no Espaço carrega marcos oficiais sem overflow horizontal em 390px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/brasil-no-espaco");
  await expect(
    page.getByRole("heading", { name: "Brasil no Espaço", exact: true })
  ).toBeVisible();
  await expect(
    page.getByText(/Agência Espacial Brasileira/i).first()
  ).toBeVisible();
  await expect(page.getByText(/Alcântara/i).first()).toBeVisible();
  await expect(page.getByText(/Bendegó/i).first()).toBeVisible();

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1
  );
  expect(hasOverflow).toBe(false);
});
