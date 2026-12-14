# Assets 3D Brutos (Download Manual)

Esta pasta recebe os arquivos `.glb` ou `.gltf` originais baixados manualmente do Sketchfab (ou NASA 3D Resources) antes da otimização automática.

Os arquivos binários colocados aqui são ignorados pelo Git (veja `.gitignore`) para não inflar o repositório.

## Como processar os downloads

1. Baixe os modelos aprovados da lista em [`docs/ASSETS-3D.md`](../docs/ASSETS-3D.md) (todos `CC0` ou `CC BY 4.0`) usando exatamente os nomes indicados (`sol.glb`, `mercurio.glb`, `marte.glb`, `jupiter.glb`, `saturno.glb`, `urano.glb`, `netuno.glb`, `lua.glb`).
2. Salve todos dentro desta pasta `assets-brutos/`.
3. Execute na raiz do projeto:

```bash
npm run assets:optimize
```

4. Os modelos otimizados (`meshopt` + texturas `webp` redimensionadas + orçamento `<= 2 MB`) serão gravados em `public/models/` e poderão ser ativados em `lib/assets/manifest.ts`.
