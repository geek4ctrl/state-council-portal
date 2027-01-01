import { DestroyRef, Directive, ElementRef, PLATFORM_ID, afterNextRender, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Adds the `in-view` class to its element the first time the element
 * scrolls into view, so CSS can start an entrance animation then.
 * Browsers without IntersectionObserver get the class straight away.
 *
 * Usage: <div appInView class="…">
 */
@Directive({
  selector: '[appInView]',
  standalone: true,
})
export class InViewDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor() {
    afterNextRender(() => {
      if (!this.isBrowser) return;
      const node = this.el.nativeElement;
      if (!('IntersectionObserver' in window)) {
        node.classList.add('in-view');
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            node.classList.add('in-view');
            observer.disconnect();
          }
        },
        { threshold: 0.35 },
      );
      observer.observe(node);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
