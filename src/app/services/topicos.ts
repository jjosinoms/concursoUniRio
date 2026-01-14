import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, forkJoin } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DadosTopicos, Disciplina, Topico, PassoAPasso, Exemplo } from '../models/topico.model';

interface DisciplinaJSON {
  disciplina: {
    id: string;
    nome: string;
    icone: string;
  };
  topicos: Topico[];
}

@Injectable({
  providedIn: 'root',
})
export class TopicosService {
  private dadosTopicos = signal<DadosTopicos | null>(null);
  private readonly DISCIPLINAS = [
    'legislacao',
    'linguistica',
    'informatica',
    'raciocinio',
    'tecnico-ti'
  ];

  constructor(private http: HttpClient) {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregarDadosSeparados().subscribe({
      next: (dados) => {
        this.dadosTopicos.set(dados);
      },
      error: (error) => {
        console.error('Erro ao carregar dados:', error);
        // Fallback para o arquivo principal
        this.carregarDadosPrincipal();
      }
    });
  }

  private carregarDadosSeparados(): Observable<DadosTopicos> {
    // Carrega todos os arquivos JSON separados
    const requests = this.DISCIPLINAS.map(disciplinaId =>
      this.http.get<DisciplinaJSON>(`assets/${disciplinaId}.json`).pipe(
        catchError(error => {
          console.warn(`Erro ao carregar ${disciplinaId}.json:`, error);
          return of(null);
        })
      )
    );

    return forkJoin(requests).pipe(
      map(responses => {
        const disciplinas: Disciplina[] = [];

        responses.forEach((response, index) => {
          if (response) {
            disciplinas.push({
              id: response.disciplina.id,
              nome: response.disciplina.nome,
              icone: response.disciplina.icone,
              topicos: response.topicos
            });
          }
        });

        return { disciplinas };
      })
    );
  }

  private carregarDadosPrincipal(): void {
    this.http.get<DadosTopicos>('assets/topicos.json').subscribe({
      next: (dados) => {
        this.dadosTopicos.set(dados);
      },
      error: (error) => {
        console.error('Erro ao carregar topicos.json:', error);
      }
    });
  }

  getDados(): Observable<DadosTopicos | null> {
    if (this.dadosTopicos()) {
      return of(this.dadosTopicos());
    }
    return this.carregarDadosSeparados().pipe(
      map(dados => {
        this.dadosTopicos.set(dados);
        return dados;
      }),
      catchError(error => {
        console.error('Erro ao carregar dados:', error);
        return this.http.get<DadosTopicos>('assets/topicos.json').pipe(
          map(dados => {
            this.dadosTopicos.set(dados);
            return dados;
          }),
          catchError(() => of(null))
        );
      })
    );
  }

  getDisciplinas(): Observable<Disciplina[]> {
    return this.getDados().pipe(
      map(dados => dados?.disciplinas || [])
    );
  }

  getTopicoPorId(topicoId: string): Observable<Topico | null> {
    return this.getDados().pipe(
      map(dados => {
        if (!dados) return null;
        for (const disciplina of dados.disciplinas) {
          const topico = disciplina.topicos.find(t => t.id === topicoId);
          if (topico) return topico;
        }
        return null;
      })
    );
  }

  adicionarPassoAPasso(topicoId: string, passo: PassoAPasso): void {
    const dados = this.dadosTopicos();
    if (!dados) return;

    for (const disciplina of dados.disciplinas) {
      const topico = disciplina.topicos.find(t => t.id === topicoId);
      if (topico) {
        topico.passoAPasso.push(passo);
        this.salvarDados(dados);
        break;
      }
    }
  }

  adicionarExemplo(topicoId: string, exemplo: Exemplo): void {
    const dados = this.dadosTopicos();
    if (!dados) return;

    for (const disciplina of dados.disciplinas) {
      const topico = disciplina.topicos.find(t => t.id === topicoId);
      if (topico) {
        topico.exemplos.push(exemplo);
        this.salvarDados(dados);
        break;
      }
    }
  }

  atualizarPassoAPasso(topicoId: string, passoId: string, passoAtualizado: PassoAPasso): void {
    const dados = this.dadosTopicos();
    if (!dados) return;

    for (const disciplina of dados.disciplinas) {
      const topico = disciplina.topicos.find(t => t.id === topicoId);
      if (topico) {
        const index = topico.passoAPasso.findIndex(p => p.id === passoId);
        if (index !== -1) {
          topico.passoAPasso[index] = passoAtualizado;
          this.salvarDados(dados);
        }
        break;
      }
    }
  }

  atualizarExemplo(topicoId: string, exemploId: string, exemploAtualizado: Exemplo): void {
    const dados = this.dadosTopicos();
    if (!dados) return;

    for (const disciplina of dados.disciplinas) {
      const topico = disciplina.topicos.find(t => t.id === topicoId);
      if (topico) {
        const index = topico.exemplos.findIndex(e => e.id === exemploId);
        if (index !== -1) {
          topico.exemplos[index] = exemploAtualizado;
          this.salvarDados(dados);
        }
        break;
      }
    }
  }

  removerPassoAPasso(topicoId: string, passoId: string): void {
    const dados = this.dadosTopicos();
    if (!dados) return;

    for (const disciplina of dados.disciplinas) {
      const topico = disciplina.topicos.find(t => t.id === topicoId);
      if (topico) {
        topico.passoAPasso = topico.passoAPasso.filter(p => p.id !== passoId);
        this.salvarDados(dados);
        break;
      }
    }
  }

  removerExemplo(topicoId: string, exemploId: string): void {
    const dados = this.dadosTopicos();
    if (!dados) return;

    for (const disciplina of dados.disciplinas) {
      const topico = disciplina.topicos.find(t => t.id === topicoId);
      if (topico) {
        topico.exemplos = topico.exemplos.filter(e => e.id !== exemploId);
        this.salvarDados(dados);
        break;
      }
    }
  }

  private salvarDados(dados: DadosTopicos): void {
    // Em uma aplicação real, isso seria uma chamada HTTP para salvar no servidor
    // Por enquanto, apenas atualizamos o estado local
    this.dadosTopicos.set(JSON.parse(JSON.stringify(dados)));
    
    // Para salvar no localStorage como backup
    try {
      localStorage.setItem('topicos_backup', JSON.stringify(dados));
    } catch (error) {
      console.error('Erro ao salvar no localStorage:', error);
    }
  }

  exportarDados(): string {
    const dados = this.dadosTopicos();
    return dados ? JSON.stringify(dados, null, 2) : '';
  }
}
