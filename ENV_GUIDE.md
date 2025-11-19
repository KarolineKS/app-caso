# 🔐 Variáveis de Ambiente

## Como usar

O projeto agora usa variáveis de ambiente para proteger as credenciais do Firebase.

### 1. Criar arquivo .env

```bash
cp .env.example .env
```

### 2. Preencher credenciais

Abra o arquivo `.env` e adicione suas credenciais do Firebase Console:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyC...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=seu-projeto-id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 3. Reiniciar o servidor

Após modificar o `.env`, reinicie o Expo:

```bash
npm start
```

## ⚠️ Importante

- ✅ `.env` está no `.gitignore` e não será commitado
- ✅ `.env.example` mostra quais variáveis são necessárias
- ❌ NUNCA commite suas credenciais reais
- 🔄 Compartilhe credenciais com a equipe por canais seguros

## Como funciona

O Expo suporta variáveis de ambiente com o prefixo `EXPO_PUBLIC_`:

```typescript
// config/firebase.ts
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  // ...
};
```

- Variáveis com `EXPO_PUBLIC_` ficam disponíveis no código
- O Expo carrega automaticamente o arquivo `.env`
- No build de produção, use variáveis de ambiente da plataforma (EAS, etc.)

## Troubleshooting

### Erro: "apiKey is undefined"

1. Certifique-se que o arquivo `.env` existe
2. Verifique se as variáveis têm o prefixo `EXPO_PUBLIC_`
3. Reinicie o servidor Expo (`npm start`)
4. Limpe o cache: `npx expo start --clear`

### Produção

Para deploy em produção, configure as variáveis:

- **EAS Build**: Use `eas.json` com secrets
- **Expo Application Services**: Configure no dashboard
- **Outros**: Use sistema de variáveis da plataforma

