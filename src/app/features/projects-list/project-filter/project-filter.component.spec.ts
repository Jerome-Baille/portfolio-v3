import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTesting } from '../../../../testing';
import { ProjectFilterComponent } from './project-filter.component';

describe('ProjectFilterComponent', () => {
  let component: ProjectFilterComponent;
  let fixture: ComponentFixture<ProjectFilterComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectFilterComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectFilterComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    component.categories = ['Angular', 'Express'];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit the selected category', () => {
    const selected: (string | null)[] = [];
    component.categoryChange.subscribe(category => selected.push(category));

    element.querySelectorAll('button').forEach(button => button.click());

    expect(selected).toEqual([null, 'Angular', 'Express']);
  });
});
