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
      roomCode: "K7M4QX9P",
      roundIdx: 0,
      chosenIndex: 1,
    },
  });
  expect(probe.status()).toBe(401);

  const telemetry = await request.post("/api/telemetry", {
    data: {
      kind: "runtime_error",
      route: "/hoje?api_key=SECRET123",
      message: "Falha para ana@example.com",
    },
  });
  expect(telemetry.status()).toBe(202);

  const cronProbe = await request.get("/api/cron/keep-alive");
  expect([401, 503]).toContain(cronProbe.status());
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

test("Expedições Cinematográficas troca missão e dispara ping de rádio", async ({
  page,
}) => {
  await page.goto("/expedicoes");
  await expect(
    page.getByRole("heading", { name: "Expedições Cinematográficas" })
  ).toBeVisible();
  await page
    .getByRole("button", { name: /Heliopausa & Pálido Ponto Azul/i })
    .click();
  await page.getByRole("button", { name: /3\. Heliopausa/i }).click();
  await expect(
    page.getByText(/16 h 54 min|16 h 55 min/i).first()
  ).toBeVisible();
  await page.getByRole("button", { name: /Enviar ping de rádio/i }).click();
  await expect(page.getByText(/ACK recebido/i)).toBeVisible({ timeout: 5000 });
});

test("Expedições 2.0 inicia voo contínuo, alterna câmera/2D e salva/retoma progresso", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/expedicoes");
  await expect(
    page.getByRole("button", { name: "1×", exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "2×", exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "4×", exact: true })
  ).toBeVisible();

  await page.getByRole("button", { name: "4×", exact: true }).click();
  await page.getByRole("button", { name: /Iniciar voo/i }).click();
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: /Pausar voo/i }).click();

  const viewToggle = page.getByRole("button", {
    name: /Visão 2D leve|Cabine 3D/i,
  });
  await expect(viewToggle).toBeVisible();
  await viewToggle.click();

  await page.reload();
  await expect(page.getByText(/Progresso salvo/i)).toBeVisible({
    timeout: 5000,
  });
  expect(pageErrors).toEqual([]);
});

test("Construa seu Foguete simula lançamento LEO com Tsiolkovsky", async ({
  page,
}) => {
  await page.goto("/foguete");
  await expect(
    page.getByRole("heading", { name: "Construa seu Foguete" })
  ).toBeVisible();
  await page
    .getByRole("button", { name: /Iniciar lançamento de teste/i })
    .click();
  await expect(page.getByText(/Missão nominal/i)).toBeVisible();
});

test("Zoom Profundo Hubble & Webb amplia imagem e abre anotação", async ({
  page,
}) => {
  await page.goto("/universo/zoom");
  await expect(
    page.getByRole("heading", { name: /Zoom Profundo Hubble/i })
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Anotação 2: Berçário estelar oculto" })
    .click();
  await expect(page.getByText("2.0×")).toBeVisible();
});

test("Calendário do Céu lista eventos 2026–2027 e fase da Lua", async ({
  page,
}) => {
  await page.goto("/universo/calendario");
  await expect(
    page.getByRole("heading", { name: "Calendário do Céu" })
  ).toBeVisible();
  await expect(page.getByText(/Eclipse Solar Total/i).first()).toBeVisible();
  await expect(page.getByText(/%/).first()).toBeVisible();
});

test("Meu Céu Agora ativa Modo Noturno Vermelho sem overflow em 390px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/meu-ceu");
  await expect(
    page.getByRole("heading", { name: "Meu Céu Agora" })
  ).toBeVisible();
  await expect(page.getByText(/Privacidade local/i)).toBeVisible();
  await page.getByRole("button", { name: /Modo noturno vermelho/i }).click();

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1
  );
  expect(hasOverflow).toBe(false);
});

test("Páginas de privacidade, termos e responsáveis carregam como rascunho", async ({
  page,
}) => {
  await page.goto("/privacidade");
  await expect(
    page.getByRole("heading", { name: "Política de Privacidade" })
  ).toBeVisible();
  await expect(page.getByText(/Rascunho/i).first()).toBeVisible();

  await page.goto("/termos");
  await expect(
    page.getByRole("heading", { name: "Termos de Uso" })
  ).toBeVisible();

  await page.goto("/responsaveis");
  await expect(
    page.getByRole("heading", { name: "Guia para Responsáveis" })
  ).toBeVisible();
});

test("Dashboard /hoje renderiza cabeçalho e seções sem erros", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/hoje");
  await expect(
    page.getByRole("heading", { name: /Próximos Lançamentos Espaciais/i })
  ).toBeVisible({ timeout: 15000 });
  expect(pageErrors).toEqual([]);
});

