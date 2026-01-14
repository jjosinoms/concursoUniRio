export interface PassoAPasso {
  id: string;
  ordem: number;
  titulo: string;
  descricao: string;
  situacao?: string;
}

export interface Exemplo {
  id: string;
  titulo: string;
  descricao: string;
  codigo?: string;
  explicacao?: string;
}

export interface Topico {
  id: string;
  numero: number | string;
  titulo: string;
  descricao: string;
  subtopicos: string[];
  passoAPasso: PassoAPasso[];
  exemplos: Exemplo[];
}

export interface Disciplina {
  id: string;
  nome: string;
  icone: string;
  topicos: Topico[];
}

export interface DadosTopicos {
  disciplinas: Disciplina[];
}

export interface Flashcard {
  id: string;
  topicoId: string;
  disciplinaId: string;
  frente: string;        // Pergunta ou conceito
  verso: string;        // Resposta ou explicação
  tipo: 'conceito' | 'definicao' | 'exemplo' | 'artigo' | 'subtopic' | 'texto';
  dificuldade: 'facil' | 'medio' | 'dificil' | 'fácil' | 'média' | 'difícil';
  ultimaRevisao?: Date;
  proximaRevisao?: Date;
  acertos: number;
  erros: number;
  ordem?: number;       // Para manter ordem original
}
