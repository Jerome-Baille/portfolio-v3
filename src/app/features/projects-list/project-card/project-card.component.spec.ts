import { ComponentFixture, TestBed } from '@angular/core/testing';
import { createProject, provideTesting } from '../../../../testing';
import { ProjectCardComponent } from './project-card.component';

describe('ProjectCardComponent', () => {
  let component: ProjectCardComponent;
  let fixture: ComponentFixture<ProjectCardComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectCardComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectCardComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    component.project = createProject();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should link to the project page, named after the project', () => {
    const link = element.querySelector('h2 a');
    expect(link?.getAttribute('href')).toBe('/project/kanap');
    expect(link?.textContent).toBe('Kanap');
  });
});
