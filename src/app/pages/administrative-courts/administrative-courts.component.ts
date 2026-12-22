import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { SeoService } from '../../services/seo.service';
import { I18nPipe } from '../../i18n/i18n.pipe';
import { FooterComponent } from '../../components/footer/footer.component';
import { I18nService } from '../../i18n/i18n.service';
import { CourtsMapComponent } from './map/courts-map.component';
import { DRC_PROVINCE_NAMES } from './map/drc-provinces.names';

const ARTICLE_NUMBERS = [60, 61, 62, 63, 64, 65, 66, 67, 68] as const;

@Component({
  selector: 'app-administrative-courts',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [I18nPipe, FooterComponent, CourtsMapComponent],
  template: `
    <div class="page-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-overlay">
          <div class="container">
            <h1 class="hero-title" [innerHTML]="'administrativeCourts.hero.title' | i18n"></h1>
            <p class="hero-body">{{ 'administrativeCourts.hero.body' | i18n }}</p>
          </div>
        </div>
      </section>

      <!-- Intro Section -->
      <section class="intro-section">
        <div class="container">
          <div class="intro-box">
            <h2 class="intro-title">{{ 'administrativeCourts.intro.title' | i18n }}</h2>
            <p class="intro-subtitle">{{ 'administrativeCourts.intro.subtitle' | i18n }}</p>
          </div>
        </div>
      </section>

      <!-- Map: an administrative court of appeal in each province and in Kinshasa (art. 60) -->
      <section class="map-section" aria-labelledby="courts-map-title">
        <div class="container">
          <div class="map-grid">
            <div class="map-text">
              <h2 id="courts-map-title" class="map-title">{{ 'courtsMap.title' | i18n }}</h2>
              <p class="map-body">{{ 'courtsMap.body' | i18n }}</p>
              <ul class="map-legend">
                <li><span class="legend-dot legend-dot--home"></span>{{ 'courtsMap.legendHome' | i18n }}</li>
                <li><span class="legend-dot legend-dot--capital"></span>{{ 'courtsMap.legendCapital' | i18n }}</li>
              </ul>
              <p class="map-hint">{{ 'courtsMap.hint' | i18n }}</p>
              <details class="map-list">
                <summary>{{ 'courtsMap.listToggle' | i18n }}</summary>
                <ul>
                  @for (p of provinces(); track p.code) {
                    <li>
                      <button
                        type="button"
                        class="map-province"
                        [attr.aria-pressed]="pinnedCode() === p.code"
                        (mouseenter)="hoverCode.set(p.code)"
                        (mouseleave)="hoverCode.set(null)"
                        (focus)="hoverCode.set(p.code)"
                        (blur)="hoverCode.set(null)"
                        (click)="togglePin(p.code)"
                      >
                        <span class="map-province-name">{{ p.name }}</span>
                        <span class="map-province-capital">{{ p.code === 'CD-KN' ? ('courtsMap.tipHome' | i18n) : p.capital }}</span>
                      </button>
                    </li>
                  }
                </ul>
              </details>
              <p class="map-credit">
                {{ 'courtsMap.credit' | i18n }} ©
                <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>,
                <a href="https://www.geoboundaries.org" target="_blank" rel="noopener noreferrer">geoBoundaries</a> (ODbL)
              </p>
            </div>
            <app-courts-map [focus]="focusCode()"></app-courts-map>
          </div>
        </div>
      </section>

      <!-- Articles Section -->
      <section class="articles-section">
        <div class="container">
          @for (n of articleNumbers; track n) {
            <div class="article-card">
              <div class="article-number">{{ n }}</div>
              <div class="article-body">
                <h3 class="article-title">{{ 'administrativeCourts.articles.' + n + '.title' | i18n }}</h3>
                <p class="article-text" [innerHTML]="('administrativeCourts.articles.' + n + '.body' | i18n).replace(/\\n/g, '<br>')"></p>
              </div>
            </div>
          }
        </div>
      </section>

      <app-footer></app-footer>
    </div>
  `,
  styles: [`
    .page-container {
      min-height: 100vh;
    }

    /* Hero */
    .hero-section {
      position: relative;
      height: 380px;
      background: var(--banner-overlay),
                  url('https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_1920,q_auto,f_auto/v1772545434/BATIMENT_2.jpg_rvmjqd.jpg') center/cover;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .hero-overlay {
      position: relative;
      z-index: 1;
      width: 100%;
      text-align: center;
    }

    .container {
      max-width: 1100px;
      margin: 0 auto;
      padding: 0 24px;
    }

    .hero-title {
      font-size: 2.75rem;
      font-weight: 700;
      color: white;
      line-height: 1.25;
      margin: 0 0 16px;
      text-shadow: 2px 2px 8px rgba(0,0,0,0.5);
    }

    .hero-body {
      font-size: 1.05rem;
      color: rgba(255,255,255,0.85);
      max-width: 700px;
      margin: 0 auto;
      line-height: 1.7;
    }

    /* Intro */
    .intro-section {
      background: #f4f6f8;
      padding: 60px 0 40px;
    }

    .intro-box {
      background: white;
      padding: 40px 60px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
      border-left: 5px solid #2a9fd4;
    }

    .intro-title {
      font-size: 1.4rem;
      font-weight: 700;
      color: var(--accent-text);
      margin: 0 0 10px;
    }

    .intro-subtitle {
      font-size: 1rem;
      color: #555;
      margin: 0;
      line-height: 1.6;
    }

    /* Map */
    .map-section {
      background: #f4f6f8;
      padding: 48px 0 8px;
    }
    .map-grid {
      display: grid;
      grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
      gap: 40px;
      align-items: center;
    }
    .map-title {
      font-size: clamp(1.4rem, 1.1rem + 0.9vw, 1.9rem);
      font-weight: 700;
      line-height: 1.25;
      color: var(--section-title-color);
      margin: 0 0 14px;
    }
    .map-body { margin: 0 0 18px; color: #4b5563; line-height: 1.7; }
    .map-legend { list-style: none; padding: 0; margin: 0 0 12px; display: flex; flex-wrap: wrap; gap: 8px 22px; font-size: 0.9rem; }
    .map-legend li { display: flex; align-items: center; gap: 8px; }
    .legend-dot { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
    .legend-dot--home { background: #ce1021; box-shadow: 0 0 0 3px rgba(226, 181, 78, 0.55); }
    .legend-dot--capital { background: #1a2942; }
    .map-hint { margin: 0 0 18px; font-size: 0.85rem; color: var(--muted-text); }
    .map-list { border: var(--card-border); border-radius: var(--card-radius); background: #fff; padding: 0 20px; }
    .map-list summary { cursor: pointer; padding: 14px 0; font-weight: 600; color: var(--accent-text); }
    .map-list summary:focus-visible { outline: 3px solid var(--btn-outline); outline-offset: 4px; border-radius: 4px; }
    .map-list ul { list-style: none; padding: 0 0 10px; margin: 0; columns: 2; column-gap: 20px; font-size: 0.88rem; }
    .map-list li { break-inside: avoid; }
    .map-province {
      display: flex; flex-direction: column; align-items: flex-start; width: 100%;
      min-height: 32px; padding: 4px 8px; margin: 0 -8px;
      border: 0; border-radius: var(--radius-sm); background: transparent;
      font: inherit; color: inherit; text-align: left; cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .map-province-name { font-weight: 600; }
    .map-province-capital { font-size: 0.8rem; color: var(--muted-text); }
    .map-province:hover, .map-province:focus-visible { background: rgba(20, 111, 163, 0.08); color: var(--accent-text); }
    .map-province:focus-visible { outline: 2px solid var(--btn-outline); outline-offset: 1px; }
    .map-province[aria-pressed="true"] { background: rgba(20, 111, 163, 0.14); color: var(--accent-text); }
    .map-credit { margin: 14px 0 0; font-size: 0.75rem; color: var(--muted-text); }
    .map-credit a { color: inherit; text-decoration: underline; }
    @media (max-width: 900px) {
      .map-grid { grid-template-columns: 1fr; gap: 24px; }
    }
    @media (max-width: 480px) {
      .map-list ul { columns: 1; }
    }
    @media (max-width: 767px) {
      .map-province { min-height: 44px; justify-content: center; }
    }

    /* Articles */
    .articles-section {
      background: #f4f6f8;
      padding: 40px 0 80px;
    }

    .article-card {
      display: flex;
      gap: 28px;
      align-items: flex-start;
      background: white;
      padding: 36px 48px;
      margin-bottom: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.07);
      border-radius: var(--radius-sm);
      transition: box-shadow 0.2s;
    }

    .article-card:hover {
      box-shadow: 0 4px 16px rgba(0,0,0,0.12);
    }

    .article-number {
      flex-shrink: 0;
      width: 48px;
      height: 48px;
      background: #146fa3;
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.85rem;
      font-weight: 700;
      margin-top: 2px;
    }

    .article-body {
      flex: 1;
    }

    .article-title {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--accent-text);
      margin: 0 0 12px;
    }

    .article-text {
      font-size: 0.97rem;
      color: #444;
      line-height: 1.85;
      margin: 0;
      text-align: justify;
    }

    @media (max-width: 768px) {
      .hero-title { font-size: 1.8rem; }
      .intro-box { padding: 28px 24px; }
      .article-card { padding: 24px 20px; }
    }

    /* Dark Mode */
    :host-context([data-theme="dark"]) .intro-section { background: #1a2332; }
    :host-context([data-theme="dark"]) .intro-box { background: #243447; border-left-color: #4fc3f7; box-shadow: 0 4px 12px rgba(0,0,0,0.3); }
    :host-context([data-theme="dark"]) .intro-subtitle { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .articles-section { background: #1a2332; }
    :host-context([data-theme="dark"]) .article-card { background: #243447; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
    :host-context([data-theme="dark"]) .article-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.5); }
    :host-context([data-theme="dark"]) .article-text { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .map-section { background: #1a2332; }
    :host-context([data-theme="dark"]) .map-body { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .map-list { background: #243447; }
    :host-context([data-theme="dark"]) .legend-dot--capital { background: #e4eaf0; }
    :host-context([data-theme="dark"]) .map-province:hover,
    :host-context([data-theme="dark"]) .map-province:focus-visible { background: rgba(79, 195, 247, 0.1); }
    :host-context([data-theme="dark"]) .map-province[aria-pressed="true"] { background: rgba(79, 195, 247, 0.18); }
      /* ── Shared page banner (variables live in styles.css): same height, title size and left alignment on laptops ── */
      @media (min-width: 992px) {
        .hero-section { height: auto; min-height: var(--banner-min-height); display: flex; align-items: center; }
        .hero-title { font-size: var(--banner-title-size); text-align: left; }
        .hero-section * { text-align: left; }
        .hero-section .hero-overlay { width: 100%; }
        .hero-section p { margin-left: 0; margin-right: 0; }
      }
      /* ── Shared section titles and spacing (variables live in styles.css) ── */
      .intro-section {
        padding-top: var(--section-space);
      }
      .articles-section {
        padding-bottom: var(--section-space);
      }

      /* ── Shared card look (variables live in styles.css) ── */
      .article-card, .intro-box { border-radius: var(--card-radius) !important; border: var(--card-border); box-shadow: var(--card-shadow); }
      .article-card, .intro-box { padding: var(--card-padding-lg); }
      .intro-box { border-left: 5px solid #2a9fd4; }
      .article-card:hover { box-shadow: var(--card-shadow-hover); }


  `]
})
export class AdministrativeCourtsComponent {
  readonly articleNumbers = ARTICLE_NUMBERS;
  private readonly i18n = inject(I18nService);

