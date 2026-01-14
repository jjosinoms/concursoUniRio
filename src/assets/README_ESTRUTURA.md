# 📚 Estrutura dos Arquivos JSON por Disciplina

Este diretório contém arquivos JSON separados para cada disciplina, organizando passo a passo e exemplos para cada tópico.

## 📁 Arquivos Disponíveis

- `legislacao.json` - Legislação (8 tópicos)
- `linguistica.json` - Língua Portuguesa (21 tópicos)
- `informatica.json` - Informática (9 tópicos)
- `raciocinio.json` - Raciocínio Lógico e Matemático (18 tópicos)
- `tecnico-ti.json` - Técnico de Tecnologia da Informação (46 tópicos)
- `topicos.json` - Arquivo principal com todos os tópicos (estrutura completa)
- `flashcards.json` - Flashcards técnicos para memorização (gerados a partir dos tópicos)

## 📋 Estrutura de Cada Arquivo JSON

Cada arquivo segue esta estrutura:

```json
{
  "disciplina": {
    "id": "legislacao",
    "nome": "Legislação",
    "icone": "📋"
  },
  "topicos": [
    {
      "id": "legislacao-1",
      "numero": 1,
      "titulo": "Título do Tópico",
      "descricao": "Descrição do tópico",
      "subtopicos": ["Subtópico 1", "Subtópico 2"],
      "passoAPasso": [
        {
          "id": "legislacao-1-passo-1",
          "ordem": 1,
          "titulo": "Título do passo",
          "descricao": "Descrição detalhada do passo",
          "situacao": "Quando usar este passo (opcional)"
        }
      ],
      "exemplos": [
        {
          "id": "legislacao-1-exemplo-1",
          "titulo": "Título do exemplo",
          "descricao": "Descrição do exemplo",
          "codigo": "Código ou exemplo prático (opcional)",
          "explicacao": "Explicação do exemplo (opcional)"
        }
      ]
    }
  ]
}
```

## 🎯 Campos Explicados

### Disciplina
- `id`: Identificador único da disciplina
- `nome`: Nome completo da disciplina
- `icone`: Emoji ou símbolo representativo

### Tópico
- `id`: Identificador único do tópico (formato: disciplina-numero)
- `numero`: Número do tópico (pode ser número ou string como "1.1")
- `titulo`: Título do tópico
- `descricao`: Descrição geral do tópico
- `subtopicos`: Array de strings com os subtópicos
- `passoAPasso`: Array de objetos com os passos a passo
- `exemplos`: Array de objetos com os exemplos

### Passo a Passo
- `id`: Identificador único (formato: topico-passo-numero)
- `ordem`: Número da ordem do passo (1, 2, 3...)
- `titulo`: Título resumido do passo
- `descricao`: Descrição detalhada do passo
- `situacao`: Contexto ou situação em que usar (opcional)

### Exemplo
- `id`: Identificador único (formato: topico-exemplo-numero)
- `titulo`: Título do exemplo
- `descricao`: Descrição do exemplo
- `codigo`: Código, fórmula ou exemplo prático (opcional)
- `explicacao`: Explicação detalhada do exemplo (opcional)

## 📝 Como Adicionar Conteúdo

### Adicionar Passo a Passo

1. Abra o arquivo JSON da disciplina desejada
2. Localize o tópico pelo `id`
3. Adicione um novo objeto no array `passoAPasso`:

```json
{
  "id": "legislacao-1-passo-5",
  "ordem": 5,
  "titulo": "Novo passo",
  "descricao": "Descrição do novo passo",
  "situacao": "Quando usar este passo"
}
```

### Adicionar Exemplo

1. Abra o arquivo JSON da disciplina desejada
2. Localize o tópico pelo `id`
3. Adicione um novo objeto no array `exemplos`:

```json
{
  "id": "legislacao-1-exemplo-3",
  "titulo": "Novo exemplo",
  "descricao": "Descrição do exemplo",
  "codigo": "Código ou exemplo prático",
  "explicacao": "Explicação detalhada"
}
```

## ✅ Validação

Certifique-se de:
- ✅ IDs únicos para cada passo e exemplo
- ✅ Ordem sequencial nos passos a passo
- ✅ JSON válido (use um validador JSON)
- ✅ Aspas duplas em strings
- ✅ Vírgulas corretas (sem vírgula no último item)

