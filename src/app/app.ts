import { AfterViewInit, Component, DestroyRef, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { BreadcrumbComponent } from './components/breadcrumb/breadcrumb.component';
import { I18nPipe } from './i18n/i18n.pipe';
import { SeoService } from './services/seo.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, HeaderComponent, BreadcrumbComponent, I18nPipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements AfterViewInit {
  protected readonly title = signal('state-council-portal');
  showBackToTop = signal(false);
  scrollProgress = signal(0);
  private readonly seo = inject(SeoService);

  @ViewChild('curDot') curDot!: ElementRef<HTMLDivElement>;
  @ViewChild('curRing') curRing!: ElementRef<HTMLDivElement>;
  @ViewChild('curTrail') curTrail!: ElementRef<HTMLDivElement>;

  private rafId?: number;
  private curRx = 0;
  private curRy = 0;
  private trailRx = 0;
  private trailRy = 0;
  private readonly destroyRef = inject(DestroyRef);

  constructor(private readonly router: Router) {}

  ngAfterViewInit(): void {
    this.initCursor();
    this.initBackToTop();
  }

  private initBackToTop(): void {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      this.showBackToTop.set(scrollY > 400);
      this.scrollProgress.set(docHeight > 0 ? Math.min((scrollY / docHeight) * 100, 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('scroll', onScroll);
    });
  }

  private initCursor(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const finePointer = window.matchMedia?.('(pointer: fine)').matches ?? true;
    if (prefersReducedMotion || !finePointer) return;

    const dot = this.curDot?.nativeElement;
    const ring = this.curRing?.nativeElement;
    const trail = this.curTrail?.nativeElement;
    if (!dot || !ring || !trail) return;
    let mx = 0, my = 0;
    const onMouseMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.left = mx + 'px';
      dot.style.top = my + 'px';
      // Hide the normal pointer only now that the dot is under the mouse.
      document.documentElement.classList.add('custom-cursor');
    };
    document.addEventListener('mousemove', onMouseMove);

    let isRunning = false;
    const anim = () => {
      if (!isRunning) return;
      this.curRx += (mx - this.curRx) * 0.14;
      this.curRy += (my - this.curRy) * 0.14;
      this.trailRx += (mx - this.trailRx) * 0.07;
      this.trailRy += (my - this.trailRy) * 0.07;
      ring.style.left = this.curRx + 'px';
      ring.style.top = this.curRy + 'px';
      trail.style.left = this.trailRx + 'px';
      trail.style.top = this.trailRy + 'px';
      this.rafId = requestAnimationFrame(anim);
    };

    const start = () => {
      if (isRunning || document.hidden) return;
      isRunning = true;
      this.rafId = requestAnimationFrame(anim);
    };

    const stop = () => {
      isRunning = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = undefined;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };

    start();
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.querySelectorAll('button, a').forEach((el) => {
      el.addEventListener('mouseenter', () => {
        ring.style.width = '58px';
        ring.style.height = '58px';
        ring.style.borderColor = '#1F9BD9';
        trail.style.width = '90px';
        trail.style.height = '90px';
      });
      el.addEventListener('mouseleave', () => {
        ring.style.width = '38px';
        ring.style.height = '38px';
        ring.style.borderColor = '#1F9BD9';
        trail.style.width = '80px';
        trail.style.height = '80px';
      });
    });
    this.destroyRef.onDestroy(() => {
      stop();
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    });
  }

  /** Skip link: move keyboard focus to the page content (a plain #hash link would navigate home because of <base href="/">). */
  skipToMain(event: Event): void {
    event.preventDefault();
    const main = document.getElementById('main-content');
    main?.focus();
    main?.scrollIntoView();
  }

  /** A tap on the bottom bar: scroll up, and if the tile is the page you are already
   *  on, replay its icon's move (a new page plays it by becoming the active tile). */
  onMobileNavTap(event: MouseEvent): void {
    this.scrollToTop();
    const item = event.currentTarget as HTMLElement | null;
    if (!item?.classList.contains('active')) return;
    // Switching the animations off for one frame of layout restarts them.
    item.classList.add('mn-replay');
    void item.offsetWidth;
    item.classList.remove('mn-replay');
  }

  scrollToTop(): void {
    // Wait for route change to complete before scrolling
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 50);
  }
}
