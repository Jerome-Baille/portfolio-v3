import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DataService } from '../../core/services/data.service';
import { createProject, provideTesting } from '../../../testing';
import { ProjectsListComponent } from './projects-list.component';

describe('ProjectsListComponent', () => {
  let component: ProjectsListComponent;
  let fixture: ComponentFixture<ProjectsListComponent>;
  let element: HTMLElement;
  const angular = createProject();
  const react = createProject({ id: 'lexir', tags: ['React'] });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsListComponent],
      providers: [
        ...provideTesting(),
        {
          provide: DataService,
          useValue: {
            getProjectsSortedByDate: () => of([angular, react]),
            getAllTags: () => of(['Angular', 'React']),
            getFilteredProjects: ({ tags }: { tags: string }) => of([angular, react].filter(project => project.tags.includes(tags)))
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsListComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter the projects, then display them all again', () => {
    expect(element.querySelectorAll('app-project-card').length).toBe(2);

    component.filterByCategory('React');
    fixture.detectChanges();
    expect(component.projects()).toEqual([react]);

    component.filterByCategory(null);
    expect(component.projects()).toEqual([angular, react]);
  });
});
