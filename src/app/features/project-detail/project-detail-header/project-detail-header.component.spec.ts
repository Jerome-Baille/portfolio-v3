import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { createProject, provideTesting } from '../../../../testing';
import { ProjectDetailHeaderComponent } from './project-detail-header.component';

describe('ProjectDetailHeaderComponent', () => {
  let component: ProjectDetailHeaderComponent;
  let fixture: ComponentFixture<ProjectDetailHeaderComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectDetailHeaderComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDetailHeaderComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    component.project = signal(createProject());
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the project title as main heading', () => {
    expect(element.querySelector('h1')?.textContent).toContain('Kanap');
  });
});
