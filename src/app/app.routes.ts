import { Routes } from '@angular/router';
import { TopicosList } from './components/topicos-list/topicos-list';
import { TopicoDetalhe } from './components/topico-detalhe/topico-detalhe';
import { Flashcards } from './components/flashcards/flashcards';

export const routes: Routes = [
  { path: '', component: TopicosList },
  { path: 'topico/:id', component: TopicoDetalhe },
  { path: 'flashcards/disciplina/:disciplinaId', component: Flashcards },
  { path: 'flashcards/:topicoId', component: Flashcards },
  { path: 'flashcards', component: Flashcards },
  { path: '**', redirectTo: '' }
];
