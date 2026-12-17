# cloud-site

Site da cidade **Cloud Evolution** (FiveM, base Qbox). HTML, CSS e JS puros, sem build.

## Rodar local

```
python -m http.server 8000
```

Abra http://localhost:8000.

## Editar

Quase tudo que muda fica em [`config.js`](config.js):

- `connect` / `serverCode`: código do servidor no FiveM. Com `serverCode` preenchido, a página mostra os jogadores online de verdade.
- `discord`: link do convite.
- `vips`, `produtos`, `faccoes`, `features`: textos, preços e prints.

## Cores

Tiradas da logo e das NUIs do servidor (`cloud_banco`, `cloud_spawn`, `cloud_pausemenu`):

| Uso | Cor |
| --- | --- |
| Ciano (destaque) | `#00cbe6` |
| Azul | `#0084c1` |
| Dourado | `#e0b354` |
| Verde (ok) | `#22b07d` |
| Fundo | `#05080f` |
| Painel | `#0e131c` |

## Prints

`assets/prints/` são as NUIs do repositório `cloud-qbox` abertas no navegador com dados de exemplo (Edge headless, 2400×1350). Prints tirados dentro do jogo ficam melhores: é só trocar o arquivo com o mesmo nome.

## Demos

`demos/` tem as NUIs do `cloud-qbox` rodando no navegador com dados de exemplo (só HTML/JS/CSS, nada de Lua). Para atualizar depois de mexer nas telas:

```
node atualizar-demos.mjs ../cloud-qbox
```

O script compila os tablets e copia tudo para `demos/`. Depois é só commitar e dar push.

## Publicar

Funciona em qualquer hospedagem estática: GitHub Pages, Vercel ou Netlify.
