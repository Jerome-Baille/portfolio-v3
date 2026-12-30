import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { provideTesting } from '../../../../testing';
import { AboutComponent } from './about.component';

describe('AboutComponent', () => {
  let component: AboutComponent;
  let fixture: ComponentFixture<AboutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AboutComponent],
      providers: [...provideTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(AboutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should request the French content and complete relative URLs', () => {
    const request = TestBed.inject(HttpTestingController).expectOne(req => req.url.endsWith('/main'));
    expect(request.request.params.get('language')).toBe('fr');

    request.flush({
      success: true,
      message: '',
      data: { id: 'main', bio: ['Bio'], skills: { frontend: ['Angular'], backend: [], others: [] }, resume: '/pdf/cv.pdf' }
    });

    expect(component.loading()).toBe(false);
    expect(component.resumeUrl()).toMatch(/^https?:\/\/.+\/pdf\/cv\.pdf$/);
  });
});
