import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTesting } from '../../../../testing';
import { LanguageService } from '../../services/language.service';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should mark the active section', () => {
    component.activeSection.set('about');
    fixture.detectChanges();

    const current = element.querySelectorAll('.nav-links a[aria-current="page"]');
    expect(current.length).toBe(1);
    expect(current[0].getAttribute('href')).toBe('#about');
  });

  it('should mark the current language and change it', () => {
    const language = TestBed.inject(LanguageService);
    const change = vi.spyOn(language, 'change').mockReturnValue();
    language.current.set('fr');
    fixture.detectChanges();

    const [fr, en] = Array.from(element.querySelectorAll<HTMLElement>('.lang-button'));
    expect(fr.getAttribute('aria-pressed')).toBe('true');
    expect(en.getAttribute('aria-pressed')).toBe('false');

    en.click();
    expect(change).toHaveBeenCalledExactlyOnceWith('en');
  });

  it('should not mark any section outside the landing page', () => {
    component.isLandingPage.set(false);
    fixture.detectChanges();

    expect(element.querySelector('[aria-current]')).toBeNull();
  });
});
