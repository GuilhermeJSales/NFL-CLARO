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

1. Selecione o numero da semana e cadastre os dias.
2. Adicione as partidas, os times, os horarios e os canais.
3. Use **Gerar e-mail** para atualizar a previa.
4. Use **Baixar HTML** ou **Copiar HTML** para exportar.

Para o disparo por e-mail, coloque as imagens do projeto em um servidor publico e informe a URL da pasta no campo **Base publica das imagens**. A URL deve terminar com `/`.

Exemplo:

```text
https://cdn.seudominio.com/nfl/images/
```

O arquivo [index.html](index.html) continua sendo o modelo original do e-mail. A aplicacao trabalha sobre uma copia em [templates/email-template.html](templates/email-template.html).
