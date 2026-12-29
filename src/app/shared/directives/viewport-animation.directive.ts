import { Directive, ElementRef, Input, NgZone, OnInit, OnDestroy, inject } from '@angular/core';

/** Plays an entry animation once, the first time the element enters the viewport. */
@Directive({
  selector: '[appViewportAnimation]',
  standalone: true
})
export class ViewportAnimationDirective implements OnInit, OnDestroy {
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly ngZone = inject(NgZone);

  @Input() animationClass = 'fade-in';
  @Input() threshold = 0.1;
  @Input() animationDelay = 0; // Delay in milliseconds

  private observer: IntersectionObserver | null = null;

  ngOnInit(): void {
    // Leave the element visible when the user prefers reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    this.element.classList.add('opacity-0');

    this.ngZone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.some(entry => entry.isIntersecting)) this.play();
        },
        { threshold: this.threshold, rootMargin: '-10px' }
      );
      this.observer.observe(this.element);
    });
  }

  private play(): void {
    this.observer?.disconnect();

    this.element.addEventListener('animationend', this.onAnimationEnd);
    this.element.style.animationDelay = `${this.animationDelay}ms`;
    this.element.classList.add(this.animationClass);
    this.element.classList.remove('opacity-0');
  }

  private readonly onAnimationEnd = (event: AnimationEvent): void => {
    // Ignore events bubbling up from animated children
    if (event.target !== this.element) return;

    this.element.removeEventListener('animationend', this.onAnimationEnd);
    this.element.classList.remove(this.animationClass);
    this.element.style.animationDelay = '';
  };

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.element.removeEventListener('animationend', this.onAnimationEnd);
  }
}
