import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TopicosService } from '../../services/topicos';
import { Topico, PassoAPasso, Exemplo } from '../../models/topico.model';
import { PassoAPassoEditor } from '../passo-a-passo-editor/passo-a-passo-editor';

@Component({
  selector: 'app-topico-detalhe',
  imports: [CommonModule, PassoAPassoEditor, RouterLink],
  templateUrl: './topico-detalhe.html',
  styleUrl: './topico-detalhe.css',
})
export class TopicoDetalhe implements OnInit {
  topico = signal<Topico | null>(null);
  loading = signal<boolean>(true);
  mostrarEditor = signal<boolean>(false);
  tipoEditor = signal<'passo' | 'exemplo'>('passo');
  topicoId = signal<string>('');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private topicosService: TopicosService
  ) {}

  ngOnInit(): void {
    const topicoId = this.route.snapshot.paramMap.get('id');
    if (topicoId) {
      this.topicoId.set(topicoId);
      this.topicosService.getTopicoPorId(topicoId).subscribe({
        next: (topico) => {
          this.topico.set(topico);
          this.loading.set(false);
        },
        error: (error) => {
          console.error('Erro ao carregar tópico:', error);
          this.loading.set(false);
        }
      });
    }
  }

  voltar(): void {
    this.router.navigate(['/']);
  }

  abrirEditor(tipo: 'passo' | 'exemplo'): void {
    this.tipoEditor.set(tipo);
    this.mostrarEditor.set(true);
  }

  fecharEditor(): void {
    this.mostrarEditor.set(false);
    // Recarregar dados após salvar
    const topicoId = this.route.snapshot.paramMap.get('id');
    if (topicoId) {
      this.topicosService.getTopicoPorId(topicoId).subscribe({
        next: (topico) => {
          this.topico.set(topico);
        }
      });
    }
  }
}
