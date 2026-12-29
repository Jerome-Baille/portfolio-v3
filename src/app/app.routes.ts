import { Routes } from '@angular/router';
import { LandingComponent } from './features/landing/landing.component';

// Titles are translation keys, see SeoTitleStrategy
export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        title: 'SEO.HOME',
        component: LandingComponent
    },
    {
        path: 'projects',
        title: 'SEO.PROJECTS',
        loadComponent: () => import('./features/projects-list/projects-list.component').then(m => m.ProjectsListComponent)
    },
    {
        path: 'project/:id',
        loadComponent: () => import('./features/project-detail/project-detail.component').then(m => m.ProjectDetailComponent)
    },
    {
        path: '**',
        title: 'SEO.NOT_FOUND',
        loadComponent: () => import('./features/not-found/not-found.component').then(m => m.NotFoundComponent)
    }
];
