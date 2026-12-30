import { Component, DestroyRef, OnInit, signal, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ViewportAnimationDirective } from '../../../shared/directives';
import { AboutService, About } from '../../../core/services/about.service';
import { LanguageService } from '../../../core/services/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { AboutCarouselComponent } from "../about-carousel/about-carousel.component";


@Component({
  selector: 'app-about',
  standalone: true,
  imports: [ViewportAnimationDirective, TranslatePipe, AboutCarouselComponent],
  templateUrl: './about.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./about.component.css']
})
export class AboutComponent implements OnInit {
  // Certificate section has been moved to about-carousel component
  about = signal<About | undefined>(undefined);
  loading = signal<boolean>(true);

  // Backend base URL for static assets
  private readonly backendBaseUrl = environment.portfolioURL.replace('/api', '');

  // Computed properties for fallback URLs
  readonly portraitUrl = computed(() => 
    this.about()?.portrait || `${this.backendBaseUrl}/assets/portrait.webp`
  );

  readonly resumeUrl = computed(() => 
    this.about()?.resume || `${this.backendBaseUrl}/pdf/Jerome_BAILLE_-_Frontend_Engineer_-_MEAN.pdf`
  );

  private svc = inject(AboutService);
  private language = inject(LanguageService);
  private destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.language.language$.pipe(
      switchMap(language => this.svc.getAbout('main', language === 'fr' ? 'fr' : undefined).pipe(
        catchError(err => {
          console.error('Error loading about:', err);
          this.loading.set(false);
          return EMPTY;
        })
      )),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(({ data }) => {
      this.about.set(data && {
        ...data,
        portrait: this.absoluteUrl(data.portrait),
        resume: this.absoluteUrl(data.resume)
      });
      this.loading.set(false);
    });
  }

  /** Files of the backend are stored with a relative path */
  private absoluteUrl(path: string | undefined): string | undefined {
    return !path || /^https?:\/\//.test(path) ? path : `${this.backendBaseUrl}${path}`;
  }
}
