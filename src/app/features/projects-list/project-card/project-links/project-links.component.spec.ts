import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTesting } from '../../../../../testing';
import { ProjectLinksComponent } from './project-links.component';

describe('ProjectLinksComponent', () => {
  let component: ProjectLinksComponent;
  let fixture: ComponentFixture<ProjectLinksComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectLinksComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectLinksComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should only display the available links', () => {
    expect(element.querySelectorAll('a').length).toBe(0);

    fixture.componentRef.setInput('website', 'https://example.com');
    fixture.detectChanges();

    expect(element.querySelectorAll('a').length).toBe(1);
    expect(element.querySelector('a')?.getAttribute('aria-label')).toBe('A11Y.DEMO_OF');
  });
});
