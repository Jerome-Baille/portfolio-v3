import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTesting } from '../../../../testing';
import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  let component: FooterComponent;
  let fixture: ComponentFixture<FooterComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FooterComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(FooterComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should name the icon links', () => {
    const links = Array.from(element.querySelectorAll('a'));
    expect(links.map(link => link.getAttribute('aria-label'))).toEqual(['A11Y.GITHUB_PROFILE', 'A11Y.LINKEDIN_PROFILE']);
  });
});
