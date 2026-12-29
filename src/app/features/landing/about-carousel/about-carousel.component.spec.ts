import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CertificationService } from '../../../core/services/certification.service';
import { provideTesting } from '../../../../testing';
import { AboutCarouselComponent } from './about-carousel.component';

describe('AboutCarouselComponent', () => {
  let component: AboutCarouselComponent;
  let fixture: ComponentFixture<AboutCarouselComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutCarouselComponent],
      providers: [
        ...provideTesting(),
        {
          provide: CertificationService,
          useValue: {
            getCertifications: () => of({ success: true, message: '', data: [{ id: 1, name: 'Angular', formats: { png: 'https://example.com/angular.png' } }] })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AboutCarouselComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the certifications', () => {
    expect(component.certificates).toEqual([{ name: 'Angular', image: 'https://example.com/angular.png' }]);
    expect(element.querySelector('img')?.getAttribute('alt')).toBe('Angular');
  });
});
