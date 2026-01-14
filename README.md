# 📚 Plataforma de Estudos - Angular + Tailwind CSS

Plataforma de estudos para concursos públicos com organização de tópicos em JSON, passo a passo e exemplos.

## 🚀 Tecnologias

- **Angular 21** - Framework frontend
- **Tailwind CSS** - Framework CSS utilitário
- **TypeScript** - Linguagem de programação
- **JSON** - Armazenamento de dados dos tópicos

## 📋 Funcionalidades

- ✅ Visualização de disciplinas e tópicos organizados
- ✅ Sistema de abas para navegação entre disciplinas
- ✅ Detalhes de cada tópico
- ✅ Adicionar passo a passo para cada tópico
- ✅ Adicionar exemplos práticos com código
- ✅ Dados armazenados em JSON
- ✅ Interface moderna e responsiva com Tailwind CSS

## 📁 Estrutura do Projeto

```
plataforma-estudos/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── topicos-list/          # Lista de tópicos por disciplina
│   │   │   ├── topico-detalhe/        # Detalhes do tópico selecionado
│   │   │   └── passo-a-passo-editor/  # Editor para adicionar passo a passo e exemplos
│   │   ├── models/
│   │   │   └── topico.model.ts        # Interfaces TypeScript
│   │   ├── services/
│   │   │   └── topicos.ts             # Serviço para gerenciar dados JSON
│   │   └── app.ts                     # Componente principal
│   └── assets/
│       └── topicos.json               # Arquivo JSON com todos os tópicos
└── tailwind.config.js                  # Configuração do Tailwind
```

## 🎯 Como Usar

### Instalação

```bash
npm install
```

### Executar o projeto

```bash
npm start
```

O projeto estará disponível em `http://localhost:4200`

### Adicionar Passo a Passo

1. Navegue até um tópico específico
2. Clique em "Adicionar Passo"
3. Preencha:
   - Ordem do passo
   - Título
   - Descrição detalhada
   - Situação/Contexto (opcional)
4. Clique em "Salvar Passo"

### Adicionar Exemplos

1. Navegue até um tópico específico
2. Clique em "Adicionar Exemplo"
3. Preencha:
   - Título do exemplo
   - Descrição
   - Código/Exemplo prático (opcional)
   - Explicação (opcional)
4. Clique em "Salvar Exemplo"

## 📊 Estrutura do JSON

O arquivo `src/assets/topicos.json` contém a estrutura completa dos tópicos:

```json
{
  "disciplinas": [
    {
      "id": "legislacao",
      "nome": "Legislação",
      "icone": "📋",
      "topicos": [
        {
          "id": "legislacao-1",
          "numero": 1,
          "titulo": "Título do Tópico",
          "descricao": "Descrição do tópico",
          "subtopicos": ["Subtópico 1", "Subtópico 2"],
          "passoAPasso": [
            {
              "id": "passo-1",
              "ordem": 1,
              "titulo": "Título do passo",
              "descricao": "Descrição detalhada",
              "situacao": "Quando usar este passo"
            }
          ],
          "exemplos": [
            {
              "id": "exemplo-1",
              "titulo": "Título do exemplo",
              "descricao": "Descrição do exemplo",
              "codigo": "Código de exemplo (opcional)",
              "explicacao": "Explicação do exemplo (opcional)"
            }
          ]
        }
      ]
    }
  ]
}
```

## 💾 Persistência de Dados

Atualmente, os dados são salvos em:
- **Estado local** (memória durante a sessão)
- **localStorage** (backup local do navegador)

Para produção, recomenda-se implementar:
- API REST para salvar no servidor
- Banco de dados para persistência permanente

## 🎨 Personalização

### Cores e Estilos

O projeto usa Tailwind CSS. Para personalizar:
- Edite `tailwind.config.js` para temas
- Modifique as classes nos templates HTML
- Adicione estilos customizados em `src/styles.css`

## 📝 Próximos Passos

- [ ] Implementar API REST para salvar dados
- [ ] Adicionar sistema de busca
- [ ] Adicionar filtros por disciplina
- [ ] Implementar progresso de estudos
- [ ] Adicionar exportação de dados
- [ ] Sistema de favoritos

## 🤝 Contribuindo

Sinta-se à vontade para adicionar novos tópicos, melhorar a interface ou adicionar funcionalidades!

## 📄 Licença

Este projeto é para uso educacional e pessoal.
