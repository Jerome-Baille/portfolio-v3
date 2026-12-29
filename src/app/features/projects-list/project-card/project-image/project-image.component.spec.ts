import { ComponentFixture, TestBed } from '@angular/core/testing';
import { createProject, provideTesting } from '../../../../../testing';
import { ProjectImageComponent } from './project-image.component';

describe('ProjectImageComponent', () => {
  let component: ProjectImageComponent;
  let fixture: ComponentFixture<ProjectImageComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectImageComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectImageComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    component.thumbnails = createProject().thumbnails;
    component.title = 'Kanap';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should lazy load the image by default', () => {
    const img = element.querySelector('img');
    expect(img?.getAttribute('alt')).toBe('Kanap');
    expect(img?.getAttribute('loading')).toBe('lazy');
  });

  it('should load the image immediately when asked to', () => {
    fixture.componentRef.setInput('eager', true);
    fixture.detectChanges();

    expect(element.querySelector('img')?.getAttribute('loading')).toBe('eager');
  });
});
