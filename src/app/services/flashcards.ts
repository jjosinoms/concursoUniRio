import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, forkJoin } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { TopicosService } from './topicos';
import { Flashcard, Topico, Disciplina } from '../models/topico.model';

interface FlashcardsJSON {
  flashcards: Flashcard[];
}

@Injectable({
  providedIn: 'root',
})
export class FlashcardsService {
  private flashcards = signal<Flashcard[]>([]);
  private flashcardsJSON = signal<Flashcard[]>([]);
  private readonly STORAGE_KEY = 'flashcards_plataforma_estudos';
  private readonly JSON_PATH = 'assets/flashcards.json';

  constructor(
    private topicosService: TopicosService,
    private http: HttpClient
  ) {
    this.carregarFlashcardsDoJSON();
    this.carregarFlashcards();
  }

  /**
   * Gera flashcards automaticamente a partir de um tópico
   * Foca em perguntas técnicas e objetivas, sem repetir exemplos
   */
  gerarFlashcardsDoTopico(topico: Topico, disciplinaId: string): Flashcard[] {
    const flashcards: Flashcard[] = [];
    let ordem = 0;

    // 1. Flashcard do tópico principal - definição técnica
    if (topico.descricao) {
      const pergunta = this.criarPerguntaTecnica(topico.titulo, topico.descricao);
      flashcards.push({
        id: `${topico.id}-flashcard-principal`,
        topicoId: topico.id,
        disciplinaId: disciplinaId,
        frente: pergunta,
        verso: this.extrairRespostaTecnica(topico.descricao),
        tipo: 'definicao',
        dificuldade: 'facil',
        acertos: 0,
        erros: 0,
        ordem: ordem++
      });
    }

    // 2. Flashcards dos subtópicos - conceitos técnicos
    topico.subtopicos.forEach((subtopic, index) => {
      const pergunta = this.criarPerguntaSubtopico(subtopic, topico.titulo);
      flashcards.push({
        id: `${topico.id}-flashcard-subtopic-${index}`,
        topicoId: topico.id,
        disciplinaId: disciplinaId,
        frente: pergunta,
        verso: this.extrairConceitoTecnico(subtopic, topico),
        tipo: 'subtopic',
        dificuldade: 'medio',
        acertos: 0,
        erros: 0,
        ordem: ordem++
      });
    });

    // 3. Flashcards dos passos a passo - conceitos e procedimentos técnicos
    topico.passoAPasso.forEach((passo, index) => {
      // Criar flashcard com pergunta técnica baseada no título
      const pergunta = this.criarPerguntaPasso(passo.titulo);
      const resposta = this.extrairRespostaPasso(passo);
      
      flashcards.push({
        id: `${topico.id}-flashcard-passo-${passo.id}`,
        topicoId: topico.id,
        disciplinaId: disciplinaId,
        frente: pergunta,
        verso: resposta,
        tipo: 'conceito',
        dificuldade: this.avaliarDificuldade(passo.descricao),
        acertos: 0,
        erros: 0,
        ordem: ordem++
      });

      // Se o passo tiver situação específica, criar flashcard adicional
      if (passo.situacao && passo.situacao.trim().length > 20) {
        flashcards.push({
          id: `${topico.id}-flashcard-situacao-${passo.id}`,
          topicoId: topico.id,
          disciplinaId: disciplinaId,
          frente: `Quando aplicar: ${passo.titulo}?`,
          verso: passo.situacao,
          tipo: 'conceito',
          dificuldade: 'medio',
          acertos: 0,
          erros: 0,
          ordem: ordem++
        });
      }
    });

    return flashcards;
  }

  /**
   * Cria pergunta técnica a partir do título e descrição
   */
  private criarPerguntaTecnica(titulo: string, descricao: string): string {
    // Extrair conceitos-chave do título
    const palavrasChave = titulo.split(/[:\-–]/)[0].trim();
    
    // Criar perguntas mais técnicas baseadas no conteúdo
    if (descricao.toLowerCase().includes('lei') || descricao.toLowerCase().includes('artigo')) {
      return `Qual a definição técnica de: ${palavrasChave}?`;
    }
    if (descricao.toLowerCase().includes('princípio') || descricao.toLowerCase().includes('fundamento')) {
      return `Quais são os fundamentos técnicos de: ${palavrasChave}?`;
    }
    if (descricao.toLowerCase().includes('conceito') || descricao.toLowerCase().includes('definição')) {
      return `Defina tecnicamente: ${palavrasChave}`;
    }
    
    return `O que é: ${palavrasChave}?`;
  }

