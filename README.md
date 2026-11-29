# Loja Mobile

Aplicativo mobile desenvolvido em **React Native com Expo** e **TypeScript**, integrado ao **Firebase (Cloud Firestore)** para persistência de dados e à API externa **DummyJSON** para consulta e listagem de produtos.

---

## Tecnologias Utilizadas

- **React Native** + **Expo**
- **TypeScript**
- **Firebase / Cloud Firestore** (banco de dados)
- **Axios** (consumo de API REST)
- **Expo Image Manipulator** (tratamento de imagens)

---

## Estrutura do Projeto

```text
loja-mobile/
├── assets/                  # Ícones, splash screen e recursos estáticos
├── componentes/             # Componentes visuais reutilizáveis
│   └── ProductCard.tsx      # Card de exibição de produto
├── config/                  # Configurações de serviços externos
│   └── firebase.ts          # Inicialização do Firebase e instância do Firestore
├── navegacao/               # Configuração de rotas e navegação
│   └── AppNavigator.tsx     # Gerenciador de telas do aplicativo
├── servicos/                # Camada de integração com API e banco de dados
│   └── ProductService.ts    # Busca na API DummyJSON, tradução de categorias e Firestore
├── telas/                   # Telas principais da aplicação
│   ├── HomeScreen.tsx       # Tela inicial / catálogo de produtos
│   └── DetailsScreen.tsx    # Tela de detalhes do produto selecionado
├── tipos/                   # Tipagens e interfaces TypeScript
│   └── product.ts           # Modelo de dados de Produto
├── .env.example             # Modelo das variáveis de ambiente necessárias
├── .gitignore               # Arquivos e pastas ignorados pelo Git
├── App.tsx                  # Componente raiz da aplicação
├── index.ts                 # Ponto de entrada do Expo
└── package.json             # Dependências e scripts do projeto

Pré Requisitos
Antes de Rodar o Projeto, certifique-se de ter instalado na máquina:
- Node.js
- Gerenciador de Pacotes npm
- Aplicativo EXPO GO no celular

Como rodar o projeto localmente
1. Clone o Repositório:
git clone <URL_DO_REPOSITORIO>
cd loja-mobile

2. Instale as Pendências
npm install

3. Configure as Variáveis do Ambiente
Crie um arquivo chamado .env na raiz do projeto 
copie o conteúdo de .env.example para dentro do .env e preencha com as credencias do firebase
EXPO_PUBLIC_FIREBASE_API_KEY=sua_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=seu_auth_domain
EXPO_PUBLIC_FIREBASE_PROJECT_ID=seu_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=seu_storage_bucket
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=seu_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=seu_app_id

4. Inicie o servidor de desenvolvimento
npx expo start
- Escaneie o QR CODE


FLUXO DE COLABORAÇÃO

1. Antes de começar a codar, sempre baixe as atualizações mais recentes
git pull

2. Ao finalizar uma tarefa ou tela, adicione e registre suas alterações com mensagens claras:
git add .
git commit -m "feat: descrição breve do que foi feito"
git push

3. NUNCA suba arquivo .env nem a pasta node.modules/ para o repositório.git