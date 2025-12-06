# 🏠 Casô

Um aplicativo mobile para casais gerenciarem tarefas domésticas, missões, metas e recompensas de forma gamificada e colaborativa.

## 📱 Sobre o Projeto

O **Casô** é uma aplicação React Native desenvolvida com Expo que ajuda casais a organizarem suas tarefas domésticas de forma divertida e motivadora. O app utiliza um sistema de pontos, missões e recompensas para tornar a divisão de responsabilidades mais justa e engajadora.

## ✨ Funcionalidades

### 🎯 Tarefas
- Criação e gerenciamento de tarefas domésticas
- Categorização por tipo (limpeza, cozinha, compras, lavanderia, pets, jardim, manutenção)
- Sistema de pontos baseado na duração da tarefa
- Recorrência configurável (única, diária, semanal, mensal)
- Atribuição de tarefas entre os membros do casal
- Histórico de conclusões

### 🚀 Missões
- Criação de missões especiais entre os parceiros
- Diferentes níveis de dificuldade (Fácil, Média, Difícil, Épica)
- Sistema de pontos proporcional à dificuldade
- Prazo para conclusão
- Status de acompanhamento (pendente, aceita, em progresso, concluída)

### 🎯 Metas
- Definição de metas individuais ou do casal
- Tipos de metas: pontos, tarefas, missões ou diárias
- Acompanhamento de progresso em tempo real
- Metas diárias com reset automático

### 🎁 Recompensas
- Sistema de recompensas resgatáveis com pontos
- Tipos de recompensas: encontros românticos, presentes, atividades especiais, folga nas tarefas
- Custo em pontos configurável
- Histórico de recompensas resgatadas

### 📊 Estatísticas
- Dashboard com estatísticas do casal
- Comparação de pontos entre parceiros
- Gráficos de produtividade
- Histórico de atividades

### 👥 Perfil
- Gerenciamento de perfil do usuário
- Visualização do parceiro
- Configurações do casal

## 🛠️ Tecnologias

- **[Expo](https://expo.dev/)** - Framework React Native
- **[React Native](https://reactnative.dev/)** - Framework mobile
- **[TypeScript](https://www.typescriptlang.org/)** - Tipagem estática
- **[Firebase](https://firebase.google.com/)** - Backend e autenticação
  - Firestore - Banco de dados
  - Authentication - Autenticação de usuários
- **[Expo Router](https://docs.expo.dev/router/introduction/)** - Roteamento baseado em arquivos
- **[React Context API](https://react.dev/reference/react/useContext)** - Gerenciamento de estado
- **[Ionicons](https://ionic.io/ionicons)** - Biblioteca de ícones

## 📋 Pré-requisitos

- Node.js (versão 18 ou superior)
- npm ou yarn
- Conta Expo (para desenvolvimento)
- Conta Firebase (para backend)

## 🚀 Instalação

1. Clone o repositório:
```bash
git clone <url-do-repositorio>
cd app-teia
```

2. Instale as dependências:
```bash
npm install
```

3. Configure o Firebase:
   - Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
   - Configure a autenticação (Email/Password)
   - Crie um banco Firestore
   - Copie as credenciais do Firebase para `config/firebase.ts`

4. Inicie o servidor de desenvolvimento:
```bash
npx expo start
```

5. Escaneie o QR code com:
   - **iOS**: Câmera do iPhone ou Expo Go
   - **Android**: Expo Go app

## 📁 Estrutura do Projeto

```
app-teia/
├── app/                    # Rotas da aplicação (Expo Router)
│   ├── (tabs)/            # Telas com navegação por tabs
│   │   ├── index.tsx      # Tela principal (Tarefas)
│   │   ├── missions.tsx   # Missões
│   │   ├── goals.tsx      # Metas
│   │   ├── rewards.tsx    # Recompensas
│   │   ├── stats.tsx      # Estatísticas
│   │   └── profile.tsx    # Perfil
│   ├── login.tsx          # Tela de login
│   ├── register.tsx       # Tela de registro
│   ├── couple-setup.tsx   # Configuração do casal
│   └── ...
├── components/            # Componentes reutilizáveis
│   ├── AuthLayout.tsx     # Layout para telas de autenticação
│   ├── Button.tsx         # Botão customizado
│   ├── Input.tsx          # Input customizado
│   ├── TaskCard.tsx       # Card de tarefa
│   └── ...
├── contexts/              # Contextos React
│   ├── AuthContext.tsx    # Contexto de autenticação
│   └── CoupleContext.tsx  # Contexto do casal
├── hooks/                 # Custom hooks
│   └── useFilteredTasks.ts
├── config/                # Configurações
│   └── firebase.ts        # Configuração do Firebase
├── types/                 # Definições TypeScript
│   └── index.ts          # Tipos e interfaces
└── assets/                # Recursos estáticos
    └── images/            # Imagens
```

## 🔧 Scripts Disponíveis

```bash
# Iniciar servidor de desenvolvimento
npm start

# Iniciar no Android
npm run android

# Iniciar no iOS
npm run ios

# Iniciar na web
npm run web

# Executar linter
npm run lint
```

## 🔐 Configuração do Firebase

1. Crie um projeto no Firebase Console
2. Ative a autenticação por Email/Password
3. Crie um banco Firestore
4. Configure as regras de segurança do Firestore
5. Adicione as credenciais em `config/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "sua-api-key",
  authDomain: "seu-auth-domain",
  projectId: "seu-project-id",
  storageBucket: "seu-storage-bucket",
  messagingSenderId: "seu-messaging-sender-id",
  appId: "seu-app-id"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

## 🎨 Design System

O app utiliza uma paleta de cores consistente:

- **Primária**: `#8455EC` (Roxo)
- **Secundária**: `#FF6B9D` (Rosa)
- **Sucesso**: `#4CAF50` (Verde)
- **Atenção**: `#FFB800` (Amarelo)
- **Fundo**: `#F8F9FA` (Cinza claro)
- **Texto**: `#1A1A1A` (Preto suave)

## 📱 Funcionalidades por Tela

### Tarefas (Home)
- Visualização de todas as tarefas do casal
- Filtros por status, categoria e recorrência
- Criação rápida de novas tarefas
- Marcação de conclusão com pontos

### Missões
- Lista de missões pendentes e em andamento
- Criação de missões especiais
- Aceitação e conclusão de missões

### Metas
- Visualização de metas ativas
- Criação de novas metas
- Acompanhamento de progresso

### Recompensas
- Catálogo de recompensas disponíveis
- Resgate de recompensas com pontos
- Histórico de recompensas resgatadas

### Estatísticas
- Dashboard com métricas do casal
- Gráficos de produtividade
- Comparação de pontos

## 📄 Licença

Este projeto é privado e de uso interno.

## 👨‍💻 Desenvolvido por

**Karoline Kohls Stangherlin**

Projeto desenvolvido para a disciplina **Framework para desenvolvimento web I**.

---

**Casô** - Transformando tarefas domésticas em momentos de conexão 💜