  /**
   * Extrai resposta técnica da descrição
   */
  private extrairRespostaTecnica(descricao: string): string {
    // Limpar e focar na resposta técnica
    let resposta = descricao.trim();
    
    // Remover frases introdutórias genéricas
    resposta = resposta.replace(/^(Este|Esta|O|A|Os|As)\s+(é|são|foi|foram)\s+/i, '');
    
    // Focar nas primeiras 2-3 frases que contêm a definição técnica
    const frases = resposta.split(/[.!?]+/).filter((f: string) => f.trim().length > 20);
    if (frases.length > 0) {
      return frases.slice(0, Math.min(3, frases.length)).join('. ').trim() + '.';
    }
    
    return resposta;
  }

  /**
   * Cria pergunta técnica para subtópico
   */
  private criarPerguntaSubtopico(subtopic: string, topicoTitulo: string): string {
    // Criar perguntas mais técnicas e diretas
    if (subtopic.toLowerCase().includes('princípio') || subtopic.toLowerCase().includes('princípios')) {
      return `Quais são os princípios de: ${subtopic}?`;
    }
    if (subtopic.toLowerCase().includes('conceito') || subtopic.toLowerCase().includes('definição')) {
      return `Defina: ${subtopic}`;
    }
    if (subtopic.toLowerCase().includes('direito') || subtopic.toLowerCase().includes('dever')) {
      return `Quais são os ${subtopic.toLowerCase()}?`;
    }
    if (subtopic.toLowerCase().includes('procedimento') || subtopic.toLowerCase().includes('processo')) {
      return `Como funciona o procedimento de: ${subtopic}?`;
    }
    
    return `Explique tecnicamente: ${subtopic}`;
  }

  /**
   * Extrai conceito técnico do subtópico baseado no contexto do tópico
   */
  private extrairConceitoTecnico(subtopic: string, topico: Topico): string {
    // Buscar informações relacionadas nos passos a passo
    const palavrasChaveSubtopico = subtopic.toLowerCase().split(/\s+/).filter(p => p.length > 4);
    
    const passoRelacionado = topico.passoAPasso.find(p => {
      const tituloLower = p.titulo.toLowerCase();
      const descricaoLower = p.descricao.toLowerCase();
      return palavrasChaveSubtopico.some(palavra => 
        tituloLower.includes(palavra) || descricaoLower.includes(palavra)
      );
    });

    if (passoRelacionado) {
      const resposta = this.extrairRespostaPasso(passoRelacionado);
      // Se a resposta for muito genérica, buscar mais informações
      if (resposta.length < 50) {
        // Buscar em outros passos relacionados
        const outrosPassos = topico.passoAPasso.filter(p => 
          p.id !== passoRelacionado.id && 
          palavrasChaveSubtopico.some(palavra => 
            p.descricao.toLowerCase().includes(palavra)
          )
        );
        
        if (outrosPassos.length > 0) {
          const infoAdicional = this.extrairRespostaPasso(outrosPassos[0]);
          return `${resposta} ${infoAdicional}`;
        }
      }
      return resposta;
    }

    // Buscar na descrição do tópico
    const palavrasChave = subtopic.split(/\s+/).slice(0, 3);
    const frasesRelacionadas = topico.descricao.split(/[.!?]/).filter(frase => 
      palavrasChave.some(palavra => frase.toLowerCase().includes(palavra.toLowerCase())) &&
      frase.trim().length > 20
    );

    if (frasesRelacionadas.length > 0) {
      return frasesRelacionadas[0].trim() + '.';
    }

    // Buscar em todos os passos por palavras-chave
    for (const passo of topico.passoAPasso) {
      if (palavrasChave.some(palavra => passo.descricao.toLowerCase().includes(palavra.toLowerCase()))) {
        return this.extrairRespostaPasso(passo);
      }
    }

    return `${subtopic} é um conceito técnico fundamental dentro do contexto de ${topico.titulo}.`;
  }

