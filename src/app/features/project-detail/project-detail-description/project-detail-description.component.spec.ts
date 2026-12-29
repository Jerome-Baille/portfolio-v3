import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { createProject, provideTesting } from '../../../../testing';
import { ProjectDetailDescriptionComponent } from './project-detail-description.component';

describe('ProjectDetailDescriptionComponent', () => {
  let component: ProjectDetailDescriptionComponent;
  let fixture: ComponentFixture<ProjectDetailDescriptionComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectDetailDescriptionComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDetailDescriptionComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    component.project = signal(createProject());
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should only display the available links', () => {
    const links = Array.from(element.querySelectorAll('a')).map(link => link.getAttribute('href'));
    expect(links).toEqual(['https://example.com', 'https://github.com/x/front']);
  });
});