test("Configurações da Nave bloqueia atalhos de gameplay e Inspetor 3D abre via F8", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("cosmos:welcome-seen-v1", "1");
  });
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/");
  await page.getByRole("button", { name: "Configurações da Nave" }).click();
  await expect(
    page.getByRole("heading", { name: "Configurações da Nave" })
  ).toBeVisible();

  const zeroGBtn = page.getByRole("button", { name: /Gravidade Zero/i });
  const initialZeroG = await zeroGBtn.getAttribute("aria-pressed");
  // Pressionar G com modal aberto NÃO deve alterar Zero-G
  await page.keyboard.press("KeyG");
  await expect(zeroGBtn).toHaveAttribute(
    "aria-pressed",
    initialZeroG ?? "false"
  );

  // Fechar com Escape
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("heading", { name: "Configurações da Nave" })
  ).toBeHidden();

  // Atalho F8 abre o Inspetor de Cena 3D
  await page.keyboard.press("F8");
  await expect(
    page.getByRole("complementary", { name: "Inspetor de cena 3D" })
  ).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("Sala de Testes de Movimento /teste-movimento executa rampa, Zero-G e resgate anti-void", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/teste-movimento");
  await expect(
    page.getByRole("heading", { name: "Sala de Testes de Movimento" })
  ).toBeVisible();

  await page.getByRole("button", { name: "Subir Rampa" }).click();
  await page.getByRole("button", { name: "Alternar Zero-G" }).click();
  await expect(
    page.getByRole("button", { name: "Alternar Zero-G" })
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Alternar Zero-G" }).click();

  await page
    .getByRole("button", { name: /Testar Queda \/ Resgate Anti-Void/i })
    .click();
  await expect
    .poll(
      async () =>
        Number(
          (await page.getByTestId("sandbox-rescued-count").textContent()) ?? "0"
        ),
      { timeout: 6000 }
    )
    .toBeGreaterThanOrEqual(1);

  expect(pageErrors).toEqual([]);
});

test("Painel sobreposto S1 mantém a nave 3D montada, navega internamente com migalhas e fecha com Esc", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("cosmos:welcome-seen-v1", "1");
  });
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/");
  const ship = page.locator("[data-ship-mount-id]");
  await expect(ship).toBeVisible();
  await expect(ship).toHaveAttribute("data-ship-mount-id", /^ship-\d+$/);
  const initialMountId = await ship.getAttribute("data-ship-mount-id");
  expect(initialMountId).toBeTruthy();
  await expect(ship).toHaveAttribute("data-ship-paused", "false");

  // Abre Academia via topo da nave (intercepta /academia sem desmontar o 3D)
  await page.getByRole("button", { name: /Academia/i }).click();
  await expect(page).toHaveURL(/\/academia$/);
  const dialog = page.getByTestId("inworld-panel-dialog");
  await expect(dialog).toBeVisible();
  await expect(ship).toHaveAttribute("data-ship-mount-id", initialMountId!);
  await expect(ship).toHaveAttribute("data-ship-paused", "true");

  // Fecha com Escape e confirma retorno à nave montada e retomada
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
  await expect(ship).toHaveAttribute("data-ship-mount-id", initialMountId!);
  await expect(ship).toHaveAttribute("data-ship-paused", "false");

  // Navega via terminal da Ponte -> /universo -> /foguete e volta com Voltar do navegador
  await page.keyboard.press("KeyE");
  await page.getByRole("link", { name: "Universo", exact: true }).click();
  await expect(page).toHaveURL(/\/universo$/);
  await expect(dialog).toBeVisible();
  await expect(ship).toHaveAttribute("data-ship-mount-id", initialMountId!);

  await dialog.getByRole("link", { name: /Construa seu Foguete/i }).click();
  await expect(page).toHaveURL(/\/foguete$/);
  await expect(
    dialog.getByRole("navigation", { name: "Caminho no painel" })
  ).toContainText("Foguete");
  await expect(ship).toHaveAttribute("data-ship-mount-id", initialMountId!);

  await page.goBack();
  await expect(page).toHaveURL(/\/universo$/);
  await expect(ship).toHaveAttribute("data-ship-mount-id", initialMountId!);

  expect(pageErrors).toEqual([]);
});

test("Acesso direto a /foguete e /academia abre página completa sem painel modal; mobile usa folha inferior", async ({
  page,
}) => {
  await page.goto("/foguete");
  await expect(
    page.getByRole("heading", { name: "Construa seu Foguete" })
  ).toBeVisible();
  await expect(page.getByTestId("inworld-panel-dialog")).toHaveCount(0);

  await page.goto("/academia");
  await expect(page.getByTestId("inworld-panel-dialog")).toHaveCount(0);
  await expect(page.getByText(/Academia|Trilhas/i).first()).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    window.localStorage.setItem("cosmos:welcome-seen-v1", "1");
  });
  await page.goto("/");
  await page.getByRole("button", { name: /Cultura/i }).click();
  await expect(page).toHaveURL(/\/cultura$/);
  await expect(page.getByTestId("inworld-panel-dialog")).toBeVisible();

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1
  );
  expect(hasOverflow).toBe(false);
});

