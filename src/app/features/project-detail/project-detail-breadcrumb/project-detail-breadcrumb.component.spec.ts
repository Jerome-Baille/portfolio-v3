import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { createProject, provideTesting } from '../../../../testing';
import { ProjectDetailBreadcrumbComponent } from './project-detail-breadcrumb.component';

describe('ProjectDetailBreadcrumbComponent', () => {
  let component: ProjectDetailBreadcrumbComponent;
  let fixture: ComponentFixture<ProjectDetailBreadcrumbComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectDetailBreadcrumbComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDetailBreadcrumbComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    component.project = signal(createProject());
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should link back to the projects', () => {
    expect(element.querySelector('a[href="/projects"]')).not.toBeNull();
    expect(element.textContent).toContain('Kanap');
  });
});