  /**
   * Cria pergunta técnica a partir do título do passo
   */
  private criarPerguntaPasso(titulo: string): string {
    // Extrair o conceito principal do título
    let conceito = titulo
      .replace(/^(Entender|Compreender|Estudar|Conhecer|Aprender|Identificar|Aplicar)\s+(os|as|o|a|sobre|de)\s+/i, '')
      .replace(/^(Entender|Compreender|Estudar|Conhecer|Aprender|Identificar|Aplicar)\s+/i, '')
      .trim();

    // Remover artigos no início
    conceito = conceito.replace(/^(os|as|o|a|um|uma)\s+/i, '');

    // Transformar em perguntas técnicas mais diretas
    if (titulo.toLowerCase().includes('conceito') || titulo.toLowerCase().includes('definição')) {
      return `Defina tecnicamente: ${conceito}`;
    }
    if (titulo.toLowerCase().includes('direito') || titulo.toLowerCase().includes('dever')) {
      return `Quais são os ${conceito.toLowerCase()}?`;
    }
    if (titulo.toLowerCase().includes('procedimento') || titulo.toLowerCase().includes('processo')) {
      return `Como funciona o procedimento de: ${conceito}?`;
    }
    if (titulo.toLowerCase().includes('provimento') || titulo.toLowerCase().includes('vacância')) {
      return `O que é: ${conceito}?`;
    }
    if (titulo.toLowerCase().includes('regime') || titulo.toLowerCase().includes('penalidade')) {
      return `Quais são as características do ${conceito.toLowerCase()}?`;
    }
    
    // Pergunta técnica padrão
    return `O que é: ${conceito}?`;
  }

  /**
   * Extrai resposta técnica do passo, focando em informações objetivas
   */
  private extrairRespostaPasso(passo: any): string {
    let resposta = passo.descricao.trim();
    
    // Remover frases introdutórias genéricas
    resposta = resposta.replace(/^(É|São|É importante|É necessário|É fundamental|Esta|Este)\s+/i, '');
    
    // Extrair listas e definições técnicas
    const temLista = resposta.includes(':') && (resposta.includes(',') || resposta.includes(';'));
    
    if (temLista) {
      // Extrair a parte com a lista técnica
      const partes = resposta.split(':');
      if (partes.length > 1) {
        const definicao = partes[0].trim();
        const lista = partes.slice(1).join(':').trim();
        
        // Limpar a lista
        let listaLimpa = lista
          .replace(/^(Pode ocorrer por|pode ocorrer por|Ocorre por|ocorre por|Pode ser|pode ser):\s*/i, '')
          .replace(/^(São|são|Inclui|inclui):\s*/i, '')
          .trim();
        
        // Formatar melhor a lista
        listaLimpa = listaLimpa.replace(/\s*,\s*/g, ', ').replace(/\s*;\s*/g, '; ');
        
        return `${definicao}. ${listaLimpa}`;
      }
    }
    
    // Se a descrição for muito longa, focar nas primeiras frases técnicas
    const frases = resposta.split(/[.!?]+/).filter((f: string) => f.trim().length > 15);
    if (frases.length > 3) {
      // Pegar as 2-3 primeiras frases que contêm informação técnica mais objetiva
      const frasesTecnicas = frases.slice(0, 3).filter((f: string) => 
        !f.toLowerCase().includes('importante') && 
        !f.toLowerCase().includes('necessário') &&
        !f.toLowerCase().includes('fundamental')
      );
      
      if (frasesTecnicas.length > 0) {
        resposta = frasesTecnicas.join('. ').trim() + '.';
      } else {
        resposta = frases.slice(0, 2).join('. ').trim() + '.';
      }
    }
    
    return resposta;
  }

