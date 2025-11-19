# Componentes Reutilizáveis - Casô

Este diretório contém componentes reutilizáveis para o app Casô, criados para facilitar o desenvolvimento e manter consistência visual.

## Componentes Disponíveis

### 1. Button
Componente de botão reutilizável com múltiplas variantes e tamanhos.

```tsx
import { Button } from "../components";

// Botão primário
<Button 
  title="Entrar" 
  onPress={handleLogin} 
  loading={loading}
  size="large"
/>

// Botão secundário
<Button 
  title="Cancelar" 
  onPress={handleCancel}
  variant="secondary"
/>

// Botão outline
<Button 
  title="Voltar" 
  onPress={handleBack}
  variant="outline"
/>

// Botão com ícone
<Button 
  title="Criar Tarefa" 
  onPress={handleCreate}
  icon="add-circle-outline"
/>
```

**Props:**
- `title`: string - Texto do botão
- `onPress`: () => void - Função executada ao pressionar
- `variant?`: "primary" | "secondary" | "outline" - Estilo do botão
- `size?`: "small" | "medium" | "large" - Tamanho do botão
- `disabled?`: boolean - Se o botão está desabilitado
- `loading?`: boolean - Se está carregando
- `icon?`: string - Ícone do Ionicons
- `style?`: ViewStyle - Estilos customizados
- `textStyle?`: TextStyle - Estilos do texto

### 2. Input
Componente de input reutilizável com suporte a ícones e validação.

```tsx
import { Input } from "../components";

// Input básico
<Input 
  placeholder="Email"
  value={email}
  onChangeText={setEmail}
  icon="mail-outline"
/>

// Input com label
<Input 
  label="Senha"
  placeholder="Digite sua senha"
  value={password}
  onChangeText={setPassword}
  secureTextEntry
  icon="lock-closed-outline"
/>

// Input com erro
<Input 
  placeholder="Nome"
  value={name}
  onChangeText={setName}
  error="Nome é obrigatório"
/>
```

**Props:**
- `label?`: string - Label do input
- `icon?`: string - Ícone do Ionicons
- `rightIcon?`: ReactNode - Ícone à direita
- `error?`: string - Mensagem de erro
- `containerStyle?`: ViewStyle - Estilos do container
- `inputStyle?`: TextStyle - Estilos do input
- `labelStyle?`: TextStyle - Estilos do label
- Todas as props do TextInput

### 3. Card
Componente de card reutilizável com diferentes variantes.

```tsx
import { Card } from "../components";

// Card básico
<Card>
  <Text>Conteúdo do card</Text>
</Card>

// Card clicável
<Card onPress={handlePress}>
  <Text>Card clicável</Text>
</Card>

// Card com padding customizado
<Card padding="large">
  <Text>Card com padding grande</Text>
</Card>

// Card outlined
<Card variant="outlined">
  <Text>Card com borda</Text>
</Card>
```

**Props:**
- `children`: ReactNode - Conteúdo do card
- `variant?`: "default" | "elevated" | "outlined" - Estilo do card
- `padding?`: "none" | "small" | "medium" | "large" - Padding interno
- `style?`: ViewStyle - Estilos customizados
- Todas as props do TouchableOpacity (se clicável)

### 4. Loading
Componente de loading reutilizável.

```tsx
import { Loading } from "../components";

// Loading básico
<Loading />

// Loading com mensagem
<Loading message="Carregando dados..." />

// Loading com ícone
<Loading 
  message="Processando..."
  showIcon={true}
  iconColor="#FF6B9D"
/>

// Loading pequeno
<Loading 
  message="Salvando..."
  size="small"
/>
```

**Props:**
- `message?`: string - Mensagem de loading
- `size?`: "small" | "large" - Tamanho do spinner
- `color?`: string - Cor do spinner
- `style?`: ViewStyle - Estilos customizados
- `textStyle?`: TextStyle - Estilos do texto
- `showIcon?`: boolean - Mostrar ícone
- `iconColor?`: string - Cor do ícone

### 5. Header
Componente de header reutilizável.

```tsx
import { Header } from "../components";

// Header básico
<Header title="Tarefas" />

// Header com botão de voltar
<Header 
  title="Configurações"
  showBackButton={true}
  onBackPress={handleBack}
/>

// Header com ícone à direita
<Header 
  title="Perfil"
  rightIcon="settings-outline"
  onRightPress={handleSettings}
/>

// Header com subtítulo
<Header 
  title="Tarefas"
  subtitle="Organize suas atividades"
/>
```

**Props:**
- `title`: string - Título do header
- `subtitle?`: string - Subtítulo
- `showBackButton?`: boolean - Mostrar botão voltar
- `onBackPress?`: () => void - Função do botão voltar
- `rightIcon?`: string - Ícone à direita
- `onRightPress?`: () => void - Função do ícone à direita
- `style?`: ViewStyle - Estilos customizados
- `titleStyle?`: TextStyle - Estilos do título
- `subtitleStyle?`: TextStyle - Estilos do subtítulo

## Como Usar

1. Importe os componentes necessários:
```tsx
import { Button, Input, Card, Loading, Header } from "../components";
```

2. Use os componentes em suas telas:
```tsx
export default function MinhaTela() {
  const [loading, setLoading] = useState(false);
  
  return (
    <View>
      <Header title="Minha Tela" />
      
      <Card>
        <Input 
          placeholder="Digite algo"
          icon="search-outline"
        />
        
        <Button 
          title="Salvar"
          onPress={handleSave}
          loading={loading}
        />
      </Card>
    </View>
  );
}
```

## Benefícios

- **Consistência**: Todos os componentes seguem o mesmo padrão visual
- **Reutilização**: Evita duplicação de código
- **Manutenção**: Mudanças centralizadas nos componentes
- **Flexibilidade**: Props customizáveis para diferentes necessidades
- **Tipagem**: TypeScript para melhor experiência de desenvolvimento

