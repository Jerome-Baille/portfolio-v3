import { Component, inject, OnInit, OnDestroy, ChangeDetectionStrategy, Injector, NgZone, afterNextRender, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil, take, filter } from 'rxjs/operators';
import { Router, NavigationEnd, Scroll } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LANGUAGES, LanguageService } from '../../services/language.service';

const SECTIONS = ['hero', 'about', 'projects', 'contact'] as const;
type NavbarSection = typeof SECTIONS[number];

@Component({
  selector: 'app-navbar',
  imports: [
    CommonModule,
    TranslateModule
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})

export class NavbarComponent implements OnInit, OnDestroy {
  private breakpointObserver = inject(BreakpointObserver);
  private router = inject(Router);
  private ngZone = inject(NgZone);
  private injector = inject(Injector);
  private destroy$ = new Subject<void>();
  private sectionObserver: IntersectionObserver | null = null;

  protected readonly language = inject(LanguageService);
  protected readonly languages = LANGUAGES;

  isDesktop$: Observable<boolean> = this.breakpointObserver
    .observe(['(min-width: 768px)'])
    .pipe(
      map(result => result.matches)
    );

  readonly activeSection = signal<NavbarSection>('hero');
  readonly isScrolled = signal(false);
  readonly isLandingPage = signal(true);

  ngOnInit() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((event: NavigationEnd) => {
      this.isLandingPage.set(this.isLandingUrl(event.urlAfterRedirects));
      this.sectionObserver?.disconnect();

      if (this.isLandingPage()) {
        this.activeSection.set('hero');
        // Wait until the landing sections are in the DOM
        afterNextRender(() => this.observeSections(), { injector: this.injector });
      }
    });

    // Outside Angular: scrolling only triggers change detection when a signal changes
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('scroll', this.onScroll, { passive: true });
    });
    this.onScroll();
  }

  private readonly onScroll = (): void => {
    this.isScrolled.set(window.scrollY > 20);
  };

  /** Highlights the section crossing a line located at 40% of the viewport height */
  private observeSections(): void {
    this.ngZone.runOutsideAngular(() => {
      this.sectionObserver = new IntersectionObserver(
        entries => {
          const current = entries.find(entry => entry.isIntersecting);
          if (current) this.activeSection.set(current.target.id as NavbarSection);
        },
        { rootMargin: '-40% 0px -60% 0px' }
      );

      for (const id of SECTIONS) {
        const element = document.getElementById(id);
        if (element) this.sectionObserver.observe(element);
      }
    });
  }

  scrollToSection(sectionId: NavbarSection, event: Event) {
    event.preventDefault();

    if (!this.isLandingUrl(this.router.url)) {
      // Wait for the router to reset the scroll position of the new page, then scroll to the section
      this.router.events.pipe(
        filter(e => e instanceof Scroll),
        take(1)
      ).subscribe(() => setTimeout(() => this.performScrollToSection(sectionId), 0));
      this.router.navigate(['']);
    } else {
      setTimeout(() => this.performScrollToSection(sectionId), 0);
    }
  }

  /** The landing page may have query parameters or a fragment (shared links, campaigns...) */
  private isLandingUrl(url: string): boolean {
    return url.split(/[?#]/)[0] === '/';
  }

  private performScrollToSection(sectionId: NavbarSection) {
    // Use a fixed offset of 48px for the header
    const headerOffset = 48;
    const element = document.getElementById(sectionId);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';

    if (element) {
      const targetPosition = element.offsetTop - headerOffset;
      window.scrollTo({ top: Math.max(0, targetPosition), behavior });
    } else if (sectionId === 'hero') {
      window.scrollTo({ top: 0, behavior });
    }
  }

  ngOnDestroy(): void {
    window.removeEventListener('scroll', this.onScroll);
    this.sectionObserver?.disconnect();
    this.destroy$.next();
    this.destroy$.complete();
  }
}
