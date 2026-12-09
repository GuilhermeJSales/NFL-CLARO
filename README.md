# Gerador de E-mail NFL - Claro

Gerador web para criar semanalmente o e-mail da NFL usando o modelo HTML existente.

## Usar no GitHub Pages

1. Publique esta pasta em um repositorio do GitHub.
2. Abra **Settings > Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Selecione a branch principal e a pasta `/ (root)`.
5. Acesse:

```text
https://SEU-USUARIO.github.io/SEU-REPOSITORIO/generator/
```

O GitHub Pages fornece HTTPS e serve os arquivos do projeto sem servidor proprio.

## Usar localmente

Na raiz do projeto:

```bash
npx serve
```

Depois acesse:

```text
http://localhost:3000/generator/
```

## Publicar o HTML

1. Selecione o numero da semana (ou ative o titulo personalizado, ex.: Playoffs) e cadastre os dias.
2. Adicione as partidas, os times, os horarios e os canais.
3. Use **Gerar e-mail** para atualizar a previa.
4. Use **Copiar HTML** para copiar o e-mail com os links publicos (por padrao `https://guilhermejsales.github.io/NFL-CLARO/images/`, alteravel no campo **Base publica das imagens**) ou **Baixar pacote (.zip)** para baixar uma pasta com `index.html` e `images/`.

A pagina inicial encaminha para o gerador. O modelo original do e-mail foi preservado em [templates/email-template.html](templates/email-template.html).