## 🔄 Sincronização

Os arquivos separados podem ser usados para:
- Organização por disciplina
- Trabalho colaborativo (cada pessoa edita uma disciplina)
- Versionamento mais granular
- Facilidade de manutenção

O arquivo `topicos.json` principal pode ser gerado a partir dos arquivos separados ou vice-versa.

## 📊 Status Atual

- ✅ **Legislação**: Alguns tópicos com passo a passo e exemplos
- ✅ **Língua Portuguesa**: Alguns tópicos com passo a passo e exemplos
- ✅ **Informática**: Alguns tópicos com passo a passo e exemplos
- ✅ **Raciocínio Lógico**: Alguns tópicos com passo a passo e exemplos
- ✅ **Técnico de TI**: Alguns tópicos com passo a passo e exemplos
- ✅ **Flashcards**: Sistema de flashcards técnicos implementado

Os tópicos sem conteúdo podem ser preenchidos conforme necessário.

---

## 🎴 Estrutura do Arquivo flashcards.json

O arquivo `flashcards.json` contém flashcards técnicos para memorização, organizados por tópico.

### 📋 Estrutura

```json
{
  "flashcards": [
    {
      "id": "legislacao-1-flashcard-principal",
      "topicoId": "legislacao-1",
      "disciplinaId": "legislacao",
      "frente": "O que é: Regime Jurídico dos Servidores Públicos Civis?",
      "verso": "Lei nº 8.112/1990 - Direitos, deveres e responsabilidades dos servidores públicos federais civis.",
      "tipo": "definicao",
      "dificuldade": "facil",
      "ordem": 0
    }
  ]
}
```

### 🎯 Campos Explicados

- `id`: Identificador único do flashcard (formato: topicoId-flashcard-tipo)
- `topicoId`: ID do tópico relacionado (ex: "legislacao-1")
- `disciplinaId`: ID da disciplina (ex: "legislacao", "informatica")
- `frente`: Pergunta ou conceito (lado da frente do card)
- `verso`: Resposta ou explicação técnica (lado de trás do card)
- `tipo`: Tipo do flashcard: `"definicao"`, `"conceito"`, `"subtopic"`, `"artigo"`
- `dificuldade`: Nível de dificuldade: `"facil"`, `"medio"`, `"dificil"`
- `ordem`: Ordem de exibição (número sequencial)

### 📝 Como Adicionar Flashcards

1. Abra o arquivo `flashcards.json`
2. Adicione um novo objeto no array `flashcards`:

```json
{
  "id": "legislacao-2-flashcard-principal",
  "topicoId": "legislacao-2",
  "disciplinaId": "legislacao",
  "frente": "O que é: Lei Geral de Proteção de Dados Pessoais?",
  "verso": "Lei nº 13.709/2018 (LGPD) - Proteção de dados pessoais e privacidade de pessoas físicas.",
  "tipo": "definicao",
  "dificuldade": "facil",
  "ordem": 10
}
```

### 💡 Dicas para Criar Flashcards Técnicos

1. **Perguntas objetivas**: Use perguntas diretas e técnicas
   - ✅ "O que é: provimento de cargo público?"
   - ❌ "Você sabe o que é provimento?"

2. **Respostas técnicas**: Foque em definições e conceitos
   - ✅ "O provimento é o ato de investidura em cargo público. Pode ocorrer por: nomeação, promoção, readaptação..."
   - ❌ "É quando alguém assume um cargo"

3. **Sem exemplos**: Não repita exemplos dos tópicos, foque em conceitos
   - ✅ Conceitos técnicos, definições, listas
   - ❌ Exemplos práticos ou casos específicos

4. **Ordem lógica**: Use a ordem para organizar os flashcards
   - 0-9: Definição principal do tópico
   - 10-19: Subtópicos
   - 20+: Passos a passo e conceitos

### 🔄 Geração Automática

Se um tópico não tiver flashcards no JSON, o sistema gera automaticamente a partir dos dados do tópico. Os flashcards gerados são salvos apenas no localStorage (não no JSON).

Para adicionar flashcards gerados automaticamente ao JSON:
1. Estude os flashcards gerados
2. Copie os que desejar manter
3. Adicione manualmente ao `flashcards.json`
