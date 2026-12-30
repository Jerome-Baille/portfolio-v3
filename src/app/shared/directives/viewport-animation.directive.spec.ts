import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ViewportAnimationDirective } from './viewport-animation.directive';

@Component({
  imports: [ViewportAnimationDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<div appViewportAnimation animationClass="slide" [animationDelay]="50"><span></span></div>'
})
class HostComponent {}

describe('ViewportAnimationDirective', () => {
  let notify: (isIntersecting: boolean) => void;
  let disconnect: jasmine.Spy;

  function create(reducedMotion = false): HTMLElement {
    disconnect = jasmine.createSpy('disconnect');
    spyOn(window, 'matchMedia').and.returnValue({ matches: reducedMotion } as MediaQueryList);
    spyOn(window, 'IntersectionObserver').and.callFake(function (callback: IntersectionObserverCallback) {
      notify = isIntersecting => callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
      return { observe: () => undefined, disconnect } as unknown as IntersectionObserver;
    } as unknown as (callback: IntersectionObserverCallback) => IntersectionObserver);

    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('div');
  }

  it('should wait for the element to be visible, then play once', () => {
    const element = create();
    notify(false);
    expect(element.classList).toContain('opacity-0');

    notify(true);
    expect(element.classList).not.toContain('opacity-0');
    expect(element.classList).toContain('slide');
    expect(element.style.animationDelay).toBe('50ms');
    expect(disconnect).toHaveBeenCalled();
  });

  it('should clean up at the end of its own animation only', () => {
    const element = create();
    notify(true);

    element.querySelector('span')?.dispatchEvent(new AnimationEvent('animationend', { bubbles: true }));
    expect(element.classList).toContain('slide');

    element.dispatchEvent(new AnimationEvent('animationend'));
    expect(element.classList).not.toContain('slide');
  });

  it('should leave the element visible when reduced motion is preferred', () => {
    const element = create(true);

    expect(element.classList).not.toContain('opacity-0');
    expect(window.IntersectionObserver).not.toHaveBeenCalled();
  });
});
