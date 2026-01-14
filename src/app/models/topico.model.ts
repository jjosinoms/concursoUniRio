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