  /**
   * Avalia a dificuldade baseada no conteúdo
   */
  private avaliarDificuldade(descricao: string): 'facil' | 'medio' | 'dificil' {
    const palavrasComplexas = ['procedimento', 'processo', 'aplicação', 'implementação', 'metodologia', 'técnica avançada'];
    const palavrasSimples = ['conceito', 'definição', 'básico', 'fundamental', 'introdução'];
    
    const descricaoLower = descricao.toLowerCase();
    
    if (palavrasComplexas.some(p => descricaoLower.includes(p))) {
      return 'dificil';
    }
    if (palavrasSimples.some(p => descricaoLower.includes(p))) {
      return 'facil';
    }
    
    return 'medio';
  }

  /**
   * Normaliza dificuldade (converte com acentos para sem acentos)
   */
  private normalizarDificuldade(dificuldade: string): 'facil' | 'medio' | 'dificil' {
    const dificuldadeLower = dificuldade.toLowerCase();
    if (dificuldadeLower === 'fácil') return 'facil';
    if (dificuldadeLower === 'média') return 'medio';
    if (dificuldadeLower === 'difícil') return 'dificil';
    return dificuldadeLower as 'facil' | 'medio' | 'dificil';
  }

  /**
   * Carrega flashcards do arquivo JSON
   */
  private carregarFlashcardsDoJSON(): void {
    this.http.get<FlashcardsJSON>(this.JSON_PATH).pipe(
      catchError(error => {
        console.warn('Arquivo flashcards.json não encontrado, usando geração automática:', error);
        return of({ flashcards: [] });
      })
    ).subscribe({
      next: (dados) => {
        // Inicializar estatísticas se não existirem
        const flashcardsComEstatisticas = dados.flashcards.map(f => ({
          ...f,
          acertos: f.acertos || 0,
          erros: f.erros || 0,
          ultimaRevisao: f.ultimaRevisao ? new Date(f.ultimaRevisao) : undefined,
          proximaRevisao: f.proximaRevisao ? new Date(f.proximaRevisao) : undefined
        }));
        this.flashcardsJSON.set(flashcardsComEstatisticas);
        console.log(`✅ Carregados ${flashcardsComEstatisticas.length} flashcards do JSON`);
      }
    });
  }

  /**
   * Mapeia IDs de tópicos para IDs de flashcards
   */
  private mapearTopicoId(topicoId: string): string[] {
    // Mapeamento de IDs antigos para novos
    const mapeamento: { [key: string]: string } = {
      'legislacao-1': 'LEG1',
      'legislacao-2': 'LEG2',
      'legislacao-3': 'LEG3',
      'legislacao-4': 'LEG4',
      'legislacao-5': 'LEG5',
      'legislacao-6': 'LEG6',
      'legislacao-7': 'LEG7',
      'legislacao-8': 'LEG8',
      'linguistica-1': 'POR1',
      'linguistica-2': 'POR2',
      'linguistica-3': 'POR3',
      'linguistica-6': 'POR6',
      'linguistica-8': 'POR8',
      'linguistica-15': 'POR15',
      'informatica-1': 'INF1',
      'informatica-3': 'INF3',
      'informatica-6': 'INF6',
      'informatica-7': 'INF7',
      'raciocinio-1': 'RLM1',
      'raciocinio-3': 'RLM3',
      'raciocinio-11': 'RLM11',
      'raciocinio-12': 'RLM12',
      'tecnico-ti-1.1': 'CE1.1',
      'tecnico-ti-1.2': 'CE1.2',
      'tecnico-ti-2.2': 'CE2.2',
      'tecnico-ti-3.1': 'CE3.1',
      'tecnico-ti-4.1': 'CE4.1',
      'tecnico-ti-5.1': 'CE5.1',
      'tecnico-ti-6.1': 'CE6.1',
      'tecnico-ti-7.1': 'CE7.1'
    };

    const idsPossiveis = [topicoId];
    if (mapeamento[topicoId]) {
      idsPossiveis.push(mapeamento[topicoId]);
    }
    return idsPossiveis;
  }

