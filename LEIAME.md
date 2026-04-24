# 📚 Minha Biblioteca — Projeto

Aplicativo PWA de biblioteca pessoal com leitura inline de PDFs e EPUBs via Google Drive.

## Estrutura do projeto

```
antigravity-projeto/
├── index.html          ← Página principal do app (HTML + CSS)
├── livros.js           ← Lista de livros (títulos + IDs do Google Drive)
├── app.js              ← Toda a lógica do app (PIN, grid, leitor, PWA)
├── conversor_epub.py   ← Script Python que converte PDFs em EPUBs automaticamente
└── LEIAME.md           ← Este arquivo
```

## Como usar

### App da biblioteca
Abra `index.html` no navegador. PIN padrão: **1234**
(Para alterar, edite a linha `const PIN = '1234';` no arquivo `app.js`)

### Adicionar um EPUB à biblioteca
Após converter um PDF, faça upload do `.epub` para o Google Drive e copie o ID do arquivo.
Depois, em `livros.js`, adicione o campo `epub` ao livro correspondente:
```js
{t: "Nome do Livro", id: "ID_DO_PDF", epub: "ID_DO_EPUB"}
```

### Conversor automático PDF → EPUB
```bash
python conversor_epub.py
```
Requer [Calibre](https://calibre-ebook.com/download) instalado.
O script monitora a pasta `Livros/` a cada 30 segundos e converte novos PDFs automaticamente.
Os EPUBs gerados são salvos em `Livros/EPUBs/`.

## Publicar online (Netlify)
1. Acesse [netlify.com](https://netlify.com) → Log in com Google
2. Arraste esta pasta inteira para a área de deploy
3. Pronto — você recebe uma URL pública para acessar no celular
