import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { createProject, provideTesting } from '../../../testing';
import { DataService } from '../../core/services/data.service';
import { SeoService } from '../../core/services/seo.service';
import { Project } from '../../shared/interfaces/project.interface';
import { ProjectDetailComponent } from './project-detail.component';

describe('ProjectDetailComponent', () => {
  const seo = { update: vi.fn<SeoService['update']>() };

  function create(result: Observable<Project>): ComponentFixture<ProjectDetailComponent> {
    seo.update.mockReset();
    TestBed.configureTestingModule({
      imports: [ProjectDetailComponent],
      providers: [
        ...provideTesting(),
        { provide: ActivatedRoute, useValue: { params: of({ id: 'kanap' }) } },
        { provide: DataService, useValue: { getProjectById: () => result } },
        { provide: SeoService, useValue: seo }
      ]
    });
    const fixture = TestBed.createComponent(ProjectDetailComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('should display the project and describe the page', () => {
    const fixture = create(of(createProject()));

    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Kanap');
    expect(seo.update).toHaveBeenCalledExactlyOnceWith({
      title: 'Kanap | Jérôme Baille',
      description: 'Description of Kanap',
      path: '/project/kanap'
    });
  });

  it('should hide unknown projects from search engines', () => {
    const fixture = create(of({} as Project));

    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    expect(seo.update).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ index: false }));
  });

  it('should stop loading when the request fails', () => {
    vi.spyOn(console, 'error').mockReturnValue();
    const fixture = create(throwError(() => new Error('failed')));

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.error()).toBe(true);
  });
});