  /**
   * Mapeia IDs de disciplinas para IDs de flashcards
   */
  private mapearDisciplinaId(disciplinaId: string): string {
    const mapeamento: { [key: string]: string } = {
      'legislacao': 'LEG',
      'linguistica': 'POR',
      'informatica': 'INF',
      'raciocinio': 'RLM',
      'tecnico-ti': 'CE'
    };
    return mapeamento[disciplinaId] || disciplinaId;
  }

  /**
   * Obtém flashcards de um tópico específico
   * Prioriza flashcards do JSON, depois gera automaticamente se não encontrar
   */
  getFlashcardsPorTopico(topicoId: string): Observable<Flashcard[]> {
    console.log(`🔍 Buscando flashcards para tópico: ${topicoId}`);
    
    // 1. Verificar flashcards do JSON primeiro (com mapeamento de IDs)
    const idsPossiveis = this.mapearTopicoId(topicoId);
    console.log(`📋 IDs possíveis para busca:`, idsPossiveis);
    
    let flashcardsDoJSON = this.flashcardsJSON().filter(f => 
      idsPossiveis.includes(f.topicoId)
    );
    
    console.log(`📚 Flashcards encontrados por tópico: ${flashcardsDoJSON.length}`);
    
    // Se não encontrou por tópico, tentar buscar por disciplina
    if (flashcardsDoJSON.length === 0) {
      console.log(`⚠️ Não encontrou por tópico, buscando por disciplina...`);
      return forkJoin({
        topico: this.topicosService.getTopicoPorId(topicoId),
        dados: this.topicosService.getDados()
      }).pipe(
        map(({ topico, dados }) => {
          if (!topico || !dados) {
            console.log(`❌ Tópico ou dados não encontrados`);
            return [];
          }

          // Encontrar disciplina do tópico
          let disciplinaId = '';
          for (const disciplina of dados.disciplinas) {
            const encontrado = disciplina.topicos.find(t => t.id === topicoId);
            if (encontrado) {
              disciplinaId = disciplina.id;
              break;
            }
          }

          if (!disciplinaId) {
            console.log(`❌ Disciplina não encontrada para tópico ${topicoId}`);
            return [];
          }

          // Buscar flashcards da disciplina no JSON
          const disciplinaIdMapeado = this.mapearDisciplinaId(disciplinaId);
          console.log(`🔍 Buscando flashcards da disciplina: ${disciplinaId} -> ${disciplinaIdMapeado}`);
          
          flashcardsDoJSON = this.flashcardsJSON().filter(f => 
            f.disciplinaId === disciplinaIdMapeado
          );

          console.log(`📚 Flashcards encontrados por disciplina: ${flashcardsDoJSON.length}`);

          if (flashcardsDoJSON.length > 0) {
            const flashcardsComEstatisticas = this.carregarEstatisticas(flashcardsDoJSON);
            console.log(`✅ Retornando ${flashcardsComEstatisticas.length} flashcards do JSON`);
            return flashcardsComEstatisticas.sort((a, b) => (a.ordem || 0) - (b.ordem || 0));
          }

          // Se ainda não encontrou, gerar automaticamente
          console.log(`⚠️ Gerando flashcards automaticamente...`);
          const novosFlashcards = this.gerarFlashcardsDoTopico(topico, disciplinaId);
          this.salvarFlashcards([...this.flashcards(), ...novosFlashcards]);
          return novosFlashcards.sort((a, b) => (a.ordem || 0) - (b.ordem || 0));
        })
      );
    }

    // Se encontrou flashcards no JSON
    if (flashcardsDoJSON.length > 0) {
      const flashcardsComEstatisticas = this.carregarEstatisticas(flashcardsDoJSON);
      console.log(`✅ Retornando ${flashcardsComEstatisticas.length} flashcards do JSON (encontrados por tópico)`);
      return of(flashcardsComEstatisticas.sort((a, b) => (a.ordem || 0) - (b.ordem || 0)));
    }

    // 2. Verificar flashcards salvos no localStorage
    const flashcardsExistentes = this.flashcards().filter(f => f.topicoId === topicoId);
    
    if (flashcardsExistentes.length > 0) {
      return of(flashcardsExistentes.sort((a, b) => (a.ordem || 0) - (b.ordem || 0)));
    }

    // 3. Se não encontrar, gerar automaticamente
    return forkJoin({
      topico: this.topicosService.getTopicoPorId(topicoId),
      dados: this.topicosService.getDados()
    }).pipe(
      map(({ topico, dados }) => {
        if (!topico || !dados) return [];

        // Encontrar disciplina do tópico
        let disciplinaId = '';
        for (const disciplina of dados.disciplinas) {
          const encontrado = disciplina.topicos.find(t => t.id === topicoId);
          if (encontrado) {
            disciplinaId = disciplina.id;
            break;
          }
        }

        if (!disciplinaId) return [];

        // Gerar novos flashcards
        const novosFlashcards = this.gerarFlashcardsDoTopico(topico, disciplinaId);
        this.salvarFlashcards([...this.flashcards(), ...novosFlashcards]);
        return novosFlashcards.sort((a, b) => (a.ordem || 0) - (b.ordem || 0));
      })
    );
  }

