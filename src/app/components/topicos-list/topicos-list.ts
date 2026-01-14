import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { TopicosService } from '../../services/topicos';
import { Disciplina, Topico } from '../../models/topico.model';

@Component({
  selector: 'app-topicos-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './topicos-list.html',
  styleUrl: './topicos-list.css',
})
export class TopicosList implements OnInit {
  disciplinas = signal<Disciplina[]>([]);
  disciplinaSelecionada = signal<string>('legislacao');
  loading = signal<boolean>(true);

  constructor(
    private topicosService: TopicosService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.topicosService.getDisciplinas().subscribe({
      next: (disciplinas) => {
        this.disciplinas.set(disciplinas);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar disciplinas:', error);
        this.loading.set(false);
      }
    });
  }

  selecionarDisciplina(disciplinaId: string): void {
    this.disciplinaSelecionada.set(disciplinaId);
  }

  verDetalhes(topico: Topico): void {
    this.router.navigate(['/topico', topico.id]);
  }

  getDisciplinaAtual(): Disciplina | undefined {
    return this.disciplinas().find(d => d.id === this.disciplinaSelecionada());
  }
}
