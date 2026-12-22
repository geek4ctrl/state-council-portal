import { Routes } from '@angular/router';
import { PresentationComponent } from './pages/presentation/presentation.component';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    data: { titleKey: 'header.nav.home', descriptionKey: 'home.explainer.aside.body' }
  },
  {
    path: 'presentation/:section',
    loadComponent: () =>
      import('./pages/presentation-section/presentation-section.component').then(
        (m) => m.PresentationSectionComponent,
      ),
    data: { titleKey: 'header.nav.presentation', seoManaged: true }
  },
  {
    path: 'presentation',
    component: PresentationComponent,
    pathMatch: 'full',
    data: { titleKey: 'header.nav.presentation', descriptionKey: 'about.intro.body' }
  },
  {
    path: 'judges',
    loadComponent: () => import('./pages/judges/judges.component').then(m => m.JudgesComponent),
    data: { titleKey: 'judges.title', descriptionKey: 'judges.body' }
  },
  {
    path: 'organization/member/:slug',
    loadComponent: () => import('./pages/member-detail/member-detail.component').then(m => m.MemberDetailComponent),
    data: { titleKey: 'memberDetail.title', seoManaged: true }
  },
  { path: 'organization', redirectTo: 'presentation', pathMatch: 'full' },
  {
    path: 'administrative-courts',
    loadComponent: () => import('./pages/administrative-courts/administrative-courts.component').then(m => m.AdministrativeCourtsComponent),
    data: { titleKey: 'header.nav.administrativeCourts', descriptionKey: 'administrativeCourts.hero.body' }
  },
  {
    path: 'administrative-tribunals',
    loadComponent: () => import('./pages/administrative-tribunals/administrative-tribunals.component').then(m => m.AdministrativeTribunalsComponent),
    data: { titleKey: 'header.nav.administrativeTribunals', descriptionKey: 'administrativeTribunals.hero.body' }
  },
  {
    path: 'history',
    loadComponent: () => import('./pages/history/history.component').then(m => m.HistoryComponent),
    data: { titleKey: 'history.title', descriptionKey: 'history.body' }
  },
  {
    path: 'reforms',
    loadComponent: () => import('./pages/reforms/reforms.component').then(m => m.ReformsComponent),
    data: { titleKey: 'header.nav.reforms', descriptionKey: 'reforms.hero.body' }
  },
  {
    path: 'international-relations',
    loadComponent: () => import('./pages/international-relations/international-relations.component').then(m => m.InternationalRelationsComponent),
    data: { titleKey: 'header.nav.international', descriptionKey: 'international.hero.body' }
  },
  {
    path: 'audiences',
    loadComponent: () => import('./pages/audiences/audiences.component').then(m => m.AudiencesComponent),
    data: { titleKey: 'header.nav.audiences', descriptionKey: 'audiences.hero.body' }
  },
  {
    path: 'steps',
    loadComponent: () => import('./pages/steps/steps.component').then(m => m.StepsComponent),
    data: { titleKey: 'header.nav.steps', descriptionKey: 'steps.hero.appeal.body1' }
  },
  { path: 'filing', redirectTo: 'steps', pathMatch: 'full' },
  { path: 'appointment', redirectTo: 'steps', pathMatch: 'full' },
  { path: 'procedures', redirectTo: 'steps', pathMatch: 'full' },
  // The old "Processus judiciaire" page was empty: send visitors to the real procedure page
  { path: 'process', redirectTo: 'presentation/procedures', pathMatch: 'full' },
  {
    path: 'news/:id',
    loadComponent: () => import('./pages/news-detail/news-detail.component').then(m => m.NewsDetailComponent),
    data: { titleKey: 'news.detail.title', seoManaged: true }
  },
  {
    path: 'news',
    loadComponent: () => import('./pages/news/news.component').then(m => m.NewsComponent),
    data: { titleKey: 'news.hero.title', descriptionKey: 'news.hero.body' }
  },
  {
    path: 'publications',
    loadComponent: () => import('./pages/publications/publications.component').then(m => m.PublicationsComponent),
    data: { titleKey: 'header.nav.publications', descriptionKey: 'publications.heroBody' }
  },
  {
    path: 'error',
    loadComponent: () => import('./pages/errors/error/error.component').then(m => m.ErrorPageComponent),
    data: { titleKey: 'errors.generic.title' }
  },
  {
    path: '404',
    loadComponent: () => import('./pages/errors/not-found/not-found.component').then(m => m.NotFoundComponent),
    data: { titleKey: 'errors.notFound.title' }
  },
  { path: '**', redirectTo: '404' }
];
