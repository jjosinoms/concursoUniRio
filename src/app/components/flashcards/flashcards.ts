import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FlashcardsService } from '../../services/flashcards';
import { TopicosService } from '../../services/topicos';
import { Flashcard, Topico } from '../../models/topico.model';

@Component({
  selector: 'app-flashcards',
  imports: [CommonModule],
  templateUrl: './flashcards.html',
  styleUrl: './flashcards.css',
})
export class Flashcards implements OnInit {
  flashcards = signal<Flashcard[]>([]);
  flashcardAtual = signal<Flashcard | null>(null);
  indiceAtual = signal<number>(0);
  mostrarVerso = signal<boolean>(false);
  loading = signal<boolean>(true);
  topico = signal<Topico | null>(null);
  topicoId = signal<string | null>(null);
  disciplinaId = signal<string | null>(null);
  modoAleatorio = signal<boolean>(false);
  disciplinaNome = signal<string>('');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private flashcardsService: FlashcardsService,
    private topicosService: TopicosService
  ) {}

  ngOnInit(): void {
    const topicoId = this.route.snapshot.paramMap.get('topicoId');
    const disciplinaId = this.route.snapshot.paramMap.get('disciplinaId');
    
    this.topicoId.set(topicoId);
    this.disciplinaId.set(disciplinaId);

    if (topicoId) {
      // Carregar flashcards do tópico específico
      this.carregarFlashcardsDoTopico(topicoId);
    } else if (disciplinaId) {
      // Carregar flashcards da disciplina (modo misturado)
      this.carregarFlashcardsDaDisciplina(disciplinaId);
    } else {
      // Carregar todos os flashcards (modo geral)
      this.carregarTodosFlashcards();
    }
  }

  carregarFlashcardsDoTopico(topicoId: string): void {
    this.loading.set(true);
    
    // Carregar informações do tópico
    this.topicosService.getTopicoPorId(topicoId).subscribe({
      next: (topico) => {
        this.topico.set(topico);
      }
    });

    // Carregar flashcards
    this.flashcardsService.getFlashcardsPorTopico(topicoId).subscribe({
      next: (flashcards) => {
        this.flashcards.set(flashcards);
        if (flashcards.length > 0) {
          this.flashcardAtual.set(flashcards[0]);
          this.indiceAtual.set(0);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar flashcards:', error);
        this.loading.set(false);
      }
    });
  }

  carregarFlashcardsDaDisciplina(disciplinaId: string): void {
    this.loading.set(true);
    
    // Carregar nome da disciplina
    this.topicosService.getDados().subscribe({
      next: (dados) => {
        if (dados) {
          const disciplina = dados.disciplinas.find(d => d.id === disciplinaId);
          if (disciplina) {
            this.disciplinaNome.set(disciplina.nome);
          }
        }
      }
    });

    // Carregar flashcards da disciplina
    this.flashcardsService.getFlashcardsPorDisciplina(disciplinaId).subscribe({
      next: (flashcards) => {
        // Embaralhar flashcards para modo aleatório
        const flashcardsEmbaralhados = this.embaralharArray([...flashcards]);
        this.flashcards.set(flashcardsEmbaralhados);
        this.modoAleatorio.set(true);
        
        if (flashcardsEmbaralhados.length > 0) {
          this.flashcardAtual.set(flashcardsEmbaralhados[0]);
          this.indiceAtual.set(0);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar flashcards:', error);
        this.loading.set(false);
      }
    });
  }

  carregarTodosFlashcards(): void {
    this.loading.set(true);
    // Carregar todos os flashcards do JSON
    this.flashcardsService.getTodosFlashcardsDoJSON().subscribe({
      next: (flashcards) => {
        // Embaralhar para modo geral também
        const flashcardsEmbaralhados = this.embaralharArray([...flashcards]);
        this.flashcards.set(flashcardsEmbaralhados);
        this.modoAleatorio.set(true);
        
        if (flashcardsEmbaralhados.length > 0) {
          this.flashcardAtual.set(flashcardsEmbaralhados[0]);
          this.indiceAtual.set(0);
        }
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar flashcards:', error);
        this.loading.set(false);
      }
    });
  }

  /**
   * Embaralha um array usando algoritmo Fisher-Yates
   */
  embaralharArray<T>(array: T[]): T[] {
    const novoArray = [...array];
    for (let i = novoArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [novoArray[i], novoArray[j]] = [novoArray[j], novoArray[i]];
    }
    return novoArray;
  }

  /**
   * Reembaralha os flashcards atuais
   */
  reembaralhar(): void {
    const flashcardsAtuais = this.flashcards();
    const flashcardsEmbaralhados = this.embaralharArray([...flashcardsAtuais]);
    this.flashcards.set(flashcardsEmbaralhados);
    this.indiceAtual.set(0);
    this.flashcardAtual.set(flashcardsEmbaralhados[0]);
    this.mostrarVerso.set(false);
  }

  virarCard(): void {
    this.mostrarVerso.set(!this.mostrarVerso());
  }

  proximoCard(): void {
    const indice = this.indiceAtual();
    const flashcards = this.flashcards();
    
    if (indice < flashcards.length - 1) {
      this.indiceAtual.set(indice + 1);
      this.flashcardAtual.set(flashcards[indice + 1]);
      this.mostrarVerso.set(false);
    }
  }

  cardAnterior(): void {
    const indice = this.indiceAtual();
    const flashcards = this.flashcards();
    
    if (indice > 0) {
      this.indiceAtual.set(indice - 1);
      this.flashcardAtual.set(flashcards[indice - 1]);
      this.mostrarVerso.set(false);
    }
  }

  marcarAcerto(): void {
    const flashcard = this.flashcardAtual();
    if (flashcard) {
      this.flashcardsService.atualizarEstatisticas(flashcard.id, true);
      this.proximoCard();
    }
  }

  marcarErro(): void {
    const flashcard = this.flashcardAtual();
    if (flashcard) {
      this.flashcardsService.atualizarEstatisticas(flashcard.id, false);
      this.proximoCard();
    }
  }

  voltar(): void {
    if (this.topicoId()) {
      this.router.navigate(['/topico', this.topicoId()]);
    } else if (this.disciplinaId()) {
      this.router.navigate(['/']);
    } else {
      this.router.navigate(['/']);
    }
  }

  getProgresso(): number {
    const total = this.flashcards().length;
    if (total === 0) return 0;
    return Math.round(((this.indiceAtual() + 1) / total) * 100);
  }

  getEstatisticas(): { acertos: number; erros: number; total: number } {
    const flashcards = this.flashcards();
    const acertos = flashcards.reduce((sum, f) => sum + f.acertos, 0);
    const erros = flashcards.reduce((sum, f) => sum + f.erros, 0);
    return {
      acertos,
      erros,
      total: acertos + erros
    };
  }

  getBadgeClass(tipo: string): string {
    const classes: { [key: string]: string } = {
      'conceito': 'bg-blue-100 text-blue-800',
      'definicao': 'bg-green-100 text-green-800',
      'exemplo': 'bg-purple-100 text-purple-800',
      'artigo': 'bg-yellow-100 text-yellow-800',
      'subtopic': 'bg-indigo-100 text-indigo-800',
      'texto': 'bg-teal-100 text-teal-800'
    };
    return classes[tipo] || 'bg-gray-100 text-gray-800';
  }

  getDificuldadeClass(dificuldade: string): string {
    // Normalizar dificuldade (suporta com e sem acentos)
    const dificuldadeNormalizada = dificuldade.toLowerCase()
      .replace('fácil', 'facil')
      .replace('média', 'medio')
      .replace('difícil', 'dificil');
    
    const classes: { [key: string]: string } = {
      'facil': 'bg-green-500',
      'medio': 'bg-yellow-500',
      'dificil': 'bg-red-500'
    };
    return classes[dificuldadeNormalizada] || 'bg-gray-500';
  }

  getDificuldadeLabel(dificuldade: string): string {
    // Retornar label formatado
    const dificuldadeLower = dificuldade.toLowerCase();
    if (dificuldadeLower === 'facil' || dificuldadeLower === 'fácil') return 'Fácil';
    if (dificuldadeLower === 'medio' || dificuldadeLower === 'média') return 'Média';
    if (dificuldadeLower === 'dificil' || dificuldadeLower === 'difícil') return 'Difícil';
    return dificuldade;
  }
}
