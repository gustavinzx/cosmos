# Catálogo e Auditoria de Assets 3D — Cosmos 4.0 "Nave" (Estágio N0)

> Auditoria completa das duas fontes aprovadas pelo projeto: **NASA Science 3D Resources** e **Coleção Planets no Sketchfab (`baxterbaxter`)**. Todos os 45 itens da coleção do Sketchfab foram consultados diretamente via Sketchfab Data API v3 em `2026-12-14` para conferência exata de licença e disponibilidade de download.

---

## Regra Inegociável de Licença

- **Permitido:** `CC0`, `CC BY 4.0` e `NASA Public Domain` (_NASA Media Usage Guidelines_, sem uso da insígnia institucional como marca).
- **Proibido:** `CC BY-NC`, `CC BY-ND`, `CC BY-SA` (copyleft ShareAlike evitado neste projeto), `Standard` / `Editorial` ou licença indefinida.
- O download de modelos no Sketchfab exige conta logada no navegador; por isso **o download manual fica com o Gustavo**, salvando os `.glb` originais em `assets-brutos/`. O script `npm run assets:optimize` comprime, converte texturas em WebP/1k–2k e valida os limites em `public/models/` (`≤ 2.048 KB` planeta/lua, `≤ 3.072 KB` missão).

---

## 1. Modelos Aprovados no Sketchfab (Aguardando Download em `assets-brutos/`)

Fonte da coleção: `https://sketchfab.com/baxterbaxter/collections/planets-82b7abd4e0644304b65fdc5af7d0aa72`

| Destino em `assets-brutos/` | Corpo / Uso na Cúpula    | Nome no Sketchfab                      | Autor              | Licença Verificada | Faces Originais | URL Oficial do Modelo                                                                               |
| :-------------------------- | :----------------------- | :------------------------------------- | :----------------- | :----------------- | :-------------: | :-------------------------------------------------------------------------------------------------- |
| `sol.glb`                   | Sol (Cúpula + Ponte)     | `Sun`                                  | SebastianSosnowski | `CC BY 4.0`        |     `7.936`     | https://sketchfab.com/3d-models/sun-9ef1c68fbb944147bcfcc891d3912645                                |
| `mercurio.glb`              | Mercúrio (Cúpula)        | `Mercury`                              | Mieke Roth         | `CC BY 4.0`        |     `2.048`     | https://sketchfab.com/3d-models/mercury-0930a4f0405243f6a9f93a4da79c66b6                            |
| `marte.glb`                 | Marte (Cúpula)           | `Planet Mars - NASA Mars Landing 2021` | Thomas Flynn       | **`CC0`**          |     `3.072`     | https://sketchfab.com/3d-models/planet-mars-nasa-mars-landing-2021-f735027736264c41b980193ee0aaf651 |
| `jupiter.glb`               | Júpiter (Cúpula)         | `Jupiter`                              | Akshat             | `CC BY 4.0`        |     `5.888`     | https://sketchfab.com/3d-models/jupiter-d252c96ae3de48d7968b1206522ba9f5                            |
| `saturno.glb`               | Saturno + anéis (Cúpula) | `Saturn (planet)`                      | SebastianSosnowski | `CC BY 4.0`        |     `8.800`     | https://sketchfab.com/3d-models/saturn-planet-9ab1eb3bb97f4e4a9305c0aae2d280a6                      |
| `urano.glb`                 | Urano (Cúpula)           | `Uranus`                               | SebastianSosnowski | `CC BY 4.0`        |     `8.072`     | https://sketchfab.com/3d-models/uranus-c71db869b65945879eaa653307c3a329                             |
| `netuno.glb`                | Netuno (Cúpula)          | `Neptune (v2)`                         | SebastianSosnowski | `CC BY 4.0`        |    `11.904`     | https://sketchfab.com/3d-models/neptune-v2-786dd3c5c00e4f6dba6b74ac35ff486a                         |
| `lua.glb`                   | Lua (Cúpula + Universo)  | `The Moon`                             | SebastianSosnowski | `CC BY 4.0`        |     `3.968`     | https://sketchfab.com/3d-models/the-moon-9916fcec59f04b07b3e8d7f077dc3ded                           |

### Candidatos Opcionais Aprovados (`CC BY 4.0`, leves para luas / anões em N3+)

| Destino Sugerido | Corpo                      | Nome no Sketchfab | Autor              | Licença     |  Faces  | URL Oficial                                                                    |
| :--------------- | :------------------------- | :---------------- | :----------------- | :---------- | :-----: | :----------------------------------------------------------------------------- |
| `ganimedes.glb`  | Ganimedes (lua de Júpiter) | `Ganymede (moon)` | SebastianSosnowski | `CC BY 4.0` | `3.968` | https://sketchfab.com/3d-models/ganymede-moon-7021e376ecb04b89b11fcbe017e48e8c |
| `calisto.glb`    | Calisto (lua de Júpiter)   | `Callisto (moon)` | SebastianSosnowski | `CC BY 4.0` | `3.968` | https://sketchfab.com/3d-models/callisto-moon-459125fd885f4539ac423b6c3795a297 |
| `encelado.glb`   | Encélado (lua de Saturno)  | `Enceladus`       | Mieke Roth         | `CC BY 4.0` | `2.432` | https://sketchfab.com/3d-models/enceladus-65f5f87d930c4f35a4039656c266272a     |
| `ceres.glb`      | Ceres (planeta anão)       | `Ceres`           | SebastianSosnowski | `CC BY 4.0` | `8.210` | https://sketchfab.com/3d-models/ceres-ce5ebee0a4d24b77900e0a9d88306226         |

---

## 2. Substituições Científicas sem Necessidade de Download no Sketchfab

