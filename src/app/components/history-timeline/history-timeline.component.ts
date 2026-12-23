import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { I18nPipe } from '../../i18n/i18n.pipe';

interface TimelineStep {
  year: string;
  key: string;
}

/** Width and height of the line's drawing space; the line is stretched to the stage. */
const VIEW_W = 600;
const VIEW_H = 60;
/** The wave crosses its middle at 1/6, 1/2 and 5/6 of the width: under each marker. */
const waveY = (x: number) => VIEW_H / 2 - 9 * Math.sin(6 * Math.PI * x);
/** Where the three dates sit along the line, over the centres of the three cards. */
const STOPS = [1 / 6, 1 / 2, 5 / 6];

let nextId = 0;

/**
 * The key dates of the Conseil d'État as a list, with a fine line above it that
 * draws itself as the visitor scrolls: at each date a gold stem rises with the year.
 * Plain SVG and CSS. The list is the content; the line is decorative (hidden from
 * screen readers) and only updates while it is moving.
 */
@Component({
  selector: 'app-history-timeline',
  standalone: true,
  imports: [I18nPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ht" [class.live]="live()" aria-labelledby="ht-title">
      <h2 id="ht-title" class="ht-title">{{ 'history.timeline.title' | i18n }}</h2>
      <div class="ht-stage" aria-hidden="true">
        <div class="ht-line">
          <svg [attr.viewBox]="'0 0 ' + viewW + ' ' + viewH" preserveAspectRatio="none">
            <defs>
              <clipPath [attr.id]="clipId">
                <rect #clipRect x="0" y="-10" [attr.height]="viewH + 20" [attr.width]="viewW" />
              </clipPath>
            </defs>
            <path class="ht-route" [attr.d]="path" />
            <path class="ht-drawn" [attr.d]="path" [attr.clip-path]="'url(#' + clipId + ')'" />
          </svg>
          <span #tip class="ht-tip"></span>
        </div>
        <div class="ht-markers">
          @for (step of steps; track step.year; let i = $index) {
            <div class="ht-marker" [class.on]="reached() > i" [class.hover]="hovered() === i">
              <span class="ht-mark-year">{{ step.year }}</span>
              <span class="ht-bead"></span>
              <span class="ht-stem"></span>
              <span class="ht-dot"></span>
            </div>
          }
        </div>
      </div>
      <ol class="ht-list">
        @for (step of steps; track step.year; let i = $index) {
          <li
            class="ht-step"
            [class.on]="reached() > i"
            (mouseenter)="hovered.set(i)"
            (mouseleave)="hovered.set(-1)"
          >
            <span class="ht-year">{{ step.year }}</span>
            <h3 class="ht-step-title">{{ step.key + '.title' | i18n }}</h3>
            <p class="ht-step-text">{{ step.key + '.text' | i18n }}</p>
          </li>
        }
      </ol>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        margin-top: var(--section-gap, 2.5rem);
        --ht-blue: #146fa3;
        --ht-gold: #d9a940;
        --ht-faint: #b4c3d3;
        --ht-ink: var(--ink-heading, #12233b);
        --ht-dot-bg: #f6f8fb;
        --ht-gap: 1.25rem;
        --ht-stem: 52px;
      }
      :host-context([data-theme='dark']) {
        --ht-blue: #4aa3df;
        --ht-faint: #4f6580;
        --ht-ink: #e4eaf0;
        --ht-dot-bg: #1b2a3a;
      }
      .ht-title {
        margin: 0 0 0.5rem;
        font-size: clamp(1.35rem, 2.2vw, 1.75rem);
        font-weight: 700;
        color: var(--ht-ink);
        text-align: center;
      }

      /* Stage: the line runs along the bottom, the markers stand on it. */
      .ht-stage {
        position: relative;
        height: 150px;
      }
      .ht-line {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 18px;
        height: 40px;
      }
      .ht-line svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .ht-route,
      .ht-drawn {
        fill: none;
        vector-effect: non-scaling-stroke;
        stroke-linecap: round;
      }
      .ht-route {
        stroke: var(--ht-faint);
        stroke-width: 1.5;
        stroke-dasharray: 1 6;
      }
      .ht-drawn {
        stroke: var(--ht-blue);
        stroke-width: 2.5;
      }
      .ht-tip {
        position: absolute;
        width: 9px;
        height: 9px;
        margin: -4.5px 0 0 -4.5px;
        border-radius: 50%;
        background: var(--ht-gold);
        opacity: 0;
        pointer-events: none;
      }
      .ht.live .ht-tip.moving {
        opacity: 1;
      }

      /* Markers share the cards' three-column grid, so each sits over its card. */
      .ht-markers {
        position: absolute;
        inset: 0;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--ht-gap);
        pointer-events: none;
      }
      .ht-marker {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
        /* The line's middle: 18px from the bottom plus half its 40px height. */
        padding-bottom: 38px;
      }
      .ht-dot {
        position: absolute;
        bottom: 33px;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        border: 1.5px solid var(--ht-faint);
        background: var(--ht-dot-bg);
        transition:
          border-color 0.4s ease,
          background 0.4s ease;
      }
      .ht-marker.on .ht-dot {
        border-color: var(--ht-blue);
        background: var(--ht-blue);
      }
      /* The dot pops and sends out a ring when the line reaches it (only while live,
         so a timeline shown complete from the start stays still). */
      .ht-dot::after {
        content: '';
        position: absolute;
        inset: -1.5px;
        border-radius: 50%;
        border: 1.5px solid var(--ht-blue);
        opacity: 0;
        pointer-events: none;
      }
      @media (prefers-reduced-motion: no-preference) {
        .ht.live .ht-marker.on .ht-dot {
          animation: htDotPop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .ht.live .ht-marker.on .ht-dot::after {
          animation: htDotRing 0.8s ease-out;
        }
      }
      @keyframes htDotPop {
        0% { scale: 1; }
        40% { scale: 1.7; }
        100% { scale: 1; }
      }
      @keyframes htDotRing {
        0% { opacity: 0.7; scale: 1; }
        100% { opacity: 0; scale: 3.2; }
      }
      .ht-stem {
        width: 1.5px;
        height: var(--ht-stem);
        background: linear-gradient(to top, var(--ht-gold), #e9c875);
        transform-origin: bottom;
        transform: scaleY(0);
        transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .ht-bead {
        width: 11px;
        height: 11px;
        margin-bottom: -1px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #fbe7a8, var(--ht-gold) 55%, #a87b1f);
        box-shadow: 0 1px 3px rgba(120, 85, 20, 0.35);
        transform: translateY(var(--ht-stem)) scale(0);
        transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .ht-mark-year {
        margin-bottom: 6px;
        font-size: 1.05rem;
        font-weight: 700;
        letter-spacing: 0.02em;
        color: var(--ht-ink);
        opacity: 0;
        transform: translateY(var(--ht-stem));
        transition:
          transform 0.6s cubic-bezier(0.22, 1, 0.36, 1),
          opacity 0.4s ease 0.15s,
          color 0.3s ease;
      }
      .ht-marker.on .ht-stem {
        transform: scaleY(1);
      }
      .ht-marker.on .ht-bead,
      .ht-marker.on .ht-mark-year {
        opacity: 1;
        transform: none;
      }
      .ht-marker.on.hover .ht-bead {
        transform: scale(1.35);
      }
      .ht-marker.on.hover .ht-mark-year {
        color: var(--ht-blue);
      }

      /* The cards. */
      .ht-list {
        list-style: none;
        margin: 0.25rem 0 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--ht-gap);
      }
      .ht-step {
        position: relative;
        background: #fff;
        border: var(--card-border, 1px solid #e3e9f1);
        border-radius: var(--card-radius, 14px);
        box-shadow: var(--card-shadow, 0 8px 22px rgba(18, 35, 59, 0.06));
        padding: 1.25rem 1.25rem 1.35rem;
      }
      .ht-step::before {
        content: '';
        position: absolute;
        inset: 0 0 auto;
        height: 3px;
        border-radius: var(--card-radius, 14px) var(--card-radius, 14px) 0 0;
        background: linear-gradient(90deg, #146fa3, #e2b54e);
        transform: scaleX(0);
        transform-origin: left;
        transition: transform 0.6s ease;
      }
      .ht-step.on::before {
        transform: scaleX(1);
      }
      .ht-year {
        display: inline-block;
        font-size: 0.95rem;
        font-weight: 800;
        letter-spacing: 0.04em;
        color: #146fa3;
        background: #eaf3fa;
        border-radius: 999px;
        padding: 0.2rem 0.75rem;
        transition:
          background 0.4s ease,
          color 0.4s ease;
      }
      .ht-step.on .ht-year {
        background: #146fa3;
        color: #fff;
      }
      .ht-step-title {
        margin: 0.75rem 0 0.4rem;
        font-size: 1.05rem;
        font-weight: 700;
        line-height: 1.35;
        color: var(--ht-ink);
      }
      .ht-step-text {
        margin: 0;
        font-size: 0.95rem;
        line-height: 1.6;
        color: #4a5b70;
      }
      :host-context([data-theme='dark']) .ht-step {
        background: #243447;
        border-color: rgba(255, 255, 255, 0.08);
        box-shadow: 0 14px 30px rgba(0, 0, 0, 0.35);
      }
      :host-context([data-theme='dark']) .ht-step-text {
        color: #9fb0c3;
      }
      :host-context([data-theme='dark']) .ht-year {
        background: rgba(74, 163, 223, 0.16);
        color: #7cc0ee;
      }
      :host-context([data-theme='dark']) .ht-step.on .ht-year {
        background: #2a7fb8;
        color: #fff;
      }

      /* Phones: the cards stack; the line keeps its three markers above them. */
      @media (max-width: 767px) {
        :host {
          --ht-gap: 0.5rem;
          --ht-stem: 40px;
        }
        .ht-stage {
          height: 120px;
        }
        /* A flatter wave, so it does not look choppy across a narrow screen. */
        .ht-line {
          height: 20px;
        }
        .ht-marker {
          padding-bottom: 28px;
        }
        .ht-dot {
          bottom: 23px;
        }
        .ht-list {
          grid-template-columns: 1fr;
          gap: 0.9rem;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .ht-stem,
        .ht-bead,
        .ht-mark-year,
        .ht-dot,
        .ht-step::before,
        .ht-year {
          transition: none;
        }
      }
    `,
  ],
})
export class HistoryTimelineComponent implements AfterViewInit {
  @ViewChild('clipRect', { static: true }) private clipRect!: ElementRef<SVGRectElement>;
  @ViewChild('tip', { static: true }) private tip!: ElementRef<HTMLElement>;

  protected readonly steps: TimelineStep[] = [
    { year: '2006', key: 'history.timeline.steps.1' },
    { year: '2016', key: 'history.timeline.steps.2' },
    { year: '2018', key: 'history.timeline.steps.3' },
  ];
  protected readonly viewW = VIEW_W;
  protected readonly viewH = VIEW_H;
  protected readonly clipId = `ht-clip-${nextId++}`;
  protected readonly path = Array.from({ length: 121 }, (_, i) => {
    const x = i / 120;
    return `${i ? 'L' : 'M'}${(x * VIEW_W).toFixed(1)} ${waveY(x).toFixed(2)}`;
  }).join(' ');

  /** True once the line follows the scroll; until then it shows fully drawn. */
  protected readonly live = signal(false);
  /** How many dates the line has reached. */
  protected readonly reached = signal(3);
  protected readonly hovered = signal(-1);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private cleanup: Array<() => void> = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cleanup.forEach((fn) => fn()));
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    // With reduced motion the line stays as rendered: complete, every date shown.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const stage = this.host.nativeElement.querySelector('.ht-stage') as HTMLElement;
    const rect = this.clipRect.nativeElement;
    const tip = this.tip.nativeElement;

    // Scroll position → how much of the line is drawn. It starts as the stage comes
    // up from the bottom of the screen and is complete by the time it is a third of
    // the way down, or when the page cannot scroll any further.
    const scrollTarget = () => {
      const r = stage.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 4;
      if (atBottom && r.top < vh) return 1;
      return Math.min(Math.max((vh * 0.92 - r.top) / (vh * 0.55), 0), 1);
    };

    let progress = 0;
    let target = 0;
    let reachedCount = -1;
    let frame = 0;
    let last = 0;

    const render = () => {
      rect.setAttribute('width', (progress * VIEW_W).toFixed(2));
      tip.classList.toggle('moving', progress > 0.002 && progress < 0.998);
      tip.style.left = `${progress * 100}%`;
      tip.style.top = `${(waveY(progress) / VIEW_H) * 100}%`;
      const reached = STOPS.filter((s) => progress >= s - 0.001).length;
      if (reached !== reachedCount) {
        reachedCount = reached;
        this.zone.run(() => this.reached.set(reached));
      }
    };

    const draw = (now: number) => {
      frame = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60;
      last = now;
      progress += (target - progress) * (1 - Math.exp(-dt * 5));
      if (Math.abs(target - progress) < 0.001) progress = target;
      render();
      if (progress !== target) frame = requestAnimationFrame(draw);
      else last = 0;
    };

    const onScroll = () => {
      const next = scrollTarget();
      // The line only moves forward: scrolling back up does not undraw it.
      if (next > target) {
        target = next;
        if (!frame) frame = requestAnimationFrame(draw);
      }
    };

    this.zone.runOutsideAngular(() => {
      render();
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
    });
    this.live.set(true);
    this.cleanup.push(() => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    });
  }
}
