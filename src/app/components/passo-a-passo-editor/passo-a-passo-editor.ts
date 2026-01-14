import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TopicosService } from '../../services/topicos';
import { PassoAPasso, Exemplo } from '../../models/topico.model';

@Component({
  selector: 'app-passo-a-passo-editor',
  imports: [CommonModule, FormsModule],
  templateUrl: './passo-a-passo-editor.html',
  styleUrl: './passo-a-passo-editor.css',
})
export class PassoAPassoEditor {
  @Input() topicoId: string = '';
  @Input() tipo: 'passo' | 'exemplo' = 'passo';
  @Output() fechar = new EventEmitter<void>();

  passoForm = {
    titulo: '',
    descricao: '',
    situacao: '',
    ordem: 1
  };

  exemploForm = {
    titulo: '',
    descricao: '',
    codigo: '',
    explicacao: ''
  };

  constructor(private topicosService: TopicosService) {}

  salvar(): void {
    if (this.tipo === 'passo') {
      const passo: PassoAPasso = {
        id: this.gerarId(),
        ordem: this.passoForm.ordem,
        titulo: this.passoForm.titulo,
        descricao: this.passoForm.descricao,
        situacao: this.passoForm.situacao || undefined
      };
      this.topicosService.adicionarPassoAPasso(this.topicoId, passo);
    } else {
      const exemplo: Exemplo = {
        id: this.gerarId(),
        titulo: this.exemploForm.titulo,
        descricao: this.exemploForm.descricao,
        codigo: this.exemploForm.codigo || undefined,
        explicacao: this.exemploForm.explicacao || undefined
      };
      this.topicosService.adicionarExemplo(this.topicoId, exemplo);
    }
    this.fechar.emit();
  }

  cancelar(): void {
    this.fechar.emit();
  }

  private gerarId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
