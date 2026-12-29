import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTesting } from '../../../../../testing';
import { ProjectDescriptionComponent } from './project-description.component';

describe('ProjectDescriptionComponent', () => {
  let component: ProjectDescriptionComponent;
  let fixture: ComponentFixture<ProjectDescriptionComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectDescriptionComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectDescriptionComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    component.description = 'Some text';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the description', () => {
    expect(element.textContent).toContain('Some text');
  });
});