test("Estágio S2: atalhos de emote do astronauta (B/J) e exterior 3D rodam sem erros", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("cosmos:welcome-seen-v1", "1");
  });
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/");
  const ship = page.locator("[data-ship-mount-id]");
  await expect(ship).toBeVisible();
  await expect(ship).toHaveAttribute("data-ship-mount-id", /^ship-\d+$/);

  await page.keyboard.press("KeyB");
  await expect(page.getByText(/Astro: acenando/i)).toBeVisible();

  await page.keyboard.press("KeyJ");
  await expect(page.getByText(/Astro: comemorando/i)).toBeVisible();

  await page.keyboard.press("F8");
  await expect(
    page.getByRole("complementary", { name: "Inspetor de cena 3D" })
  ).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("Estágio S3: Mapa Galáctico 2D abre no painel sobreposto, viaja simulado e alterna lista acessível", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("cosmos:welcome-seen-v1", "1");
  });
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/");
  const ship = page.locator("[data-ship-mount-id]");
  await expect(ship).toBeVisible();
  await expect(ship).toHaveAttribute("data-ship-mount-id", /^ship-\d+$/);
  const initialMount = await ship.getAttribute("data-ship-mount-id");

  await page.getByRole("button", { name: /Mapa da Nave/i }).click();
  await page.getByRole("button", { name: /Abrir Mapa Galáctico 2D/i }).click();

  await expect(page).toHaveURL(/\/mapa-universo$/);
  await expect(page.getByTestId("inworld-panel-dialog")).toBeVisible();
  await expect(page.getByTestId("map-scale-bar")).toBeVisible();
  await expect(ship).toHaveAttribute("data-ship-mount-id", initialMount ?? "");

  // Troca faixa semântica e busca Andrômeda
  await page.getByRole("button", { name: /5\. Grupo Local/i }).click();
  await page
    .getByRole("searchbox", { name: /Buscar objeto no Mapa do Universo 2D/i })
    .fill("Andrômeda");
  await page.getByRole("button", { name: "Andrômeda (M31)" }).first().click();

  // Viagem simulada
  await page
    .getByRole("button", { name: /Viajar até aqui \(Simulado\)/i })
    .click();
  await expect(
    page.getByText(/registrado no Códice|Chegada simulada/i)
  ).toBeVisible({
    timeout: 6000,
  });

  // Lista acessível por teclado
  await page.getByRole("tab", { name: /Lista acessível/i }).click();
  await expect(page.getByRole("table")).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("Estágio S3: Kit de Mini-Jogos 2D cumpre contrato e valida pontuação no servidor", async ({
  page,
  request,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("cosmos:welcome-seen-v1", "1");
  });

  // API rejeita payload adulterado (acertos > total)
  const badRes = await request.post("/api/minigames/score", {
    data: {
      gameId: "qual-e-maior",
      acertos: 10,
      total: 6,
      durationSec: 20,
    },
  });
  expect(badRes.status()).toBe(400);

  let scoreApiStatus = 0;
  page.on("response", (res) => {
    if (res.url().includes("/api/minigames/score")) {
      scoreApiStatus = res.status();
    }
  });

  await page.goto("/academia?tab=minijogos&jogo=qual-e-maior");
  await page.getByTestId("minigame-start-btn").click();

  // Testa Pausar e Retomar
  await page.getByRole("button", { name: /^Pausar$/i }).click();
  await expect(page.getByText("Jogo pausado")).toBeVisible();
  await page
    .getByRole("status")
    .getByRole("button", { name: /^Retomar$/i })
    .click();

  // Completa as 6 duplas
  for (let i = 0; i < 6; i++) {
    await page.getByTestId("size-choice-left").click();
    await page.getByTestId("size-next-btn").click();
  }

  await expect(page.getByTestId("minigame-result")).toBeVisible();
  await expect(page.getByText(/O que você aprendeu:/i)).toBeVisible();
  await expect.poll(() => scoreApiStatus, { timeout: 5000 }).toBe(200);
});

