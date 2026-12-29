import { ComponentFixture, TestBed } from '@angular/core/testing';
import { createProject, provideTesting } from '../../../../testing';
import { ProjectsGridComponent } from './projects-grid.component';

describe('ProjectsGridComponent', () => {
  let component: ProjectsGridComponent;
  let fixture: ComponentFixture<ProjectsGridComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsGridComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsGridComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    component.projects = [createProject(), createProject({ id: 'lexir', title: 'Lexir' })];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display one card per project', () => {
    expect(element.querySelectorAll('app-project-card').length).toBe(2);
  });
});