  /**
   * Carrega estatísticas do localStorage para flashcards do JSON
   */
  private carregarEstatisticas(flashcards: Flashcard[]): Flashcard[] {
    try {
      const dados = localStorage.getItem(this.STORAGE_KEY);
      if (!dados) return flashcards;

      const flashcardsSalvos: Flashcard[] = JSON.parse(dados).map((f: any) => ({
        ...f,
        ultimaRevisao: f.ultimaRevisao ? new Date(f.ultimaRevisao) : undefined,
        proximaRevisao: f.proximaRevisao ? new Date(f.proximaRevisao) : undefined
      }));

      // Mesclar estatísticas dos flashcards salvos com os do JSON
      return flashcards.map(flashcardJSON => {
        const flashcardSalvo = flashcardsSalvos.find(f => f.id === flashcardJSON.id);
        if (flashcardSalvo) {
          return {
            ...flashcardJSON,
            acertos: flashcardSalvo.acertos,
            erros: flashcardSalvo.erros,
            ultimaRevisao: flashcardSalvo.ultimaRevisao,
            proximaRevisao: flashcardSalvo.proximaRevisao
          };
        }
        return flashcardJSON;
      });
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
      return flashcards;
    }
  }

  /**
   * Obtém flashcards de uma disciplina (todos os tópicos misturados)
   * Prioriza flashcards do JSON
   */
  getFlashcardsPorDisciplina(disciplinaId: string): Observable<Flashcard[]> {
    // Mapear ID da disciplina
    const disciplinaIdMapeado = this.mapearDisciplinaId(disciplinaId);
    console.log(`🔍 Buscando flashcards da disciplina: ${disciplinaId} -> ${disciplinaIdMapeado}`);
    
    // 1. Verificar flashcards do JSON primeiro
    const flashcardsDoJSON = this.flashcardsJSON().filter(f => 
      f.disciplinaId === disciplinaIdMapeado
    );
    
    console.log(`📚 Flashcards encontrados por disciplina: ${flashcardsDoJSON.length}`);
    
    if (flashcardsDoJSON.length > 0) {
      const flashcardsComEstatisticas = this.carregarEstatisticas(flashcardsDoJSON);
      console.log(`✅ Retornando ${flashcardsComEstatisticas.length} flashcards do JSON (disciplina)`);
      // Não ordenar por ordem, deixar para o componente embaralhar
      return of(flashcardsComEstatisticas);
    }

    // 2. Se não encontrar no JSON, gerar automaticamente
    return this.topicosService.getDados().pipe(
      map(dados => {
        if (!dados) return [];

        const disciplina = dados.disciplinas.find(d => d.id === disciplinaId);
        if (!disciplina) return [];

        const flashcards: Flashcard[] = [];
        
        disciplina.topicos.forEach(topico => {
          const flashcardsTopico = this.gerarFlashcardsDoTopico(topico, disciplinaId);
          flashcards.push(...flashcardsTopico);
        });

        return flashcards;
      })
    );
  }

  /**
   * Obtém todos os flashcards do localStorage
   */
  getTodosFlashcards(): Flashcard[] {
    return this.flashcards();
  }

