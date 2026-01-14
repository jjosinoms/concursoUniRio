# 📖 Exemplo de Uso - Passo a Passo e Exemplos

Este documento mostra como adicionar passo a passo e exemplos aos tópicos.

## 🎯 Exemplo: Adicionar Passo a Passo

### Tópico: "Regime Jurídico dos Servidores Públicos Civis"

**Passo 1:**
- **Título:** Entender os conceitos básicos
- **Descrição:** A Lei 8.112/1990 estabelece o regime jurídico único para os servidores públicos civis da União, das autarquias e das fundações públicas federais. É fundamental compreender que esta lei regula os direitos, deveres e responsabilidades dos servidores.
- **Situação:** Este passo é essencial para qualquer servidor público federal, pois estabelece as bases legais do seu vínculo empregatício.

**Passo 2:**
- **Título:** Estudar o provimento e vacância
- **Descrição:** O provimento é o ato de investidura em cargo público. Pode ocorrer por nomeação, promoção, readaptação, reversão, aproveitamento, reintegração ou recondução. A vacância é a desocupação do cargo, que pode ocorrer por exoneração, demissão, promoção, aposentadoria, posse em outro cargo inacumulável, falecimento ou extinção do cargo.
- **Situação:** Importante para entender como se ingressa e se sai do serviço público.

## 💡 Exemplo: Adicionar Exemplo Prático

### Tópico: "Uso da Crase"

**Exemplo 1:**
- **Título:** Crase com nomes de lugares
- **Descrição:** A crase é obrigatória quando há fusão da preposição "a" com o artigo "a" antes de nomes de lugares.
- **Código/Exemplo:**
  ```
  ✓ Vou à Bahia. (a + a = à)
  ✓ Fui à escola. (a + a = à)
  ✗ Vou a Bahia. (incorreto)
  ```
- **Explicação:** Quando o verbo exige a preposição "a" e o nome que vem depois aceita o artigo "a", ocorre a crase. "Bahia" e "escola" são substantivos femininos que aceitam artigo, por isso usamos "à".

**Exemplo 2:**
- **Título:** Crase com locuções adverbiais
- **Descrição:** Locuções adverbiais de lugar, modo e tempo geralmente exigem crase.
- **Código/Exemplo:**
  ```
  ✓ Às vezes, estudo à noite.
  ✓ À medida que o tempo passa, aprendo mais.
  ```
- **Explicação:** "Às vezes" e "à noite" são locuções adverbiais que exigem crase. "À medida que" também exige crase.

## 🔧 Exemplo Técnico: SQL

### Tópico: "Consultas SQL"

**Exemplo 1:**
- **Título:** SELECT básico com WHERE
- **Descrição:** Consulta simples para buscar registros com condições específicas.
- **Código:**
  ```sql
  SELECT nome, email, idade
  FROM usuarios
  WHERE idade > 18
  ORDER BY nome ASC;
  ```
- **Explicação:** Esta consulta retorna o nome, email e idade de todos os usuários com mais de 18 anos, ordenados alfabeticamente pelo nome.

**Exemplo 2:**
- **Título:** JOIN entre tabelas
- **Descrição:** Como unir dados de duas tabelas relacionadas.
- **Código:**
  ```sql
  SELECT u.nome, p.titulo
  FROM usuarios u
  INNER JOIN posts p ON u.id = p.usuario_id
  WHERE u.ativo = 1;
  ```
- **Explicação:** Este exemplo mostra como fazer um INNER JOIN para buscar usuários e seus posts, retornando apenas usuários ativos.

## 📝 Dicas para Criar Bons Passos a Passo

1. **Seja específico:** Cada passo deve ter um objetivo claro
2. **Use ordem lógica:** Organize os passos em sequência que faça sentido
3. **Inclua contexto:** A situação ajuda a entender quando aplicar o passo
4. **Seja detalhado:** Quanto mais informação, melhor o aprendizado

## 💡 Dicas para Criar Bons Exemplos

1. **Seja prático:** Exemplos reais são mais úteis que teóricos
2. **Inclua código quando relevante:** Para tópicos técnicos, código é essencial
3. **Explique o porquê:** A explicação ajuda a entender o raciocínio
4. **Use casos variados:** Diferentes exemplos para diferentes situações

## 🎓 Estrutura Recomendada

### Para Passo a Passo:
1. **Ordem:** Número sequencial (1, 2, 3...)
2. **Título:** Resumo curto do passo
3. **Descrição:** Explicação detalhada
4. **Situação:** Quando usar (opcional mas recomendado)

### Para Exemplos:
1. **Título:** Nome descritivo do exemplo
2. **Descrição:** Contexto do exemplo
3. **Código:** Exemplo prático (quando aplicável)
4. **Explicação:** Por que funciona assim (opcional mas recomendado)