  /** Provinces sorted for the visitor's language (names stay in French, as on official maps). */
  readonly provinces = computed(() => {
    const lang = this.i18n.activeLang();
    const locale = ['ln', 'kg', 'ts'].includes(lang) ? 'fr' : lang;
    return [...DRC_PROVINCE_NAMES].sort((a, b) => a.name.localeCompare(b.name, locale));
  });

  /** A province from the list shown on the map: the one under the pointer/focus, else the one clicked. */
  readonly hoverCode = signal<string | null>(null);
  readonly pinnedCode = signal<string | null>(null);
  readonly focusCode = computed(() => this.hoverCode() ?? this.pinnedCode());

  togglePin(code: string): void {
    const pinning = this.pinnedCode() !== code;
    this.pinnedCode.set(pinning ? code : null);
    // Touch screens never send mouseleave, so a second tap must release the hover too.
    if (!pinning) this.hoverCode.set(null);
    const map = document.querySelector('app-courts-map');
    if (pinning && map && window.matchMedia('(max-width: 900px)').matches) {
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      map.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
    }
  }

  constructor() {
    inject(SeoService).updateMetadata({
      title: 'Administrative Courts | State Council DRC',
      description: 'Organization, composition and functioning of administrative courts — Articles 49 to 59, Organic Law No. 13/011-B of April 11, 2013.'
    });
  }
}
