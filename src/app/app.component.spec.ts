import { TestBed } from '@angular/core/testing';
import { provideTesting } from '../testing';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  it('should display the navigation, the page and the footer', async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: provideTesting()
    }).compileComponents();

    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('app-navbar')).not.toBeNull();
    expect(element.querySelector('router-outlet')).not.toBeNull();
    expect(element.querySelector('app-footer')).not.toBeNull();
  });
});
