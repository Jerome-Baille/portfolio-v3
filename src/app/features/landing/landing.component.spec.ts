import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTesting } from '../../../testing';
import { LandingComponent } from './landing.component';

describe('LandingComponent', () => {
  let component: LandingComponent;
  let fixture: ComponentFixture<LandingComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LandingComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(LandingComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should contain the sections targeted by the navigation', () => {
    for (const id of ['hero', 'about', 'projects', 'contact']) {
      expect(element.querySelector(`#${id}`)).withContext(id).not.toBeNull();
    }
  });
});