test("Estágio S4: fichas diferenciadas de Mercúrio, Júpiter e Plutão exibem identidade, perigo, missões e luas", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  // Mercúrio: O que o torna único + missão + colecionável + easter egg
  await page.goto("/universo/mercurio");
  await expect(page.getByTestId("world-unique-card")).toContainText(
    /Gelo de água/i
  );
  await page.getByRole("button", { name: /Medir gelo polar/i }).click();
  await expect(
    page.getByText(/MESSENGER confirmou depósitos de gelo/i)
  ).toBeVisible();
  await page.getByRole("button", { name: /Coletar \(\+40 XP\)/i }).click();
  await expect(page.getByRole("button", { name: "Coletado" })).toBeVisible();
  await page.getByRole("button", { name: /Investigar \(\+25 XP\)/i }).click();
  await expect(page.getByText(/Um ano menor que o dia solar/i)).toBeVisible();

  // Júpiter: sem superfície sólida + luas Io, Europa e Ganimedes
  await page.goto("/universo/jupiter");
  await expect(page.getByTestId("world-unique-card")).toContainText(
    /Sem superfície sólida/i
  );
  await expect(page.getByText("Io", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Europa", { exact: true }).first()).toBeVisible();
  await expect(
    page.getByText("Ganimedes", { exact: true }).first()
  ).toBeVisible();

  // Plutão: coração de nitrogênio + New Horizons
  await page.goto("/universo/plutao");
  await expect(page.getByTestId("world-unique-card")).toContainText(
    /Sputnik Planitia/i
  );
  await expect(page.getByText(/New Horizons/i).first()).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("Estágio S4: luas (Titã) e planetas (Marte) rodam sem overflow em 390px e sincronizam no Códice", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/universo/tita");
  await expect(page.getByTestId("world-unique-card")).toBeVisible();
  const hasOverflowTita = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1
  );
  expect(hasOverflowTita).toBe(false);

  await page.goto("/universo/marte");
  await expect(page.getByTestId("world-unique-card")).toContainText(
    /Olympus Mons/i
  );
  await page.getByRole("button", { name: /Coletar \(\+40 XP\)/i }).click();

  await page.goto("/academia?tab=codice");
  await expect(page.getByText(/Mundos S4: 1\/17 colecionáveis/i)).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("Estágio S5: Expedições 2.0 integradas ao voo de foguete 3D (cabine, voo, rádio, salvar/retomar)", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/sistema-solar?modo=foguete&expedicao=marte-hohmann");
  const overlay = page.getByTestId("rocket-expedition-overlay");
  await expect(overlay).toBeVisible();
  await expect(page.getByTestId("expedition-cinematic-banner")).toBeVisible();

  await overlay.getByRole("button", { name: "4×", exact: true }).click();
  await overlay.getByRole("button", { name: /Iniciar voo/i }).click();
  await page.waitForTimeout(600);
  await overlay.getByRole("button", { name: /Pausar voo/i }).click();

  await overlay
    .getByRole("button", { name: /Enviar ping de rádio à Terra/i })
    .click();
  await expect(overlay.getByText(/ACK recebido/i)).toBeVisible({
    timeout: 5000,
  });

  const camToggle = overlay.getByRole("button", {
    name: /Foguete 3ª pessoa|Cabine 1ª pessoa/i,
  });
  await expect(camToggle).toBeVisible();
  await camToggle.click();

  await page.reload();
  const reloadedOverlay = page.getByTestId("rocket-expedition-overlay");
  await expect(reloadedOverlay.getByText(/Progresso salvo/i)).toBeVisible({
    timeout: 5000,
  });
  await reloadedOverlay.getByRole("button", { name: /^Retomar$/i }).click();

  expect(pageErrors).toEqual([]);
});

test("Estágio S5: viagem além do Sistema Solar abre Mapa 2D com salto simulado e sem overflow em 390px", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  await page.goto("/sistema-solar?modo=foguete&expedicao=terra-lua");
  const overlay = page.getByTestId("rocket-expedition-overlay");
  await expect(overlay).toBeVisible();

  await overlay
    .getByRole("tab", { name: /Além do Sistema Solar \(Mapa 2D\)/i })
    .click();
  await overlay
    .getByTestId("deep-exp-proxima-centauri-2d")
    .getByRole("button", { name: /Saltar no Mapa 2D \(Simulado\)/i })
    .click();

  await expect(page).toHaveURL(
    /\/mapa-universo\?destino=proxima-centauri&salto=1/
  );
  await expect(page.getByTestId("map-scale-bar")).toBeVisible();
  await expect(
    page.getByText(/registrado no Códice|Chegada simulada|Viagem simulada/i)
  ).toBeVisible({ timeout: 6000 });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/sistema-solar?modo=foguete&expedicao=terra-lua");
  await expect(page.getByTestId("rocket-expedition-overlay")).toBeVisible();
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 1
  );
  expect(hasOverflow).toBe(false);

  expect(pageErrors).toEqual([]);
});
