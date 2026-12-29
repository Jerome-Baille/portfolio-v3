import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { Router, TitleStrategy, provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { provideTesting } from '../../../testing';
import { NotFoundComponent } from '../../features/not-found/not-found.component';
import { SeoService, SeoTitleStrategy } from './seo.service';

describe('SeoService', () => {
  const canonical = () => document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const content = (selector: string) => TestBed.inject(Meta).getTag(selector)?.content;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ...provideTesting(),
        provideRouter([
          { path: 'projects', title: 'SEO.PROJECTS', component: NotFoundComponent },
          { path: '**', title: 'SEO.NOT_FOUND', component: NotFoundComponent }
        ]),
        { provide: TitleStrategy, useExisting: SeoTitleStrategy }
      ]
    });
  });

  afterEach(() => {
    canonical()?.remove();
    TestBed.inject(Meta).removeTag('name="robots"');
  });

  it('should describe the page', () => {
    TestBed.inject(SeoService).update({ title: 'Kanap', description: 'Text', path: '/project/kanap' });

    expect(TestBed.inject(Title).getTitle()).toBe('Kanap');
    expect(content('name="description"')).toBe('Text');
    expect(content('property="og:url"')).toBe('https://jerome-baille.fr/project/kanap');
    expect(canonical()?.href).toBe('https://jerome-baille.fr/project/kanap');
  });

  it('should cut long descriptions between two words', () => {
    TestBed.inject(SeoService).update({ title: 'T', description: 'word '.repeat(50), path: '/' });

    const description = content('name="description"') ?? '';
    expect(description.length).toBeLessThanOrEqual(156);
    expect(description).toMatch(/word…$/);
  });

  it('should hide error pages from search engines, and only them', () => {
    const seo = TestBed.inject(SeoService);

    seo.update({ title: 'T', description: 'D', path: '/x', index: false });
    expect(content('name="robots"')).toBe('noindex');
    expect(canonical()).toBeNull();

    seo.update({ title: 'T', description: 'D', path: '/' });
    expect(content('name="robots"')).toBeUndefined();
    expect(canonical()).not.toBeNull();
  });

  it('should translate the route titles and ignore query parameters', async () => {
    TestBed.inject(TranslateService).setTranslation('fr', { SEO: { PROJECTS: { TITLE: 'Projets', DESCRIPTION: 'Tous les projets' } } });
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/projects?utm_source=x');
    expect(TestBed.inject(Title).getTitle()).toBe('Projets');
    expect(canonical()?.href).toBe('https://jerome-baille.fr/projects');

    TestBed.inject(TranslateService).setTranslation('en', { SEO: { PROJECTS: { TITLE: 'Projects', DESCRIPTION: 'All projects' } } });
    TestBed.inject(TranslateService).use('en');
    expect(TestBed.inject(Title).getTitle()).toBe('Projects');

    await router.navigateByUrl('/unknown');
    expect(content('name="robots"')).toBe('noindex');
  });
});
