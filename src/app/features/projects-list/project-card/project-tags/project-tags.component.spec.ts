import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTesting } from '../../../../../testing';
import { ProjectTagsComponent } from './project-tags.component';

describe('ProjectTagsComponent', () => {
  let component: ProjectTagsComponent;
  let fixture: ComponentFixture<ProjectTagsComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectTagsComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectTagsComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    component.tags = ['Angular', 'Express'];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the tags', () => {
    expect(element.textContent).toContain('Angular');
    expect(element.textContent).toContain('Express');
  });
});
