import { Routes } from '@angular/router';
import { TopicosList } from './components/topicos-list/topicos-list';
import { TopicoDetalhe } from './components/topico-detalhe/topico-detalhe';

export const routes: Routes = [
  { path: '', component: TopicosList },
  { path: 'topico/:id', component: TopicoDetalhe },
  { path: '**', redirectTo: '' }
];
