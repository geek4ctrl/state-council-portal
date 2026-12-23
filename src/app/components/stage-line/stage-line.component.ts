import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  ViewChild,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { I18nPipe } from '../../i18n/i18n.pipe';

export interface Stage {
  /** Translation key of the stage name. */
  labelKey: string;
  /** Id of the heading the stage links to. */
  target: string;
}

const PIN_QUERY = '(min-width: 992px) and (min-height: 640px)';
const VIEW_W = 600;
const VIEW_H = 20;

let nextId = 0;

/**
 * The stages of a procedure on a fine line, as links to each stage's heading.
 * The line fills in as the visitor reads through the section and the stage being
 * read is highlighted. On wide screens it stays at the top of the screen while its
 * section is in view. The links work on their own; the line is decorative.
 */
@Component({
  selector: 'app-stage-line',
  host: { '[class.no-pin]': '!pinnable()' },
  standalone: true,
  imports: [I18nPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #bar class="sl-bar">
    <nav class="sl" [attr.aria-label]="labelKey() | i18n" [style.--n]="stages().length">
      <div class="sl-line" aria-hidden="true">
        <svg [attr.viewBox]="'0 0 ' + viewW + ' ' + viewH" preserveAspectRatio="none">
          <defs>
            <clipPath [attr.id]="clipId">
              <rect #clipRect x="0" y="-10" [attr.height]="viewH + 20" width="0" />
            </clipPath>
          </defs>
          <path class="sl-route" [attr.d]="path()" />
          <path class="sl-drawn" [attr.d]="path()" [attr.clip-path]="'url(#' + clipId + ')'" />
        </svg>
      </div>
      <ol class="sl-stages">
        @for (stage of stages(); track stage.target; let i = $index) {
          <li [class.done]="i < active()" [class.current]="i === active()">
            <a
              [attr.href]="'#' + stage.target"
              [attr.aria-current]="i === active() ? 'step' : null"
              (click)="go($event, stage.target)"
            >
              <span class="sl-num">{{ i + 1 }}</span>
              <span class="sl-label">{{ stage.labelKey | i18n }}</span>
            </a>
          </li>
        }
      </ol>
    </nav>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        --sl-blue: #146fa3;
        --sl-faint: #b4c3d3;
        --sl-ink: var(--ink-heading, #12233b);
        --sl-muted: #5a6b80;
        --sl-bg: #fff;
        margin: 0.75rem 0 1.5rem;
      }
      :host-context([data-theme='dark']) {
        --sl-blue: #4aa3df;
        --sl-faint: #4f6580;
        --sl-ink: #e4eaf0;
        --sl-muted: #9fb0c3;
        --sl-bg: #243447;
      }
      /* Wide screens: the bar is pinned to the top of the screen while this
         procedure is read (see PIN_QUERY), on the card's own background so the text
         scrolls away underneath. CSS sticky cannot be used: the page's html and body
         both set overflow, which turns sticky off. */
      @media (min-width: 992px) and (min-height: 640px) {
        .sl-bar {
          margin-inline: calc(-1 * var(--panel-padding, 40px));
          padding: 0.9rem var(--panel-padding, 40px) 0.6rem;
          background: var(--sl-bg);
        }
        :host(.no-pin) .sl-bar {
          margin-inline: 0;
          padding-inline: 0;
          background: none;
        }
        .sl-bar.pinned {
          position: fixed;
          top: 0;
          z-index: 50;
          margin: 0;
          box-shadow: 0 10px 14px -12px rgba(18, 35, 59, 0.22);
        }
      }
      .sl {
        position: relative;
      }
      .sl-line {
        position: absolute;
        left: 0;
        right: 0;
        top: 4px;
        height: 20px;
        pointer-events: none;
      }
      .sl-line svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .sl-route,
      .sl-drawn {
        fill: none;
        vector-effect: non-scaling-stroke;
        stroke-linecap: round;
      }
      .sl-route {
        stroke: var(--sl-faint);
        stroke-width: 1.5;
        stroke-dasharray: 1 6;
      }
      .sl-drawn {
        stroke: var(--sl-blue);
        stroke-width: 2.5;
      }
      .sl-stages {
        position: relative;
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(var(--n), minmax(0, 1fr));
      }
      .sl-stages a {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.4rem;
        padding: 0 0.3rem 0.2rem;
        text-align: center;
        text-decoration: none;
        border-radius: 8px;
      }
      .sl-stages a:focus-visible {
        outline: 2px solid var(--sl-blue);
        outline-offset: 2px;
      }
      .sl-num {
        display: grid;
        place-items: center;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 1.5px solid var(--sl-faint);
        background: var(--sl-bg);
        color: var(--sl-muted);
        font-size: 0.8rem;
        font-weight: 700;
        transition:
          background 0.3s ease,
          border-color 0.3s ease,
          color 0.3s ease,
          box-shadow 0.3s ease;
      }
      .sl-label {
        font-size: 0.8rem;
        font-weight: 600;
        line-height: 1.3;
        color: var(--sl-muted);
        transition: color 0.3s ease;
      }
      li.done .sl-num {
        border-color: var(--sl-blue);
        background: var(--sl-blue);
        color: #fff;
      }
      li.current .sl-num {
        border-color: #d9a940;
        background: #d9a940;
        color: #fff;
        box-shadow: 0 0 0 4px rgba(217, 169, 64, 0.2);
      }
      li.current .sl-label,
      .sl-stages a:hover .sl-label {
        color: var(--sl-ink);
      }
      .sl-stages a:hover .sl-num {
        border-color: var(--sl-blue);
      }
      /* Phones: too narrow for the stages side by side, so they become a short
         vertical list, joined by a thin line. */
      @media (max-width: 575px) {
        .sl-line {
          display: none;
        }
        .sl-stages {
          grid-template-columns: 1fr;
        }
        .sl-stages li {
          position: relative;
        }
        .sl-stages li:not(:last-child)::after {
          content: '';
          position: absolute;
          left: calc(0.1rem + 13px);
          top: calc(0.3rem + 28px);
          bottom: calc(-0.3rem);
          width: 1.5px;
          background: var(--sl-faint);
        }
        .sl-stages li.done:not(:last-child)::after {
          background: var(--sl-blue);
        }
        .sl-stages a {
          flex-direction: row;
          align-items: center;
          gap: 0.75rem;
          padding: 0.3rem 0.1rem;
          text-align: left;
        }
        .sl-num {
          flex-shrink: 0;
        }
        .sl-label {
          font-size: 0.9rem;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .sl-num,
        .sl-label {
          transition: none;
        }
      }
    `,
  ],
})
export class StageLineComponent implements AfterViewInit {
  readonly stages = input.required<Stage[]>();
  /** Translation key naming the procedure, for screen readers. */
  readonly labelKey = input.required<string>();
  /** Pin the line to the top of the screen on wide screens while its section is read.
   *  Off for a short list that fits on one screen. */
  readonly pinnable = input(true);

  @ViewChild('clipRect', { static: true }) private clipRect!: ElementRef<SVGRectElement>;
  @ViewChild('bar', { static: true }) private barRef!: ElementRef<HTMLElement>;

  protected readonly viewW = VIEW_W;
  protected readonly viewH = VIEW_H;
  protected readonly clipId = `sl-clip-${nextId++}`;
  /** A gentle wave that crosses its middle under the centre of every stage. */
  protected readonly path = computed(() => {
    const n = this.stages().length;
    return Array.from({ length: 161 }, (_, i) => {
      const x = i / 160;
      const y = VIEW_H / 2 - 5 * Math.sin(2 * n * Math.PI * x);
      return `${i ? 'L' : 'M'}${(x * VIEW_W).toFixed(1)} ${y.toFixed(2)}`;
    }).join(' ');
  });
  /** The stage being read: -1 before the first. */
  protected readonly active = signal(-1);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private cleanup: Array<() => void> = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cleanup.forEach((fn) => fn()));
  }

  protected go(event: Event, id: string): void {
    const el = document.getElementById(id);
    if (!el) return;
    // Scroll ourselves: a plain "#id" link would resolve against the base href.
    event.preventDefault();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Land the heading just under the pinned bar (or near the top on small screens).
    const offset = this.pinnable() && window.matchMedia(PIN_QUERY).matches ? this.barRef.nativeElement.offsetHeight + 28 : 24;
    const gap = () => el.getBoundingClientRect().top - offset;
    window.scrollTo({ top: window.scrollY + gap(), behavior: reduce ? 'auto' : 'smooth' });
    // The page header shrinks once the page scrolls, which moves the text up after
    // the target was measured: correct the position once scrolling has finished.
    const settle = () => {
      if (Math.abs(gap()) > 3) window.scrollTo({ top: window.scrollY + gap(), behavior: 'auto' });
    };
    if ('onscrollend' in window) window.addEventListener('scrollend', settle, { once: true });
    else setTimeout(settle, reduce ? 50 : 900);
    // Move keyboard focus with the view, without a second jump.
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const host = this.host.nativeElement;
    const section = host.parentElement as HTMLElement;
    const rect = this.clipRect.nativeElement;
    const bar = this.barRef.nativeElement;
    const pinQuery = window.matchMedia(PIN_QUERY);
    const canPin = () => this.pinnable() && pinQuery.matches;
    const n = this.stages().length;
    let pinned = false;

    // Pin the bar while its section is on screen; it slides up and away as the
    // section ends. The host keeps the bar's height so the text does not jump.
    const pin = () => {
      const hostBox = host.getBoundingClientRect();
      const sectionBottom = section.getBoundingClientRect().bottom;
      const barH = bar.offsetHeight;
      const want = canPin() && hostBox.top <= 0 && sectionBottom > barH;
      if (want !== pinned) {
        pinned = want;
        host.style.height = want ? `${barH}px` : '';
        bar.classList.toggle('pinned', want);
        if (!want) bar.style.cssText = '';
      }
      if (pinned) {
        // Line the bar up with the card's edges; its own padding matches the card's.
        const card = section.closest('.section-card') as HTMLElement | null;
        const box = card?.getBoundingClientRect() ?? hostBox;
        bar.style.left = `${box.left}px`;
        bar.style.width = `${box.width}px`;
        bar.style.top = `${Math.min(0, sectionBottom - barH)}px`;
      }
    };
    const centre = (i: number) => (i + 0.5) / n;

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight || 1;
      pin();
      // A heading counts as being read once it passes this line on the screen:
      // just under the bar when it is pinned, otherwise a third of the way down.
      // (Measured from the bar's height, not its position, so a line that is not
      // pinned yet, further down the page, judges the same way.)
      const readLine = canPin() ? bar.offsetHeight + 40 : vh * 0.35;
      const tops = this.stages().map(
        (s) => document.getElementById(s.target)?.getBoundingClientRect().top ?? Infinity,
      );
      const end = section.getBoundingClientRect().bottom;

      let active = -1;
      tops.forEach((top, i) => {
        if (top <= readLine) active = i;
      });

      // How far along the line: up to the first stage as its heading approaches,
      // between stages as the reader moves from one heading to the next, and on to
      // the end of the line through the last stage's text.
      let fill: number;
      if (active < 0) {
        const t = 1 - (tops[0] - readLine) / (vh * 0.6);
        fill = centre(0) * clamp(t);
      } else if (active < n - 1) {
        const span = tops[active + 1] - tops[active];
        const t = span > 0 ? (readLine - tops[active]) / span : 1;
        fill = centre(active) + (centre(active + 1) - centre(active)) * clamp(t);
      } else {
        const span = end - tops[n - 1];
        const t = span > 0 ? (readLine - tops[n - 1]) / span : 1;
        fill = centre(n - 1) + (1 - centre(n - 1)) * clamp(t);
      }
      rect.setAttribute('width', (fill * VIEW_W).toFixed(2));
      if (active !== this.active()) this.zone.run(() => this.active.set(active));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    this.zone.runOutsideAngular(() => {
      update();
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule, { passive: true });
    });
    this.cleanup.push(() => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    });
  }
}

function clamp(x: number): number {
  return Math.min(Math.max(x, 0), 1);
}
