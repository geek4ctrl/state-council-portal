import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  PLATFORM_ID,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { I18nService } from '../../i18n/i18n.service';

export interface ChartSeries {
  name: string;
  data: number[];
  /** Fill or stroke colour; `darkColor` replaces it in dark mode when given. */
  color: string;
  darkColor?: string;
}

export interface ChartConfig {
  /** bar: columns (stacked when several series); line; area: stacked areas; donut: a ring. */
  kind: 'bar' | 'line' | 'area' | 'donut';
  /** Category labels (x axis), or slice names for a donut. */
  categories: string[];
  series: ChartSeries[];
  /** Added after values in the tooltip, e.g. "jours". */
  unit?: string;
  /** Donut only: one colour per slice. */
  colors?: string[];
}

interface Tick {
  y: number;
  label: string;
}

const PAD_TOP = 22;
const PAD_RIGHT = 8;
const X_LABELS = 24;

/**
 * Small, dependency-free SVG charts for the site's key figures: columns, a line,
 * stacked areas and a ring. Sized to their box, themed through CSS, with a tooltip
 * on hover and a visually hidden table of the figures for screen readers.
 */
@Component({
  selector: 'app-svg-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.shown]': 'shown()' },
  template: `
    @if (width() > 0) {
      @if (config().kind === 'donut') {
        <div class="donut-wrap">
          <svg
            class="chart"
            [attr.viewBox]="'0 0 ' + donutSize() + ' ' + donutSize()"
            [attr.width]="donutSize()"
            [attr.height]="donutSize()"
            aria-hidden="true"
            (pointerleave)="hover.set(-1)"
          >
            @for (slice of donut(); track $index) {
              <path
                class="slice"
                [attr.d]="slice.path"
                [style.--c]="slice.color"
                [style.--cd]="slice.dark"
                [class.dim]="hover() >= 0 && hover() !== $index"
                (pointerenter)="hover.set($index)"
              />
            }
            @if (donut()[activeSlice()]; as slice) {
              <text class="donut-value" [attr.x]="donutSize() / 2" [attr.y]="donutSize() / 2 - 6">
                {{ countUp(slice.percent) }}%
              </text>
              <text class="donut-name" [attr.x]="donutSize() / 2" [attr.y]="donutSize() / 2 + 15">
                {{ slice.name }}
              </text>
            }
          </svg>
          <ul class="legend legend-cols" aria-hidden="true">
            @for (slice of donut(); track $index) {
              <li (pointerenter)="hover.set($index)" (pointerleave)="hover.set(-1)">
                <span class="swatch" [style.--c]="slice.color" [style.--cd]="slice.dark"></span>
                {{ slice.name }} {{ slice.percent }}%
              </li>
            }
          </ul>
        </div>
      } @else {
        <svg
          class="chart"
          [attr.viewBox]="'0 0 ' + width() + ' ' + plotHeight()"
          [attr.width]="width()"
          [attr.height]="plotHeight()"
          aria-hidden="true"
          (pointermove)="onMove($event)"
          (pointerleave)="hover.set(-1)"
        >
          @for (tick of ticks(); track tick.label) {
            <line class="grid" [attr.x1]="left()" [attr.x2]="width() - padRight" [attr.y1]="tick.y" [attr.y2]="tick.y" />
            <text class="y-label" [attr.x]="left() - 8" [attr.y]="tick.y + 4">{{ tick.label }}</text>
          }
          <line class="axis" [attr.x1]="left()" [attr.x2]="width() - padRight" [attr.y1]="bottom()" [attr.y2]="bottom()" />
          @if (hover() >= 0 && config().kind !== 'bar') {
            <rect
              class="band"
              [attr.x]="bandX(hover())"
              [attr.y]="padTop"
              [attr.width]="step()"
              [attr.height]="bottom() - padTop"
            />
          }
          @switch (config().kind) {
            @case ('bar') {
              @for (bar of bars(); track $index) {
                <path
                  class="bar"
                  [attr.d]="bar.d"
                  [class.dim]="hover() >= 0 && hover() !== bar.i"
                  [style.--c]="bar.color"
                  [style.--cd]="bar.dark"
                  [style.--d]="bar.delay"
                />
              }
            }
            @case ('area') {
              @for (area of areas(); track $index) {
                <path class="area" [attr.d]="area.fill" [style.--c]="area.color" [style.--cd]="area.dark" />
                <path class="area-edge" [attr.d]="area.edge" [style.--c]="area.color" [style.--cd]="area.dark" />
              }
            }
            @case ('line') {
              @for (line of lines(); track $index) {
                <path class="line-fill" [attr.d]="line.fill" [style.--c]="line.color" [style.--cd]="line.dark" />
                <path class="line" pathLength="1" [attr.d]="line.path" [style.--c]="line.color" [style.--cd]="line.dark" />
                @for (p of line.points; track $index) {
                  <circle
                    class="point"
                    [style.--k]="$index / (line.points.length - 1 || 1)"
                    [class.on]="hover() === $index"
                    [attr.cx]="p.x"
                    [attr.cy]="p.y"
                    r="4"
                    [style.--c]="line.color"
                    [style.--cd]="line.dark"
                  />
                }
              }
            }
          }
          @if (endLabel(); as end) {
            <text
              class="end-label"
              [class.hide]="hover() === end.i"
              [style.--wait]="config().kind === 'bar' ? end.i * 60 + 'ms' : null"
              [attr.x]="end.x"
              [attr.y]="end.y"
            >{{ end.text }}</text>
          }
          @for (label of config().categories; track $index) {
            <text class="x-label" [attr.x]="centerX($index)" [attr.y]="bottom() + 17">{{ label }}</text>
          }
        </svg>
        @if (config().series.length > 1) {
          <ul class="legend" aria-hidden="true">
            @for (s of config().series; track s.name) {
              <li><span class="swatch" [style.--c]="s.color" [style.--cd]="s.darkColor ?? s.color"></span>{{ s.name }}</li>
            }
          </ul>
        }
        @if (hover() >= 0) {
          <div class="tip" aria-hidden="true" [style.left.px]="tipX()" [style.top.px]="tipY()">
            <strong>{{ config().categories[hover()] }}</strong>
            @for (s of config().series; track s.name) {
              <span>
                @if (config().series.length > 1) {
                  <i class="swatch" [style.--c]="s.color" [style.--cd]="s.darkColor ?? s.color"></i>{{ s.name }}:
                }
                {{ format(s.data[hover()]) }}{{ config().unit ? ' ' + config().unit : '' }}
              </span>
            }
          </div>
        }
      }
    }
    <table class="visually-hidden">
      <thead>
        <tr>
          <th scope="col"></th>
          @for (s of config().series; track s.name) {
            <th scope="col">{{ s.name }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (label of config().categories; track $index; let i = $index) {
          <tr>
            <th scope="row">{{ label }}</th>
            @for (s of config().series; track s.name) {
              <td>{{ format(s.data[i]) }}{{ config().unit ? ' ' + config().unit : '' }}</td>
            }
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: [
    `
      :host {
        position: relative;
        display: block;
        width: 100%;
        min-width: 0;
        --ch-text: #4b5563;
        --ch-grid: rgba(26, 41, 66, 0.07);
        --ch-axis: rgba(26, 41, 66, 0.2);
        --ch-band: rgba(26, 41, 66, 0.05);
        --ch-ink: #1f2937;
        --ch-bg: #fff;
      }
      :host-context([data-theme='dark']) {
        --ch-text: #a0b0c0;
        --ch-grid: rgba(255, 255, 255, 0.06);
        --ch-axis: rgba(255, 255, 255, 0.14);
        --ch-band: rgba(255, 255, 255, 0.05);
        --ch-ink: #e4eaf0;
        --ch-bg: #243447;
      }
      .chart {
        display: block;
        /* Its pixel width must never hold a grid column open when the window is resized. */
        max-width: 100%;
        overflow: visible;
        font-family: inherit;
      }
      .grid {
        stroke: var(--ch-grid);
        stroke-width: 1;
      }
      .axis {
        stroke: var(--ch-axis);
        stroke-width: 1;
      }
      .band {
        fill: var(--ch-band);
      }
      .y-label,
      .x-label {
        fill: var(--ch-text);
        font-size: 12px;
        font-weight: 600;
      }
      .y-label {
        opacity: 0.75;
      }
      .end-label {
        fill: var(--ch-ink);
        font-size: 13px;
        font-weight: 800;
        text-anchor: middle;
        opacity: 0;
        /* Over a column it waits for that column to start growing. */
        transition: opacity 0.3s ease var(--wait, 0.15s);
      }
      :host(.shown) .end-label {
        opacity: 1;
      }
      :host(.shown) .end-label.hide {
        opacity: 0;
        transition-delay: 0s;
      }
      .y-label {
        text-anchor: end;
      }
      .x-label {
        text-anchor: middle;
      }
      .bar,
      .slice,
      .area,
      .line-fill,
      .swatch {
        fill: var(--c);
        background: var(--c);
      }
      :host-context([data-theme='dark']) .bar,
      :host-context([data-theme='dark']) .slice,
      :host-context([data-theme='dark']) .area,
      :host-context([data-theme='dark']) .line-fill,
      :host-context([data-theme='dark']) .swatch {
        fill: var(--cd, var(--c));
        background: var(--cd, var(--c));
      }
      .area-edge,
      .line {
        fill: none;
        stroke: var(--c);
        stroke-linejoin: round;
        stroke-linecap: round;
      }
      .area-edge {
        stroke-width: 1.5;
      }
      .line {
        stroke-width: 2.5;
      }
      :host-context([data-theme='dark']) .area-edge,
      :host-context([data-theme='dark']) .line {
        stroke: var(--cd, var(--c));
      }
      .point {
        fill: var(--ch-bg);
        stroke: var(--c);
        stroke-width: 2;
        transition: r 0.15s ease;
      }
      :host-context([data-theme='dark']) .point {
        stroke: var(--cd, var(--c));
      }
      .point.on {
        r: 6;
      }
      .slice {
        transition: opacity 0.2s ease;
        cursor: default;
      }
      .slice.dim {
        opacity: 0.35;
      }
      .donut-value {
        fill: var(--ch-ink);
        font-size: 24px;
        font-weight: 800;
        text-anchor: middle;
        dominant-baseline: middle;
      }
      .donut-name {
        fill: var(--ch-text);
        font-size: 12px;
        font-weight: 600;
        text-anchor: middle;
        dominant-baseline: middle;
      }
      .donut-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }

      /* Entrance, once, when the chart first comes into view. */
      .bar {
        transform-box: fill-box;
        transform-origin: bottom;
        transform: scaleY(0);
        transition:
          transform 0.7s cubic-bezier(0.22, 1, 0.36, 1) calc(var(--d, 0) * 1ms),
          opacity 0.2s ease;
      }
      :host(.shown) .bar {
        transform: none;
      }
      .bar.dim {
        opacity: 0.4;
      }
      .line {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
        transition: stroke-dashoffset 1s ease;
      }
      :host(.shown) .line {
        stroke-dashoffset: 0;
      }
      .area,
      .area-edge,
      .line-fill,
      .point {
        opacity: 0;
        transition: opacity 0.7s ease;
      }
      /* Each point appears as the line reaches it; the fill settles in after. */
      .point {
        transition:
          opacity 0.25s ease calc(var(--k, 0) * 0.85s),
          r 0.15s ease;
      }
      .line-fill {
        transition-delay: 0.7s;
      }
      :host(.shown) .area {
        opacity: 0.9;
      }
      :host(.shown) .line-fill {
        opacity: 0.1;
      }
      :host(.shown) .area-edge,
      :host(.shown) .point {
        opacity: 1;
      }

      .legend {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 4px 14px;
        margin: 8px 0 0;
        padding: 0;
        list-style: none;
        font-size: 12px;
        font-weight: 600;
        color: var(--ch-ink);
      }
      .legend li {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      /* The donut's legend: two even columns, so four slices read as a 2 × 2 grid. */
      .legend-cols {
        display: grid;
        grid-template-columns: repeat(2, max-content);
        justify-content: center;
        gap: 6px 22px;
      }
      .swatch {
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 3px;
        flex-shrink: 0;
      }
      .tip {
        position: absolute;
        z-index: 2;
        display: grid;
        gap: 2px;
        min-width: 110px;
        padding: 7px 10px;
        border-radius: 8px;
        background: #1a2942;
        color: #fff;
        font-size: 12px;
        line-height: 1.4;
        pointer-events: none;
        transform: translate(-50%, calc(-100% - 10px));
        box-shadow: 0 6px 18px rgba(10, 20, 40, 0.25);
        white-space: nowrap;
      }
      .tip span {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .tip .swatch {
        width: 8px;
        height: 8px;
      }
      .visually-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
      }
      @media (prefers-reduced-motion: reduce) {
        .bar,
        .line,
        .area,
        .area-edge,
        .line-fill,
        .point,
        .slice,
        .end-label {
          transition: none;
        }
      }
    `,
  ],
})
export class SvgChartComponent implements AfterViewInit {
  readonly config = input.required<ChartConfig>();
  /** Height of the plot in pixels (the legend, if any, comes below it). */
  readonly height = input(200);

  protected readonly padTop = PAD_TOP;
  protected readonly padRight = PAD_RIGHT;
  protected readonly width = signal(0);
  protected readonly hover = signal(-1);
  protected readonly shown = signal(false);
  /** 0 → 1 over the entrance: sweeps the ring and counts the figures up. */
  protected readonly progress = signal(0);
  /** Milliseconds since the entrance began (Infinity once settled or without motion). */
  private readonly elapsed = signal(0);

  private readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);

  private readonly numberFormat = computed(() => {
    const lang = this.i18n.activeLang();
    // Lingala, Kikongo and Tshiluba follow French number formatting.
    const locale = ['ln', 'kg', 'ts'].includes(lang) ? 'fr' : lang;
    try {
      return new Intl.NumberFormat([locale, 'fr']);
    } catch {
      return new Intl.NumberFormat('fr');
    }
  });

  protected format(value: number): string {
    return this.numberFormat().format(value);
  }

  /** A figure as it counts up during the entrance (whole numbers until it lands). */
  protected countUp(value: number): number {
    const p = this.progress();
    return p >= 1 ? value : Math.round(value * p);
  }

  protected readonly plotHeight = computed(() => this.height());
  protected readonly bottom = computed(() => this.plotHeight() - X_LABELS);

  /** Totals per category (stacked) or the largest value, then a rounded scale. */
  private readonly scale = computed(() => {
    const { kind, series } = this.config();
    const stacked = series.length > 1 && (kind === 'bar' || kind === 'area');
    const values = stacked
      ? series[0].data.map((_, i) => series.reduce((sum, s) => sum + (s.data[i] ?? 0), 0))
      : series.flatMap((s) => s.data);
    const max = Math.max(...values, 1);
    const min = Math.min(...values);
    // Lines start near their lowest value, so a trend is visible; others start at 0.
    const low = kind === 'line' ? Math.max(0, min - (max - min) * 0.4) : 0;
    const step = niceStep((max - low) / 3);
    const lo = Math.floor(low / step) * step;
    const hi = Math.ceil(max / step) * step;
    return { lo, hi: hi === lo ? lo + step : hi, step, stacked };
  });

  protected readonly ticks = computed<Tick[]>(() => {
    const { lo, hi, step } = this.scale();
    const ticks: Tick[] = [];
    for (let v = lo; v <= hi + step / 2; v += step) ticks.push({ y: this.yOf(v), label: this.format(v) });
    return ticks;
  });

  /** Room for the widest y label. */
  protected readonly left = computed(() => {
    const longest = Math.max(...this.ticks().map((t) => t.label.length), 1);
    return 10 + longest * 7.5;
  });
  protected readonly step = computed(() => (this.width() - this.left() - PAD_RIGHT) / this.config().categories.length);

  protected centerX(i: number): number {
    return this.left() + this.step() * (i + 0.5);
  }
  protected bandX(i: number): number {
    return this.left() + this.step() * i;
  }
  private yOf(value: number): number {
    const { lo, hi } = this.scale();
    return this.bottom() - ((value - lo) / (hi - lo)) * (this.bottom() - PAD_TOP);
  }

  protected readonly bars = computed(() => {
    const { series } = this.config();
    const w = Math.min(this.step() * 0.56, 42);
    const out: Array<{ d: string; i: number; color: string; dark: string; delay: number }> = [];
    series[0].data.forEach((_, i) => {
      let base = 0;
      series.forEach((s, k) => {
        const v = s.data[i] ?? 0;
        const y0 = this.yOf(base);
        const y1 = this.yOf(base + v);
        const h = Math.max(y0 - y1, 0);
        out.push({
          d: barPath(this.centerX(i) - w / 2, y1, w, h, k === series.length - 1 ? Math.min(5, w / 2, h) : 0),
          i,
          color: s.color,
          dark: s.darkColor ?? s.color,
          delay: i * 60,
        });
        base += v;
      });
    });
    return out;
  });

  protected readonly areas = computed(() => {
    const { series } = this.config();
    const n = series[0].data.length;
    const base = new Array(n).fill(0);
    return series.map((s) => {
      const lower = base.map((b, i) => [this.centerX(i), this.yOf(b)] as const);
      s.data.forEach((v, i) => (base[i] += v));
      const upper = base.map((b, i) => [this.centerX(i), this.yOf(b)] as const);
      const edge = upper.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
      const back = [...lower].reverse().map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
      return { fill: `${edge} ${back} Z`, edge, color: s.color, dark: s.darkColor ?? s.color };
    });
  });

  protected readonly lines = computed(() =>
    this.config().series.map((s) => {
      const points = s.data.map((v, i) => ({ x: this.centerX(i), y: this.yOf(v) }));
      const path = points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
      const last = points[points.length - 1];
      const fill = `${path} L${last.x.toFixed(1)} ${this.bottom()} L${points[0].x.toFixed(1)} ${this.bottom()} Z`;
      return { points, path, fill, color: s.color, dark: s.darkColor ?? s.color };
    }),
  );

  protected readonly donutSize = computed(() => Math.min(this.height() - 30, this.width()));
  protected readonly donut = computed(() => {
    const { series, categories } = this.config();
    const values = series[0].data;
    const total = values.reduce((a, b) => a + b, 0) || 1;
    const size = this.donutSize();
    const c = size / 2;
    const r = size / 2 - 2;
    const inner = r * 0.55;
    let angle = -Math.PI / 2;
    // During the entrance the ring is drawn clockwise up to this angle.
    const limit = -Math.PI / 2 + this.progress() * Math.PI * 2;
    return values.map((v, i) => {
      const sweep = (v / total) * Math.PI * 2;
      const a0 = angle + 0.012;
      const a1 = Math.min(angle + sweep, limit) - 0.012;
      angle += sweep;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const p = (rad: number, a: number) => `${(c + rad * Math.cos(a)).toFixed(2)} ${(c + rad * Math.sin(a)).toFixed(2)}`;
      const path =
        a1 <= a0
          ? ''
          : `M${p(r, a0)} A${r} ${r} 0 ${large} 1 ${p(r, a1)} L${p(inner, a1)} A${inner} ${inner} 0 ${large} 0 ${p(inner, a0)} Z`;
      const color = this.config().colors?.[i] ?? series[0].color;
      return { path, name: categories[i], percent: Math.round((v / total) * 100), color, dark: color };
    });
  });

  /** The largest slice, shown in the ring's centre until another is hovered. */
  protected readonly activeSlice = computed(() => {
    if (this.hover() >= 0) return this.hover();
    const values = this.config().series[0].data;
    return values.indexOf(Math.max(...values));
  });

  /** Top of column `i`: the stacked total, or the highest point of a line. */
  private topOf(i: number): number {
    const { kind, series } = this.config();
    const stacked = series.length > 1 && (kind === 'bar' || kind === 'area');
    const v = stacked ? series.reduce((sum, s) => sum + (s.data[i] ?? 0), 0) : Math.max(...series.map((s) => s.data[i] ?? 0));
    return this.yOf(v);
  }

  /** The latest figure (the last column's total, or the line's last value), written above it. */
  protected readonly endLabel = computed(() => {
    const { kind, series, unit } = this.config();
    if (kind === 'area' || series.length !== 1 && kind === 'line') return null;
    const i = series[0].data.length - 1;
    const total = series.reduce((sum, s) => sum + (s.data[i] ?? 0), 0);
    const top = this.topOf(i) - (kind === 'line' ? 12 : 7);
    let y = top;
    let shown = this.countUp(total);
    if (kind === 'bar') {
      // Above the last column, the figure rides up and counts with it, on the column's
      // own delay and easing (see .bar and the 60 ms stagger in bars()).
      const t = Math.min(Math.max((this.elapsed() - i * 60) / 700, 0), 1);
      const grow = 1 - Math.pow(1 - t, 5);
      y = this.bottom() - 7 - (this.bottom() - 7 - top) * grow;
      shown = t >= 1 ? total : Math.round(total * grow);
    }
    return {
      i,
      x: this.centerX(i),
      y,
      text: this.format(shown) + (unit && kind === 'line' ? ' ' + unit : ''),
    };
  });

  /** Tooltip sits above the hovered column, kept inside the chart's width. */
  protected readonly tipX = computed(() => {
    const x = this.hover() >= 0 ? this.centerX(this.hover()) : 0;
    return Math.min(Math.max(x, 64), this.width() - 64);
  });
  protected readonly tipY = computed(() => (this.hover() >= 0 ? this.topOf(this.hover()) : 0));

  protected onMove(event: PointerEvent): void {
    const box = (event.currentTarget as SVGElement).getBoundingClientRect();
    const x = event.clientX - box.left - this.left();
    const i = Math.floor(x / this.step());
    this.hover.set(i >= 0 && i < this.config().categories.length ? i : -1);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const host = this.host.nativeElement;
    const measure = () => {
      const w = Math.round(host.clientWidth);
      if (w !== this.width()) this.zone.run(() => this.width.set(w));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let io: IntersectionObserver | undefined;
    let frame = 0;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      this.shown.set(true);
      this.progress.set(1);
      this.elapsed.set(Infinity);
    } else {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            // Next frame, so the starting state is painted before it animates.
            requestAnimationFrame((start) => {
              this.zone.run(() => this.shown.set(true));
              const tick = (now: number) => {
                const t = Math.min((now - start) / 1100, 1);
                // Ease out: fast at first, settling on the final figure.
                this.zone.run(() => {
                  this.progress.set(1 - Math.pow(1 - t, 3));
                  this.elapsed.set(t < 1 ? now - start : Infinity);
                });
                if (t < 1) frame = requestAnimationFrame(tick);
              };
              frame = requestAnimationFrame(tick);
            });
          }
        },
        { threshold: 0.3 },
      );
      io.observe(host);
    }
    this.destroyRef.onDestroy(() => {
      ro.disconnect();
      io?.disconnect();
      cancelAnimationFrame(frame);
    });
  }
}

/**
 * Short month names in the visitor's language, capitalised, for months given as 0–11.
 * Lingala, Kikongo and Tshiluba use French dates.
 */
export function monthLabels(lang: string, months: number[]): string[] {
  const locale = ['ln', 'kg', 'ts'].includes(lang) ? 'fr' : lang;
  let fmt: Intl.DateTimeFormat;
  try {
    fmt = new Intl.DateTimeFormat([locale, 'fr'], { month: 'short' });
  } catch {
    fmt = new Intl.DateTimeFormat('fr', { month: 'short' });
  }
  return months.map((m) => {
    const name = fmt.format(new Date(2025, m, 15));
    return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  });
}

/** The six months the sample figures cover: September to February. */
export const LAST_SIX_MONTHS = [8, 9, 10, 11, 0, 1];

/** A column from (x, y) of width w and height h, with its top corners rounded by r. */
function barPath(x: number, y: number, w: number, h: number, r: number): string {
  const f = (n: number) => n.toFixed(2);
  if (r <= 0) return `M${f(x)} ${f(y)} h${f(w)} v${f(h)} h${f(-w)} Z`;
  return (
    `M${f(x)} ${f(y + h)} V${f(y + r)} Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)} ` +
    `H${f(x + w - r)} Q${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)} V${f(y + h)} Z`
  );
}

/** A rounded step (1, 2, 2.5 or 5 times a power of ten) close to `raw`. */
function niceStep(raw: number): number {
  if (raw <= 0) return 1;
  const power = Math.pow(10, Math.floor(Math.log10(raw)));
  const unit = raw / power;
  const nice = unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10;
  return nice * power;
}
