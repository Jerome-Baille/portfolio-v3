import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { TranslateService } from '@ngx-translate/core';
import { environment } from '../../../environments/environment';
import { createProject, provideTesting } from '../../../testing';
import { Project } from '../../shared/interfaces/project.interface';
import { DataService } from './data.service';

describe('DataService', () => {
  const listUrl = `${environment.projectURL}?limit=100&language=fr`;
  const imageUrl = environment.portfolioURL.replace('/api', '');

  /** Project as sent by the API */
  function apiProject(id: string, date: number, tags: string[], Assets: object[] = []) {
    return { ...createProject({ id, date, tags }), featured: 0, Assets };
  }

  let service: DataService;
  let http: HttpTestingController;

  function setup(lang = 'fr') {
    TestBed.configureTestingModule({ providers: provideTesting(lang) });
    service = TestBed.inject(DataService);
    http = TestBed.inject(HttpTestingController);
  }

  afterEach(() => http.verify());

  it('should only add the language to the URL in French', () => {
    setup('en');
    service.loadProjects().subscribe();
    const request = http.expectOne(`${environment.projectURL}?limit=100`);
    expect(request.request.urlWithParams).not.toContain('language');
  });

  it('should share one request, then use the cache', () => {
    setup();
    let projects: Project[] = [];
    let tags: string[] = [];
    service.getProjectsSortedByDate().subscribe(result => (projects = result));
    service.getAllTags().subscribe(result => (tags = result));

    http.expectOne(listUrl).flush({ data: [apiProject('old', 2020, ['A']), apiProject('new', 2024, ['A', 'B'])] });
    expect(projects.map(project => project.id)).toEqual(['new', 'old']);
    expect(tags).toEqual(['A', 'B']);

    let filtered: Project[] = [];
    let completed = false;
    service.getFilteredProjects({ tags: 'B' }).subscribe({ next: result => (filtered = result), complete: () => (completed = true) });
    expect(filtered.map(project => project.id)).toEqual(['new']);
    expect(completed).toBe(true);
  });

  it('should load the projects again in another language', () => {
    setup();
    let projects: Project[] = [];
    service.loadProjects().subscribe();
    const french = http.expectOne(listUrl);

    TestBed.inject(TranslateService).use('en');
    service.loadProjects().subscribe(result => (projects = result));
    http.expectOne(`${environment.projectURL}?limit=100`).flush({ data: [apiProject('english', 2022, [])] });
    french.flush({ data: [apiProject('french', 2022, [])] });
    expect(projects[0].id).toBe('english');

    // The late French answer must not replace the English projects
    service.loadProjects().subscribe(result => (projects = result));
    expect(projects[0].id).toBe('english');
  });

  it('should order the mockups and read thumbnails sent as text', () => {
    setup();
    let project = {} as Project;
    service.getProjectById('kanap').subscribe(result => (project = result));

    http.expectOne(`${environment.projectURL}/kanap?language=fr`).flush({
      data: apiProject('kanap', 2022, [], [
        { type: 'mockup', order: 2, formats: { png: '/images/2.png' }, thumbnail: null },
        { type: 'mockup', order: 1, formats: { png: '/images/1.png' }, thumbnail: '{"png":"/images/thumbs/1.png"}' },
        { type: 'logo', order: 0, formats: { png: 'https://example.com/logo.png' }, backgroundColor: '#fff' }
      ])
    });

    expect(project.featured).toBe(false);
    expect(project.mockups.map(mockup => mockup.png)).toEqual([`${imageUrl}/images/1.png`, `${imageUrl}/images/2.png`]);
    expect(project.thumbnails?.map(thumbnail => thumbnail.png)).toEqual([`${imageUrl}/images/thumbs/1.png`, `${imageUrl}/images/2.png`]);
    expect(project.logo).toEqual({ png: 'https://example.com/logo.png', avif: '', webp: '', backgroundColor: '#fff' });
  });

  it('should tell an unknown project from a server failure', () => {
    setup();
    vi.spyOn(console, 'error').mockReturnValue();
    const url = `${environment.projectURL}/unknown?language=fr`;
    let project: Project | undefined;
    let status = 0;

    service.getProjectById('unknown').subscribe(result => (project = result));
    http.expectOne(url).flush(null, { status: 404, statusText: 'Not Found' });
    expect(project).toEqual({} as Project);

    service.getProjectById('unknown').subscribe({ error: error => (status = error.status) });
    http.expectOne(url).flush(null, { status: 500, statusText: 'Server Error' });
    expect(status).toBe(500);
  });

  it('should request the projects again after a failure', () => {
    setup();
    vi.spyOn(console, 'error').mockReturnValue();
    let projects: Project[] | undefined;

    service.loadProjects().subscribe(result => (projects = result));
    http.expectOne(listUrl).flush(null, { status: 500, statusText: 'Server Error' });
    expect(projects).toEqual([]);

    service.loadProjects().subscribe(result => (projects = result));
    http.expectOne(listUrl).flush({ data: [apiProject('kanap', 2022, [])] });
    expect(projects?.length).toBe(1);
  });
});
