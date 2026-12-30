import { EnvironmentProviders, Provider } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { Project } from '../app/shared/interfaces/project.interface';

/** Providers needed by most components. Without translations, the pipe displays the keys. */
export function provideTesting(lang = 'fr'): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(withXhr()),
    provideHttpClientTesting(),
    provideRouter([]),
    provideTranslateService({ lang })
  ];
}

const image = (name: string) => ({ png: `/${name}.png`, avif: `/${name}.avif`, webp: `/${name}.webp` });

export function createProject(overrides: Partial<Project> = {}): Project {
  return {
    id: 'kanap',
    featured: false,
    date: 2022,
    title: 'Kanap',
    subtitle: 'Subtitle',
    description: 'Description of Kanap',
    client: 'Client',
    role: 'Role',
    involvement: 'Involvement',
    fullStack: { frontend: ['Angular'], backend: ['Express'], database: ['SQLite'], extension: [] },
    tags: ['Angular', 'Express'],
    logo: image('logo'),
    screenshot: image('screenshot'),
    mockups: [image('mockup-0'), image('mockup-1'), image('mockup-2')],
    thumbnails: [image('thumb-0'), image('thumb-1'), image('thumb-2')],
    website: 'https://example.com',
    github: { frontend: 'https://github.com/x/front', backend: '', extension: '' },
    ...overrides
  };
}
