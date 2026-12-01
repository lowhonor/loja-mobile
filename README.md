# Loja do Mercador

Aplicativo mobile de vendas inspirado no Mercador de Resident Evil 4, desenvolvido em React Native com Expo e TypeScript. Usa o Firebase (Cloud Firestore) para guardar os itens cadastrados pelos usuários e a API externa DummyJSON para listar mais mercadorias. Os preços são exibidos em pesetas (`ptas`).

## Integrantes

- David Moraes
- Gustavo Brioso
- Arthur Vieira
- Felipe Costa

## Funcionalidades

- **Tela inicial** com banner de boas-vindas, busca, filtros por categoria (Armas, Cura, Tesouros, Melhorias, Aventureiros e Contrabando) e grade de produtos.
- **Tela de detalhes** com imagem, categoria, preço e descrição do item.
- **Estoque do Mercador:** 10 itens fixos com ilustrações próprias.
- **Contrabando:** produtos vindos da API DummyJSON, com preço convertido de dólar para pesetas.
- **Aventureiros:** itens cadastrados pelo próprio usuário em "+ Negociar" e salvos no Firestore.
- **Lazy loading:** a lista carrega mais itens da API conforme o usuário rola (`FlatList` com paginação).
- **Processamento assíncrono:** requisições com `async/await`, em paralelo (Firestore e API) na primeira carga.
- **Compressão de imagens:** a foto escolhida é reduzida para 600 px de largura e comprimida em JPEG (qualidade 0,6) antes de ir para o banco.
- **Tratamento de erros:** mensagens de erro, tela com botão "Tentar Novamente" e alertas para falhas na paginação e no cadastro.
- **Responsividade de rotação:** a grade muda de 2 para 3 colunas, a tela de detalhes passa a ter layout lado a lado e o formulário rola na horizontal.

## Tecnologias Utilizadas

- React Native + Expo
- TypeScript
- React Navigation
- Firebase / Cloud Firestore (banco de dados)
- Axios (consumo de API REST)
- Expo Image Manipulator (compressão de imagens)
- Expo Image Picker (seleção de imagens)

## Estrutura do Projeto

```
loja-mobile/
├── assets/                  # Ícones, splash screen e recursos estáticos
├── componentes/             # Componentes visuais reutilizáveis
│   └── ProductCard.tsx      # Card de exibição de produto
├── config/                  # Configurações e dados da loja
│   ├── firebase.ts          # Inicialização do Firebase e instância do Firestore
│   ├── tema.ts              # Paleta de cores e formatação de preço em pesetas
│   ├── catalogo.ts          # Estoque fixo do Mercador
│   └── imagens.ts           # Ilustrações dos itens (JPEG comprimido em base64)
├── navegacao/               # Configuração de rotas e navegação
│   └── AppNavigator.tsx     # Gerenciador de telas do aplicativo
├── servicos/                # Camada de integração com API e banco de dados
│   └── ProductService.ts    # Busca na API DummyJSON, tradução, Firestore e compressão
├── telas/                   # Telas principais da aplicação
│   ├── HomeScreen.tsx       # Tela inicial / catálogo de produtos
│   └── DetailsScreen.tsx    # Tela de detalhes do item selecionado
├── tipos/                   # Tipagens e interfaces TypeScript
│   └── product.ts           # Modelo de dados de Produto
├── .env.example             # Modelo de variáveis de ambiente
├── .gitignore               # Arquivos e pastas ignorados pelo Git
├── App.tsx                  # Componente raiz da aplicação
├── index.ts                 # Ponto de entrada do Expo
└── package.json             # Dependências e scripts do projeto
```

## Pré-requisitos

Antes de rodar o projeto, certifique-se de ter instalado:

- Node.js
- npm
- Aplicativo **Expo Go** no celular (ou um emulador Android/iOS)

## Como rodar o projeto localmente

1. Clone o repositório (ou extraia o `.zip`):

```
git clone <URL_DO_REPOSITORIO>
cd loja-mobile
```

2. Instale as dependências:

```
npm install
```

3. Firebase: as credenciais do projeto já estão configuradas em `config/firebase.ts`, então **não é necessário criar o arquivo `.env`** para rodar. Para usar outro projeto Firebase, troque os valores do `firebaseConfig` nesse arquivo.

4. Inicie o servidor de desenvolvimento:

```
npx expo start
```

5. Escaneie o QR Code com o Expo Go. Para testar a versão web, use `npx expo start --web`.

## Banco de dados

O app usa o Cloud Firestore, com a coleção `products`. Cada documento tem `title`, `description`, `price`, `thumbnail` (imagem comprimida em base64), `category` e `createdAt`.

As regras do Firestore permitem apenas leitura e criação na coleção `products`:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /products/{id} {
      allow read, create: if request.time < timestamp.date(2027, 2, 1);
    }
  }
}
```

## API externa

- DummyJSON: `https://dummyjson.com/products` (listagem paginada com `limit` e `skip`).

## Análise de performance

O relatório de performance está em: Relatório de Analise de Performance - Loja do Mercador-.pdf e programa utilizado foi Lighthouse da Google.

## Fluxo de colaboração

1. Antes de começar a codar, baixe as atualizações mais recentes:

```
git pull
```

2. Ao finalizar uma tarefa ou tela, adicione e registre suas alterações com mensagens claras:

```
git add .
git commit -m "feat: descrição breve do que foi feito"
git push
```

3. **Nunca** suba o arquivo `.env` nem a pasta `node_modules/` para o repositório.