- **Terra:** não há modelo livre equivalente nessa coleção; mantemos nosso **shader GLSL próprio + texturas Solar System Scope (`CC BY 4.0`)** já em `public/textures/earth.jpg` (`180 KB`) e `public/textures/earth_clouds.jpg` (`501 KB`), com luzes noturnas e atmosfera Fresnel.
- **Vênus:** o único modelo da coleção (`Venus` de `kongle`) está sob `CC BY-SA`; mantemos a **esfera procedural com textura Solar System Scope (`CC BY 4.0`)** já em `public/textures/venus.jpg` (`90 KB`).

---

## 3. Modelos Ativos Já Integrados (NASA 3D Resources + Texturas CC BY 4.0)

### 3.1 Modelos GLB Locais em `public/models/`

| Arquivo                      | Modelo                            | Autor / Origem                  | Licença              | Peso (`KB`) | Uso na Nave                  |
| :--------------------------- | :-------------------------------- | :------------------------------ | :------------------- | :---------: | :--------------------------- |
| `/models/nasa-astronaut.glb` | Astronaut (EVA Spacesuit)         | DigitalSpace Corporation / NASA | `NASA Public Domain` |    `745`    | Ponte de comando & Simulador |
| `/models/nasa-iss.glb`       | International Space Station (ISS) | NASA / Michael D. Carbajal      | `NASA Public Domain` |    `466`    | Centro de Operações / Hangar |
| `/models/nasa-saturn-v.glb`  | Saturn V Launch Vehicle           | NASA / Michael D. Carbajal      | `NASA Public Domain` |    `905`    | Hangar / Missões             |

### 3.2 Modelos GLB Oficiais Remotos da NASA (Missões 3D — `lib/universe/missions.ts`)

| ID                    | Modelo                    | Contribuidor                       | Licença              | Peso (`KB`) | URL Oficial                                                      |
| :-------------------- | :------------------------ | :--------------------------------- | :------------------- | :---------: | :--------------------------------------------------------------- |
| `parker-solar-probe`  | Parker Solar Probe        | NASA/Matthew J. Garcia             | `NASA Public Domain` |    `433`    | https://science.nasa.gov/3d-resources/parker-solar-probe/        |
| `apollo-lunar-module` | Apollo Lunar Module       | NASA/Michael D. Carbajal           | `NASA Public Domain` |    `700`    | https://science.nasa.gov/3d-resources/apollo-lunar-module/       |
| `ingenuity`           | Ingenuity Mars Helicopter | NASA/Brian E. Kumanchik            | `NASA Public Domain` |   `1972`    | https://science.nasa.gov/3d-resources/ingenuity-mars-helicopter/ |
| `galileo`             | Sonda Galileo             | NASA/JPL/Solar System Simulator    | `NASA Public Domain` |    `243`    | https://science.nasa.gov/3d-resources/galileo/                   |
| `pioneer-10`          | Sonda Pioneer 10          | NASA/JPL/Eyes on the Solar System  | `NASA Public Domain` |   `2002`    | https://science.nasa.gov/3d-resources/pioneer/                   |
| `spitzer`             | Spitzer Space Telescope   | NASA/Janice C. Lee; Robert L. Hurt | `NASA Public Domain` |    `246`    | https://science.nasa.gov/3d-resources/spitzer-space-telescope/   |
| `chandra`             | Chandra X-ray Observatory | NASA/Brian E. Kumanchik            | `NASA Public Domain` |    `975`    | https://science.nasa.gov/3d-resources/chandra-x-ray-observatory/ |

### 3.3 Texturas Planetárias em `public/textures/` (Solar System Scope — `CC BY 4.0`)

`sun.jpg` (`278 KB`), `mercury.jpg` (`92 KB`), `venus.jpg` (`90 KB`), `earth.jpg` (`180 KB`), `earth_clouds.jpg` (`501 KB`), `mars.jpg` (`72 KB`), `jupiter.jpg` (`186 KB`), `saturn.jpg` (`85 KB`), `saturn_ring_alpha.png` (`12 KB`), `uranus.jpg` (`14 KB`), `neptune.jpg` (`18 KB`) — fallback garantido caso algum `.glb` da Cúpula ainda não esteja baixado.

---

## 4. Itens Explicitamente Rejeitados da Coleção Sketchfab (`❌ Não Usar`)

| Modelo                                                                                                           | Autor                  | Licença / Motivo da Rejeição                                                              |
| :--------------------------------------------------------------------------------------------------------------- | :--------------------- | :---------------------------------------------------------------------------------------- |
| `Giove (Jupiter)`                                                                                                | Laura Leonardi         | **`CC BY-NC`** (uso não comercial incompatível com nossa política)                        |
| `Jupiter`                                                                                                        | Sara Robisco           | **`CC BY-NC`** (restrição não comercial)                                                  |
| `Titan` e `Io`                                                                                                   | kongle                 | **`CC BY-NC-SA`** (restrição não comercial + ShareAlike)                                  |
| `Mars`                                                                                                           | kongle                 | **`Standard`** / não disponível para download                                             |
| `Pluto`, `Venus`, `Mercury enhanced/natural`, `Triton 2`, `Iapetus`, `Neptune`, `Europa`, `Jupiter`, `Enceladus` | kongle                 | **`CC BY-SA`** (exige copyleft ShareAlike; trocados por equivalentes `CC BY 4.0` / `CC0`) |
| `Yellow Dwarf`                                                                                                   | Tycho Magnetic Anomaly | `542.712` faces (geometria excessivamente pesada para WebGL móvel)                        |
| `NASA CGI Moon Kit`                                                                                              | Thomas Flynn           | `1.032.192` faces (malha densa demais; substituído por `The Moon` com `3.968` faces)      |
