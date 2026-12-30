import { ComponentFixture, TestBed } from '@angular/core/testing';
import { createProject, provideTesting } from '../../../../testing';
import { ProjectDetailGalleryComponent } from './project-detail-gallery.component';

describe('ProjectDetailGalleryComponent', () => {
  let component: ProjectDetailGalleryComponent;
  let fixture: ComponentFixture<ProjectDetailGalleryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectDetailGalleryComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDetailGalleryComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('project', createProject());
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should swap the main image with the clicked thumbnail, and back', () => {
    expect(component.featuredMockup().png).toBe('/mockup-0.png');

    component.swapWithMain(2);
    expect(component.featuredMockup().png).toBe('/mockup-2.png');
    expect(component.thumbnailMockups().map(item => item.mockup.png)).toEqual(['/thumb-1.png', '/thumb-0.png']);

    component.swapWithMain(2);
    expect(component.featuredMockup().png).toBe('/mockup-0.png');
  });

  it('should display the screenshot of a project without mockups', () => {
    fixture.componentRef.setInput('project', createProject({ mockups: [], thumbnails: [] }));
    fixture.detectChanges();

    expect(component.featuredMockup().png).toBe('/screenshot.png');
    expect(component.hasAdditionalMockups()).toBe(false);
  });

  it('should return to the first image when the project changes', () => {
    component.swapWithMain(1);
    fixture.componentRef.setInput('project', createProject({ id: 'other' }));
    fixture.detectChanges();

    expect(component.featuredMockup().png).toBe('/mockup-0.png');
  });
});
