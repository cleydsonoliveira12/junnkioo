# Jun-Kio • Produtos Coreanos v2

Catálogo de produtos coreanos com painel administrativo e persistência via download do HTML.

## 📁 Estrutura do Projeto

```
junkio-v2/
├── index.html          # Página principal (dados embutidos)
├── styles/
│   └── main.css        # Estilos completos
├── scripts/
│   ├── main.js         # Ponto de entrada
│   ├── config.js       # Constantes (categorias, badges)
│   ├── utils.js        # Funções utilitárias
│   ├── card.js         # Renderização de cards
│   ├── form.js         # Formulário add/edit
│   └── admin.js        # Sistema de login/senha
├── .gitignore
└── README.md
```

## 🚀 Deploy na Vercel

### Opção 1: Deploy via GitHub (Recomendado)

1. Crie um repositório no GitHub
2. Faça upload destes arquivos para o repositório
3. Acesse [vercel.com](https://vercel.com) e conecte sua conta do GitHub
4. Clique em "Add New Project" e selecione o repositório
5. Clique em "Deploy"

### Opção 2: Drag & Drop

1. Compacte todos os arquivos em um `.zip`
2. Acesse [vercel.com/new](https://vercel.com/new)
3. Arraste o `.zip` para a área indicada

## 🔐 Acesso Administrativo

- Clique em **Admin** no canto superior direito
- Senha: `1207`
- Permite adicionar, editar e remover produtos

## 📝 Como funciona a persistência

Este projeto **não usa localStorage**. Em vez disso:

1. Os produtos ficam embutidos no próprio `index.html` (array `PRODUCTS_DATA`)
2. Ao adicionar/editar/remover um produto, clique em **"Salvar e Baixar"**
3. O navegador baixa um novo `index.html` com os dados atualizados
4. Substitua o arquivo antigo no GitHub/Vercel para publicar as mudanças

## 🎨 Categorias

- ⭐ Mais Vendidos
- 🆕 Novidades
- 🔥 Promoções
- 🧴 Skincare
- 💄 Maquiagem
- 💇 Cabelo
- 🧖 Corpo
- 🎀 Acessórios

## 🛠 Tecnologias

- HTML5 Semântico
- CSS3 com Variáveis CSS
- JavaScript ES6+ (Módulos)
- Google Fonts (Cormorant Garamond + DM Sans)