  /**
   * Obtém todos os flashcards do JSON
   */
  getTodosFlashcardsDoJSON(): Observable<Flashcard[]> {
    const todosFlashcards = this.flashcardsJSON();
    if (todosFlashcards.length > 0) {
      const flashcardsComEstatisticas = this.carregarEstatisticas(todosFlashcards);
      return of(flashcardsComEstatisticas.sort((a, b) => (a.ordem || 0) - (b.ordem || 0)));
    }
    return of([]);
  }

  /**
   * Atualiza estatísticas de um flashcard
   */
  atualizarEstatisticas(flashcardId: string, acertou: boolean): void {
    const flashcards = this.flashcards();
    const index = flashcards.findIndex(f => f.id === flashcardId);
    
    if (index !== -1) {
      const flashcard = flashcards[index];
      if (acertou) {
        flashcard.acertos++;
      } else {
        flashcard.erros++;
      }
      flashcard.ultimaRevisao = new Date();
      
      // Calcular próxima revisão baseado na dificuldade e performance
      const diasParaProximaRevisao = this.calcularProximaRevisao(flashcard, acertou);
      flashcard.proximaRevisao = new Date();
      flashcard.proximaRevisao.setDate(flashcard.proximaRevisao.getDate() + diasParaProximaRevisao);
      
      flashcards[index] = flashcard;
      this.salvarFlashcards(flashcards);
    }
  }

  /**
   * Calcula quando o flashcard deve ser revisado novamente
   */
  private calcularProximaRevisao(flashcard: Flashcard, acertou: boolean): number {
    const taxaAcerto = flashcard.acertos / (flashcard.acertos + flashcard.erros || 1);
    const dificuldade = this.normalizarDificuldade(flashcard.dificuldade);
    
    if (acertou) {
      if (taxaAcerto >= 0.8) {
        // Muito bom, revisar em mais tempo
        return dificuldade === 'facil' ? 7 : dificuldade === 'medio' ? 5 : 3;
      } else {
        // Precisar revisar mais cedo
        return dificuldade === 'facil' ? 3 : dificuldade === 'medio' ? 2 : 1;
      }
    } else {
      // Errou, revisar amanhã
      return 1;
    }
  }

  /**
   * Salva flashcards no localStorage
   */
  private salvarFlashcards(flashcards: Flashcard[]): void {
    this.flashcards.set(flashcards);
    try {
      // Converter dates para strings para JSON
      const flashcardsSerializados = flashcards.map(f => ({
        ...f,
        ultimaRevisao: f.ultimaRevisao?.toISOString(),
        proximaRevisao: f.proximaRevisao?.toISOString()
      }));
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(flashcardsSerializados));
    } catch (error) {
      console.error('Erro ao salvar flashcards:', error);
    }
  }

  /**
   * Carrega flashcards do localStorage
   */
  private carregarFlashcards(): void {
    try {
      const dados = localStorage.getItem(this.STORAGE_KEY);
      if (dados) {
        const flashcardsSerializados = JSON.parse(dados);
        const flashcards = flashcardsSerializados.map((f: any) => ({
          ...f,
          ultimaRevisao: f.ultimaRevisao ? new Date(f.ultimaRevisao) : undefined,
          proximaRevisao: f.proximaRevisao ? new Date(f.proximaRevisao) : undefined
        }));
        this.flashcards.set(flashcards);
      }
    } catch (error) {
      console.error('Erro ao carregar flashcards:', error);
    }
  }

  /**
   * Remove um flashcard
   */
  removerFlashcard(flashcardId: string): void {
    const flashcards = this.flashcards().filter(f => f.id !== flashcardId);
    this.salvarFlashcards(flashcards);
  }

  /**
   * Cria ou atualiza um flashcard manualmente
   */
  salvarFlashcard(flashcard: Flashcard): void {
    const flashcards = this.flashcards();
    const index = flashcards.findIndex(f => f.id === flashcard.id);
    
    if (index !== -1) {
      flashcards[index] = flashcard;
    } else {
      flashcards.push(flashcard);
    }
    
    this.salvarFlashcards(flashcards);
  }
}
