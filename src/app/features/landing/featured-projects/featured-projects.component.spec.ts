import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DataService } from '../../../core/services/data.service';
import { createProject, provideTesting } from '../../../../testing';
import { FeaturedProjectsComponent } from './featured-projects.component';

describe('FeaturedProjectsComponent', () => {
  let component: FeaturedProjectsComponent;
  let fixture: ComponentFixture<FeaturedProjectsComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeaturedProjectsComponent],
      providers: [
        ...provideTesting(),
        { provide: DataService, useValue: { getFilteredProjects: () => of([createProject({ featured: true })]) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FeaturedProjectsComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should replace the skeletons with the projects', () => {
    expect(element.querySelector('.skeleton')).toBeNull();
    expect(element.querySelector('h3 a[href="/project/kanap"]')?.textContent).toBe('Kanap');
  });
});
