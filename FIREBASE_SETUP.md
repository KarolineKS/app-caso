# Configuração do Firebase - Casô

## 🔥 Como configurar as regras do Firestore

O erro "Missing or insufficient permissions" acontece porque as regras de segurança do Firestore estão bloqueando o acesso aos dados.

### Passo a passo para corrigir:

1. **Acesse o Firebase Console**
   - Vá para: https://console.firebase.google.com/
   - Selecione seu projeto

2. **Vá para Firestore Database**
   - No menu lateral, clique em "Firestore Database"
   - Clique na aba "Regras" (Rules)

3. **Copie e cole as regras**
   - Abra o arquivo `firestore.rules` deste projeto
   - Copie todo o conteúdo
   - Cole no editor de regras do Firebase Console
   - Clique em "Publicar" (Publish)

### O que as regras fazem?

✅ **Usuários (`/users/{userId}`)**
- Cada usuário pode ler e escrever seus próprios dados
- Usuários podem ler dados de seu parceiro (se estiverem no mesmo casal)

✅ **Casais (`/couples/{coupleId}`)**
- Membros do casal podem ler e atualizar os dados do casal
- Qualquer usuário autenticado pode buscar casais pelo código de convite
- Usuários podem criar novos casais

✅ **Tarefas (`/tasks/{taskId}`)**
- Membros do casal podem criar, ler, atualizar e deletar tarefas do casal
- Tarefas são isoladas por casal (um casal não vê tarefas de outro)

### Regras alternativas para desenvolvimento (NÃO use em produção!)

Se você está apenas testando e quer liberar tudo temporariamente:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

⚠️ **AVISO**: Essas regras permitem que qualquer usuário autenticado acesse TODOS os dados. Use apenas para testes!

## 📝 Estrutura do Banco de Dados

### Coleção: `users`
```javascript
{
  id: string,           // UID do Firebase Auth
  email: string,
  name: string,
  coupleId?: string,    // Referência ao casal
  points: number,
  createdAt: Timestamp
}
```

### Coleção: `couples`
```javascript
{
  id: string,
  name: string,
  members: string[],    // Array com UIDs dos membros
  inviteCode: string,   // Código de 6 caracteres
  createdAt: Timestamp
}
```

### Coleção: `tasks`
```javascript
{
  id: string,
  coupleId: string,
  title: string,
  description?: string,
  category: string,
  points: number,
  assignedTo?: string,  // UID do usuário
  completed: boolean,
  completedBy?: string, // UID do usuário que completou
  completedAt?: Timestamp,
  createdAt: Timestamp
}
```

## 🔒 Segurança

As regras garantem que:
- ✅ Usuários só podem acessar seus próprios dados
- ✅ Membros do casal só podem ver dados um do outro
- ✅ Casais são isolados (um casal não vê dados de outro)
- ✅ Todas as operações requerem autenticação
- ✅ Não há vazamento de dados entre casais diferentes

## 🚀 Após configurar as regras

1. Reinicie o app
2. Faça logout e login novamente
3. O erro deve desaparecer!

Se ainda tiver problemas, verifique:
- ✓ As regras foram publicadas com sucesso
- ✓ Você está usando o mesmo projeto Firebase configurado no `.env`
- ✓ O usuário está autenticado corretamente

