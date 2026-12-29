import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTesting } from '../../../testing';
import { NotFoundComponent } from './not-found.component';

describe('NotFoundComponent', () => {
  let component: NotFoundComponent;
  let fixture: ComponentFixture<NotFoundComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotFoundComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(NotFoundComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should offer a way back', () => {
    expect(element.querySelector('h1')).not.toBeNull();
    expect(element.querySelector('a[href="/"]')).not.toBeNull();
  });
});
