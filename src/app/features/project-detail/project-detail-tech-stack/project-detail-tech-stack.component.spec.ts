import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { createProject, provideTesting } from '../../../../testing';
import { ProjectDetailTechStackComponent } from './project-detail-tech-stack.component';

describe('ProjectDetailTechStackComponent', () => {
  let component: ProjectDetailTechStackComponent;
  let fixture: ComponentFixture<ProjectDetailTechStackComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectDetailTechStackComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDetailTechStackComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    component.project = signal(createProject());
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should only display the categories in use', () => {
    expect(element.querySelector('#frontend-tech')).not.toBeNull();
    expect(element.querySelector('#extension-tech')).toBeNull();
  });
});
