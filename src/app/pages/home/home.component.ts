import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { I18nPipe } from '../../i18n/i18n.pipe';
import { I18nService } from '../../i18n/i18n.service';
import { LAST_SIX_MONTHS, SvgChartComponent, monthLabels, type ChartConfig } from '../../components/svg-chart/svg-chart.component';
import { FooterComponent } from '../../components/footer/footer.component';
import { JusticeBalanceComponent } from '../../components/justice-balance/justice-balance.component';

interface HeroSlide {
  id: number;
  titleKey: string;
  subtitleKey: string;
  descriptionKey: string;
  buttonKey: string;
  image: string;
}
interface PresidentSlide {
  id: number;
  titleKey: string;
  image: string;
  paragraphKeys: string[];
}


@Component({
  selector: 'app-home',
  imports: [CommonModule, I18nPipe, FooterComponent, RouterLink, JusticeBalanceComponent, SvgChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- CUSTOM CURSOR -->
    <div class="page-wrap">
      <!-- ═══ HERO ═══ -->
      <section class="hero">
        <div
          class="hero-bg hero-bg-prev"
          [class.fade-out]="isSlideTransitioning()"
          [style.background-image]="responsiveHeroBg(heroSlides[prevHeroSlide()].image)"
        ></div>
        <div
          class="hero-bg hero-bg-current"
          [style.background-image]="responsiveHeroBg(heroSlides[currentSlide()].image)"
        ></div>
        <div class="hero-fog"></div>
        <div class="hero-body">
          <div class="container">
            <div class="hero-text">
              <div class="hero-tag" [attr.data-slide]="currentSlide()">
                {{ heroSlides[currentSlide()].subtitleKey | i18n }}
              </div>
              <h1 class="hero-h1" [attr.data-slide]="currentSlide()">
                {{ heroSlides[currentSlide()].titleKey | i18n }}
              </h1>
            </div>
          </div>
        </div>
        <div class="hero-nav">
          <div class="container">
            <div class="hero-controls">
              <button
                type="button"
                class="h-arr"
                [attr.aria-label]="'a11y.prevSlide' | i18n"
                (click)="prevSlide()"
                (mouseenter)="arrHover($event, true)"
                (mouseleave)="arrHover($event, false)"
              >
                <div class="arr-face arr-front">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
                  </svg>
                </div>
                <div class="arr-face arr-top"></div>
                <div class="arr-face arr-bottom"></div>
              </button>
              <div class="h-dots">
                @for (s of heroSlides; track s.id; let i = $index) {
                  <button type="button" class="h-dot" [class.on]="i === currentSlide()" [attr.aria-label]="'a11y.goToSlide' | i18n: { n: i + 1 }" [attr.aria-current]="i === currentSlide() ? 'true' : null" (click)="gotoSlide(i)">
                    <span class="hdot-bar"></span>
                    <span class="hdot-glow"></span>
                  </button>
                }
              </div>
              <button
                type="button"
                class="h-arr"
                [attr.aria-label]="'a11y.nextSlide' | i18n"
                (click)="nextSlide()"
                (mouseenter)="arrHover($event, true)"
                (mouseleave)="arrHover($event, false)"
              >
                <div class="arr-face arr-front">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" />
                  </svg>
                </div>
                <div class="arr-face arr-top"></div>
                <div class="arr-face arr-bottom"></div>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══ NEWSLETTER ═══ -->
      <section class="nl-section">
        <div class="container">
          <div class="nl-head">
            <div class="nl-line anim-line-c"></div>
            <h2 class="anim-up">{{ 'home.newsletter.title' | i18n }}</h2>
            <div class="nl-line anim-line-c"></div>
          </div>
          @if (newsState() === 'loading') {
            <div class="nl-skeletons" aria-busy="true" [attr.aria-label]="'home.newsletter.loading' | i18n">
              @for (n of [1, 2, 3, 4]; track n) {
                <div class="nl-skel-card" aria-hidden="true">
                  <div class="nl-skel-img"></div>
                  <div class="nl-skel-line"></div>
                  <div class="nl-skel-line short"></div>
                </div>
              }
            </div>
          } @else if (newsState() !== 'ready') {
            <div class="nl-message" role="status">
              <svg class="nl-message-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 5h13a2 2 0 0 1 2 2v11a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2V5z" />
                <path d="M8 9h7M8 13h7M8 17h4" />
              </svg>
              <p>{{ (newsState() === 'error' ? 'home.newsletter.unavailable' : 'home.newsletter.empty') | i18n }}</p>
              @if (newsState() === 'error') {
                <button type="button" class="nl-retry" (click)="retryNews()">{{ 'home.newsletter.retry' | i18n }}</button>
              }
            </div>
          } @else {
          <div class="ticker-controls ticker-controls--news">
            <button type="button" class="ticker-toggle" [class.is-paused]="tickersPaused()" (click)="toggleTickers()" [attr.aria-pressed]="tickersPaused()" [attr.aria-label]="(tickersPaused() ? 'home.ticker.play' : 'home.ticker.pause') | i18n" [attr.title]="(tickersPaused() ? 'home.ticker.play' : 'home.ticker.pause') | i18n">
              <svg class="tt-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path class="tt-a" d="M6 5L10 5L10 19L6 19Z" />
                <path class="tt-b" d="M14 5L18 5L18 19L14 19Z" />
                <path class="tt-play" d="M8 5L19 12L8 19Z" />
              </svg>
            </button>
          </div>
          <div class="nl-grid" [class.is-paused]="tickersPaused()">
            <div class="nl-track">
              @for (post of newsletterPosts(); track post.id) {
                <a
                  class="nl-card"
                  [routerLink]="['/news', post.id]"
                >
                  <div class="nl-img-wrap img-zoom">
                    <img [src]="post.image" [alt]="post.title" loading="lazy" />
                    <div class="img-sheen"></div>
                    <span class="nl-chip" [attr.data-cat]="post.categoryGroup ?? null">
                      <span class="nl-chip-dot" aria-hidden="true"></span>
                      @if (post.categoryKey) { {{ post.categoryKey | i18n }} } @else { {{ post.category }} }
                    </span>
                  </div>
                  <div class="nl-body">
                    @if (post.date) {
                      <span class="nl-date">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>
                        {{ post.date }}
                      </span>
                    }
                    <h3>{{ post.title }}</h3>
                    <span class="nl-link">
                      {{ 'home.newsletter.readMore' | i18n }}
                      <span class="nl-arr" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                      </span>
                    </span>
                  </div>
                </a>
              }
              @for (post of newsletterPosts(); track post.id + '-clone') {
                <a
                  class="nl-card"
                  [routerLink]="['/news', post.id]"
                  aria-hidden="true"
                  tabindex="-1"
                >
                  <div class="nl-img-wrap img-zoom">
                    <img [src]="post.image" [alt]="''" loading="lazy" />
                    <div class="img-sheen"></div>
                    <span class="nl-chip" [attr.data-cat]="post.categoryGroup ?? null">
                      <span class="nl-chip-dot" aria-hidden="true"></span>
                      @if (post.categoryKey) { {{ post.categoryKey | i18n }} } @else { {{ post.category }} }
                    </span>
                  </div>
                  <div class="nl-body">
                    @if (post.date) {
                      <span class="nl-date">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>
                        {{ post.date }}
                      </span>
                    }
                    <h3>{{ post.title }}</h3>
                    <span class="nl-link" aria-hidden="true">
                      {{ 'home.newsletter.readMore' | i18n }}
                      <span class="nl-arr" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                      </span>
                    </span>
                  </div>
                </a>
              }
            </div>
          </div>
          }
          <div class="nl-action">
            <a
              routerLink="/news"
              class="nl-btn mag-btn"
              
              (click)="ripple($event)"
            >
              <span>{{ 'home.newsletter.cta' | i18n }}</span>
            </a>
          </div>
        </div>
      </section>

      <!-- ═══ FEATURE IMAGE ═══ -->
      <section class="feature-img-section">
        <div class="container">
          <div #ceLayout class="ce-layout">
            <article class="ce-card" aria-labelledby="ce-card-title">
              <header class="ce-head">
                <div class="ce-eyebrow">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.6 7-6.2-3.8-6.2 3.8 1.6-7L2 9.5l7.1-.6z" /></svg>
                  {{ 'home.explainer.eyebrow' | i18n }}
                </div>
                <h2 id="ce-card-title" class="ce-title">{{ 'home.explainer.title' | i18n }}</h2>
                <p class="ce-subtitle">{{ 'home.explainer.subtitle' | i18n }}</p>
              </header>
              <div class="ce-stripe" aria-hidden="true"><span></span><span></span><span></span></div>

              <div class="ce-body">
                <section class="ce-def">
                  <div class="ce-def-text">
                    <div class="ce-label">{{ 'home.explainer.definitionLabel' | i18n }}</div>
                    <p>{{ 'home.explainer.definitionLead' | i18n }}<strong>{{ 'home.explainer.definitionStrong' | i18n }}</strong>{{ 'home.explainer.definitionTail' | i18n }}</p>
                  </div>
                  <div class="ce-mission">
                    <div class="ce-mission-cap">{{ 'home.explainer.missionCaption' | i18n }}</div>
                    <span class="ce-pill ce-pill-a" (mouseenter)="balanceLean.set(1)" (mouseleave)="balanceLean.set(0)">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
                      {{ 'home.explainer.missionAdvise' | i18n }}
                    </span>
                    <span class="ce-pill ce-pill-b" (mouseenter)="balanceLean.set(-1)" (mouseleave)="balanceLean.set(0)">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4l6 6M11 7l6 6M8 10l6-6M14 16l6-6M12 12L4 20" /></svg>
                      {{ 'home.explainer.missionJudge' | i18n }}
                    </span>
                  </div>
                </section>

                <ol class="ce-list">
                  <li class="ce-item ce-c1" (mouseenter)="balanceLean.set(1)" (mouseleave)="balanceLean.set(0)">
                    <div class="ce-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle pathLength="1" cx="5" cy="14.5" r="2.3" /><path pathLength="1" d="M1 22.5v-1a4 4 0 0 1 8 0v1" /><circle pathLength="1" cx="19" cy="14.5" r="2.3" /><path pathLength="1" d="M15 22.5v-1a4 4 0 0 1 8 0v1" /><path pathLength="1" d="M2.5 1.5h6A1.5 1.5 0 0 1 10 3v2.5A1.5 1.5 0 0 1 8.5 7H6l-2 2V7h-1.5A1.5 1.5 0 0 1 1 5.5V3a1.5 1.5 0 0 1 1.5-1.5z" /><path pathLength="1" d="M15.5 3.5h6A1.5 1.5 0 0 1 23 5v2.5A1.5 1.5 0 0 1 21.5 9H20v2l-2-2h-2.5A1.5 1.5 0 0 1 14 7.5V5a1.5 1.5 0 0 1 1.5-1.5z" /></svg></div>
                    <div class="ce-text">
                      <h3>{{ 'home.explainer.items.1.title' | i18n }}</h3>
                      <p>{{ 'home.explainer.items.1.body' | i18n }}</p>
                    </div>
                    <div class="ce-num" aria-hidden="true">01</div>
                  </li>
                  <li class="ce-item ce-c2" (mouseenter)="balanceLean.set(-1)" (mouseleave)="balanceLean.set(0)">
                    <div class="ce-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M3 21h18" /><path pathLength="1" d="M4 10h16" /><path pathLength="1" d="M12 3l8 4H4z" /><path pathLength="1" d="M6 10v8M10 10v8M14 10v8M18 10v8" /></svg></div>
                    <div class="ce-text">
                      <h3>{{ 'home.explainer.items.2.title' | i18n }}</h3>
                      <p>{{ 'home.explainer.items.2.body' | i18n }}</p>
                    </div>
                    <div class="ce-num" aria-hidden="true">02</div>
                  </li>
                  <li class="ce-item ce-c3">
                    <div class="ce-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M12 3v18" /><path pathLength="1" d="M7 21h10" /><path pathLength="1" d="M5 7h14" /><path pathLength="1" d="M5 7l-3 7a3 3 0 0 0 6 0z" /><path pathLength="1" d="M19 7l-3 7a3 3 0 0 0 6 0z" /></svg></div>
                    <div class="ce-text">
                      <h3>{{ 'home.explainer.items.3.title' | i18n }}</h3>
                      <p>{{ 'home.explainer.items.3.body' | i18n }}</p>
                    </div>
                    <div class="ce-num" aria-hidden="true">03</div>
                  </li>
                  <li class="ce-item ce-c4">
                    <div class="ce-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle pathLength="1" cx="12" cy="7" r="3" /><path pathLength="1" d="M6 21v-2a6 6 0 0 1 12 0v2" /><circle pathLength="1" cx="4.5" cy="10" r="2" /><path pathLength="1" d="M1.5 19v-1a3.5 3.5 0 0 1 4-3.4" /><circle pathLength="1" cx="19.5" cy="10" r="2" /><path pathLength="1" d="M22.5 19v-1a3.5 3.5 0 0 0-4-3.4" /></svg></div>
                    <div class="ce-text">
                      <h3>{{ 'home.explainer.items.4.title' | i18n }}</h3>
                      <p>{{ 'home.explainer.items.4.body' | i18n }}</p>
                    </div>
                    <div class="ce-num" aria-hidden="true">04</div>
                  </li>
                </ol>
              </div>
            </article>

            <div class="ce-aside">
              <div class="ce-titleblock">
                <app-justice-balance [lean]="balanceLean()"></app-justice-balance>
                <div class="sec-head">
                  <div class="sec-line"></div>
                  <h2 class="sec-title">{{ 'home.explainer.aside.title' | i18n }}</h2>
                </div>
              </div>
              <p class="sec-sub">{{ 'home.explainer.aside.body' | i18n }}</p>
              <div class="ce-actions">
                <a routerLink="/presentation" class="nl-btn mag-btn ce-cta" (click)="ripple($event)">
                  <span>{{ 'home.explainer.aside.cta' | i18n }}</span>
                </a>
                <a
                  class="ce-download"
                  href="/fiches/conseil-d-etat-explique-simplement.pdf"
                  download="conseil-d-etat-explique-simplement.pdf"
                  type="application/pdf"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12" /><path d="M7 10l5 5 5-5" /><path d="M5 21h14" /></svg>
                  {{ 'home.explainer.aside.download' | i18n }}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══ WHAT WE OFFER ═══ -->
      <section class="offer-section">
        <div class="container">
          <div class="sec-head">
            <div class="sec-line anim-line"></div>
            <h2 class="sec-title anim-up">{{ 'home.offer.title' | i18n }}</h2>
          </div>
          <p class="sec-sub anim-up a-d1">{{ 'home.offer.subtitle' | i18n }}</p>
          <div #offerGrid class="offer-grid">
            <div class="o-card" style="--i:0">
              <span class="o-num" aria-hidden="true">01</span>
              <div class="o-card-header">
                <div class="o-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M12 2.8l7.5 3v5.6c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V5.8z" /><path class="oi-star" pathLength="1" d="M12 7.6l1.3 2.6 2.8.4-2 2 .5 2.8L12 14.1l-2.6 1.3.5-2.8-2-2 2.8-.4z" /></svg>
                </div>
                <h3>{{ 'home.offer.cards.1.title' | i18n }}</h3>
              </div>
              <p>{{ 'home.offer.cards.1.body' | i18n }}</p>
            </div>
            <div class="o-card" style="--i:1">
              <span class="o-num" aria-hidden="true">02</span>
              <div class="o-card-header">
                <div class="o-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M2.5 5.5c3-1.1 6.2-.8 9.5 1.2v13c-3.3-2-6.5-2.3-9.5-1.2z" /><path class="oi-page" pathLength="1" d="M21.5 5.5c-3-1.1-6.2-.8-9.5 1.2v13c3.3-2 6.5-2.3 9.5-1.2z" /></svg>
                </div>
                <h3>{{ 'home.offer.cards.2.title' | i18n }}</h3>
              </div>
              <p>{{ 'home.offer.cards.2.body' | i18n }}</p>
            </div>
            <div class="o-card" style="--i:2">
              <span class="o-num" aria-hidden="true">03</span>
              <div class="o-card-header">
                <div class="o-icon">
                  <svg class="oi-medal" viewBox="0 0 24 24" aria-hidden="true"><circle pathLength="1" cx="12" cy="9" r="5.5" /><circle pathLength="1" cx="12" cy="9" r="2.2" /><path pathLength="1" d="M8.6 13.3L7 21.5l5-2.6 5 2.6-1.6-8.2" /></svg>
                </div>
                <h3>{{ 'home.offer.cards.3.title' | i18n }}</h3>
              </div>
              <p>{{ 'home.offer.cards.3.body' | i18n }}</p>
            </div>
            <div class="o-card" style="--i:3">
              <span class="o-num" aria-hidden="true">04</span>
              <div class="o-card-header">
                <div class="o-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle pathLength="1" cx="12" cy="12" r="9" /><path pathLength="1" d="M3 12h18" /><path pathLength="1" d="M4.6 7.5h14.8M4.6 16.5h14.8" /><path class="oi-meridian" pathLength="1" d="M12 3c2.6 2.5 3.9 5.5 3.9 9s-1.3 6.5-3.9 9c-2.6-2.5-3.9-5.5-3.9-9S9.4 5.5 12 3z" /></svg>
                </div>
                <h3>{{ 'home.offer.cards.4.title' | i18n }}</h3>
              </div>
              <p>{{ 'home.offer.cards.4.body' | i18n }}</p>
            </div>
          </div>
        </div>
      </section>
      <!-- ═══ EXPERTISE ═══ -->
      <section class="exp-section">
        <div class="exp-grid-bg"></div>
        <div class="exp-glow-orb exp-orb1"></div>
        <div class="exp-glow-orb exp-orb2"></div>
        <div class="container">
          <div class="sec-head center">
            <div class="sec-line-c anim-line-c"></div>
            <h2 class="sec-title anim-up">{{ 'home.expertise.title' | i18n }}</h2>
            <div class="sec-line-c anim-line-c"></div>
          </div>
          <p class="sec-sub center anim-up a-d1">{{ 'home.expertise.subtitle' | i18n }}</p>
          <div class="exp-grid">
            <a
              class="exp-card accent-civil"
              routerLink="/presentation/competences"
              style="--i:0"
            >
              <div class="exp-card-accent-bar"></div>
              <div class="exp-card-depth"></div>
              <div class="exp-icon-wrap">
                <div class="exp-icon float-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7.5" width="18" height="12.5" rx="2" /><path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2" /><path d="M3 12.5h18" /><path d="M10.5 12.5V14h3v-1.5" /></svg>
                  <div class="exp-icon-pulse"></div>
                </div>
                <h3>{{ 'home.expertise.areas.civil.title' | i18n }}</h3>
              </div>
              <p class="exp-desc">{{ 'home.expertise.areas.civil.desc' | i18n }}</p>
              <ul class="exp-list">
                <li>{{ 'home.expertise.areas.civil.items.1' | i18n }}</li>
                <li>{{ 'home.expertise.areas.civil.items.2' | i18n }}</li>
                <li>{{ 'home.expertise.areas.civil.items.3' | i18n }}</li>
              </ul>
              <span class="exp-cta"
                >{{ 'home.expertise.cta' | i18n }} <span class="cta-arr">→</span></span
              >
            </a>
            <a
              class="exp-card accent-family"
              routerLink="/presentation/competences"
              style="--i:1"
            >
              <div class="exp-card-accent-bar"></div>
              <div class="exp-card-depth"></div>
              <div class="exp-icon-wrap">
                <div class="exp-icon float-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="7.5" r="3" /><path d="M3.5 20v-1.5a5.5 5.5 0 0 1 11 0V20" /><circle cx="17" cy="10.5" r="2.2" /><path d="M14.8 20v-1a3.4 3.4 0 0 1 6.7 0v1" /></svg>
                  <div class="exp-icon-pulse"></div>
                </div>
                <h3>{{ 'home.expertise.areas.family.title' | i18n }}</h3>
              </div>
              <p class="exp-desc">{{ 'home.expertise.areas.family.desc' | i18n }}</p>
              <ul class="exp-list">
                <li>{{ 'home.expertise.areas.family.items.1' | i18n }}</li>
                <li>{{ 'home.expertise.areas.family.items.2' | i18n }}</li>
                <li>{{ 'home.expertise.areas.family.items.3' | i18n }}</li>
              </ul>
              <span class="exp-cta"
                >{{ 'home.expertise.cta' | i18n }} <span class="cta-arr">→</span></span
              >
            </a>
            <a
              class="exp-card accent-public"
              routerLink="/presentation/competences"
              style="--i:2"
            >
              <div class="exp-card-accent-bar"></div>
              <div class="exp-card-depth"></div>
              <div class="exp-icon-wrap">
                <div class="exp-icon float-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V3.5" /><path d="M5 4.5c3-1.6 5.5 1.6 8.5 0s5.5 0 5.5 0v8.5s-2.5-1.6-5.5 0-5.5-1.6-8.5 0" /></svg>
                  <div class="exp-icon-pulse"></div>
                </div>
                <h3>{{ 'home.expertise.areas.public.title' | i18n }}</h3>
              </div>
              <p class="exp-desc">{{ 'home.expertise.areas.public.desc' | i18n }}</p>
              <ul class="exp-list">
                <li>{{ 'home.expertise.areas.public.items.1' | i18n }}</li>
                <li>{{ 'home.expertise.areas.public.items.2' | i18n }}</li>
                <li>{{ 'home.expertise.areas.public.items.3' | i18n }}</li>
              </ul>
              <span class="exp-cta"
                >{{ 'home.expertise.cta' | i18n }} <span class="cta-arr">→</span></span
              >
            </a>
            <a
              class="exp-card accent-labor"
              routerLink="/presentation/competences"
              style="--i:3"
            >
              <div class="exp-card-accent-bar"></div>
              <div class="exp-card-depth"></div>
              <div class="exp-icon-wrap">
                <div class="exp-icon float-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="15" width="20" height="4" rx="1" /><path d="M4 15v-3a6 6 0 0 1 6-6" /><path d="M14 6a6 6 0 0 1 6 6v3" /><path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5" /></svg>
                  <div class="exp-icon-pulse"></div>
                </div>
                <h3>{{ 'home.expertise.areas.labor.title' | i18n }}</h3>
              </div>
              <p class="exp-desc">{{ 'home.expertise.areas.labor.desc' | i18n }}</p>
              <ul class="exp-list">
                <li>{{ 'home.expertise.areas.labor.items.1' | i18n }}</li>
                <li>{{ 'home.expertise.areas.labor.items.2' | i18n }}</li>
                <li>{{ 'home.expertise.areas.labor.items.3' | i18n }}</li>
              </ul>
              <span class="exp-cta"
                >{{ 'home.expertise.cta' | i18n }} <span class="cta-arr">→</span></span
              >
            </a>
            <a
              class="exp-card accent-criminal"
              routerLink="/presentation/competences"
              style="--i:4"
            >
              <div class="exp-card-accent-bar"></div>
              <div class="exp-card-depth"></div>
              <div class="exp-icon-wrap">
                <div class="exp-icon float-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2.5l8.5 8.5-3 3L10 5.5z" /><path d="M14.2 9.8L4 20" /><path d="M13 21h8" /></svg>
                  <div class="exp-icon-pulse"></div>
                </div>
                <h3>{{ 'home.expertise.areas.criminal.title' | i18n }}</h3>
              </div>
              <p class="exp-desc">{{ 'home.expertise.areas.criminal.desc' | i18n }}</p>
              <ul class="exp-list">
                <li>{{ 'home.expertise.areas.criminal.items.1' | i18n }}</li>
                <li>{{ 'home.expertise.areas.criminal.items.2' | i18n }}</li>
                <li>{{ 'home.expertise.areas.criminal.items.3' | i18n }}</li>
              </ul>
              <span class="exp-cta"
                >{{ 'home.expertise.cta' | i18n }} <span class="cta-arr">→</span></span
              >
            </a>
            <a
              class="exp-card accent-property"
              routerLink="/presentation/competences"
              style="--i:5"
            >
              <div class="exp-card-accent-bar"></div>
              <div class="exp-card-depth"></div>
              <div class="exp-icon-wrap">
                <div class="exp-icon float-icon">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11L12 4l8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5h4v5" /></svg>
                  <div class="exp-icon-pulse"></div>
                </div>
                <h3>{{ 'home.expertise.areas.property.title' | i18n }}</h3>
              </div>
              <p class="exp-desc">{{ 'home.expertise.areas.property.desc' | i18n }}</p>
              <ul class="exp-list">
                <li>{{ 'home.expertise.areas.property.items.1' | i18n }}</li>
                <li>{{ 'home.expertise.areas.property.items.2' | i18n }}</li>
                <li>{{ 'home.expertise.areas.property.items.3' | i18n }}</li>
              </ul>
              <span class="exp-cta"
                >{{ 'home.expertise.cta' | i18n }} <span class="cta-arr">→</span></span
              >
            </a>
          </div>
        </div>
      </section>

      <!-- ═══ PRESIDENT ═══ -->
      <section class="pres-section">
        <div class="pres-aurora pres-a1"></div>
        <div class="pres-aurora pres-a2"></div>
        <div class="container">
          <div class="pres-layout">
            <figure class="pres-media">
              <div class="pres-img-stage">
                <img
                  [src]="presSlides[currentPresSlide()].image"
                  [alt]="'home.president.imageAlt' | i18n"
                />
                <div class="pres-img-overlay"></div>
                <figcaption class="pres-caption">
                  <span class="pres-caption-bar" aria-hidden="true"></span>
                  <strong>{{ 'organization.chart.peopleFirstPresidentName' | i18n }}</strong>
                  <span>{{ 'organization.chart.roles.firstPresident' | i18n }}</span>
                </figcaption>
              </div>
            </figure>
            <div class="pres-content">
              <span class="pres-eyebrow">
                <span class="pres-eyebrow-dot" aria-hidden="true"></span>
                {{ 'organization.chart.roles.firstPresident' | i18n }}
              </span>
              @for (slide of [presSlides[currentPresSlide()]]; track slide.id) {
                <div class="pres-slide">
                  <h2 class="pres-title">{{ slide.titleKey | i18n }}</h2>
                  @for (p of slide.paragraphKeys; track p; let first = $first) {
                    <p class="pres-para" [class.pres-lead]="first">{{ p | i18n }}</p>
                  }
                </div>
              }
              <div class="pres-foot">
                <a class="pres-btn" routerLink="/presentation/premiere-presidente">
                  <span>{{ 'home.president.cta' | i18n }}</span>
                  <span class="pres-btn-arr" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                </a>
                <div class="pres-nav">
                  <button type="button" class="pres-arrow pres-prev" [attr.aria-label]="'a11y.prevSlide' | i18n" (click)="prevPresSlide()">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                  </button>
                  <div class="pres-dots">
                    @for (s of presSlides; track s.id; let i = $index) {
                      <button
                        type="button"
                        class="pres-dot"
                        [class.on]="i === currentPresSlide()"
                        [attr.aria-label]="'a11y.goToSlide' | i18n: { n: i + 1 }"
                        [attr.aria-current]="i === currentPresSlide() ? 'true' : null"
                        (click)="gotoPresSlide(i)"
                      >
                        <span class="pres-dot-fill"></span>
                      </button>
                    }
                  </div>
                  <button type="button" class="pres-arrow pres-next" [attr.aria-label]="'a11y.nextSlide' | i18n" (click)="nextPresSlide(true)">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                  </button>
                  <span class="pres-count" aria-hidden="true">
                    <b>{{ currentPresSlide() + 1 }}</b> / {{ presSlides.length }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══ QUICK LINKS ═══ -->
      <section class="ql-section">
        <div class="container">
          <div class="ticker-controls">
            <button type="button" class="ticker-toggle" [class.is-paused]="tickersPaused()" (click)="toggleTickers()" [attr.aria-pressed]="tickersPaused()" [attr.aria-label]="(tickersPaused() ? 'home.ticker.play' : 'home.ticker.pause') | i18n" [attr.title]="(tickersPaused() ? 'home.ticker.play' : 'home.ticker.pause') | i18n">
              <svg class="tt-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path class="tt-a" d="M6 5L10 5L10 19L6 19Z" />
                <path class="tt-b" d="M14 5L18 5L18 19L14 19Z" />
                <path class="tt-play" d="M8 5L19 12L8 19Z" />
              </svg>
            </button>
          </div>
          <div class="quick-links-marquee" [class.is-paused]="tickersPaused()">
            <div class="quick-links-container">
              <a class="quick-link-item glass-card" routerLink="/news">
                <div class="quick-link-icon non-border">
                  <img
                    src="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_pad,b_auto:predominant,w_160,h_160,q_auto,f_auto/v1774366565/news_dmugrc.jpg"
                    [alt]="'home.quickLinks.items.report.alt' | i18n"
                  />
                </div>
                <div class="quick-link-content">
                  <h3>{{ 'home.quickLinks.items.news.title' | i18n }}</h3>
                  <p>{{ 'home.quickLinks.items.news.body' | i18n }}</p>
                  <span class="ql-go">{{ 'home.quickLinks.items.news.action' | i18n }}<span class="ql-go-arr" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg></span></span>
                </div>
              </a>

              <a class="quick-link-item glass-card" routerLink="/audiences">
                <div class="quick-link-icon non-border">
                  <img
                    src="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_fill,g_auto,w_160,h_160,q_auto,f_auto/v1774365470/extraits_de_roles_jtffkz.jpg"
                    [alt]="'home.quickLinks.items.excerpts.alt' | i18n"
                  />
                </div>
                <div class="quick-link-content">
                  <h3>{{ 'home.quickLinks.items.excerpts.title' | i18n }}</h3>
                  <p>{{ 'home.quickLinks.items.excerpts.body' | i18n }}</p>
                  <span class="ql-go">{{ 'home.quickLinks.items.excerpts.action' | i18n }}<span class="ql-go-arr" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg></span></span>
                </div>
              </a>

              <a class="quick-link-item glass-card" routerLink="/steps" [queryParams]="{ tab: 'report' }">
                <div class="quick-link-icon non-border">
                  <img
                    src="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_fill,g_auto,w_160,h_160,q_auto,f_auto/v1774366744/signalement_cfkcii.jpg"
                    [alt]="'home.quickLinks.items.report.alt' | i18n"
                  />
                </div>
                <div class="quick-link-content">
                  <h3>{{ 'home.quickLinks.items.report.title' | i18n }}</h3>
                  <p>{{ 'home.quickLinks.items.report.body' | i18n }}</p>
                  <span class="ql-go">{{ 'home.quickLinks.items.report.action' | i18n }}<span class="ql-go-arr" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg></span></span>
                </div>
              </a>

              <a class="quick-link-item glass-card" routerLink="/steps" [queryParams]="{ tab: 'appointment' }">
                <div class="quick-link-icon non-border">
                  <img
                    src="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_fill,g_auto,w_160,h_160,q_auto,f_auto/v1774367046/prendre_rendez_vous_q1twgk.jpg"
                    [alt]="'home.quickLinks.items.appointment.alt' | i18n"
                  />
                </div>
                <div class="quick-link-content">
                  <h3>{{ 'home.quickLinks.items.appointment.title' | i18n }}</h3>
                  <p>{{ 'home.quickLinks.items.appointment.body' | i18n }}</p>
                  <span class="ql-go">{{ 'home.quickLinks.items.appointment.action' | i18n }}<span class="ql-go-arr" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg></span></span>
                </div>
              </a>

              <a class="quick-link-item glass-card" routerLink="/news" aria-hidden="true" tabindex="-1">
                <div class="quick-link-icon non-border">
                  <img
                    src="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_pad,b_auto:predominant,w_160,h_160,q_auto,f_auto/v1774366565/news_dmugrc.jpg"
                    [alt]="''"
                  />
                </div>
                <div class="quick-link-content">
                  <h3>{{ 'home.quickLinks.items.news.title' | i18n }}</h3>
                  <p>{{ 'home.quickLinks.items.news.body' | i18n }}</p>
                  <span class="ql-go">{{ 'home.quickLinks.items.news.action' | i18n }}<span class="ql-go-arr" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg></span></span>
                </div>
              </a>

              <a class="quick-link-item glass-card" routerLink="/audiences" aria-hidden="true" tabindex="-1">
                <div class="quick-link-icon non-border">
                  <img
                    src="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_fill,g_auto,w_160,h_160,q_auto,f_auto/v1774365470/extraits_de_roles_jtffkz.jpg"
                    [alt]="''"
                  />
                </div>
                <div class="quick-link-content">
                  <h3>{{ 'home.quickLinks.items.excerpts.title' | i18n }}</h3>
                  <p>{{ 'home.quickLinks.items.excerpts.body' | i18n }}</p>
                  <span class="ql-go">{{ 'home.quickLinks.items.excerpts.action' | i18n }}<span class="ql-go-arr" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg></span></span>
                </div>
              </a>

              <a class="quick-link-item glass-card" routerLink="/steps" [queryParams]="{ tab: 'report' }" aria-hidden="true" tabindex="-1">
                <div class="quick-link-icon non-border">
                  <img
                    src="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_fill,g_auto,w_160,h_160,q_auto,f_auto/v1774366744/signalement_cfkcii.jpg"
                    [alt]="''"
                  />
                </div>
                <div class="quick-link-content">
                  <h3>{{ 'home.quickLinks.items.report.title' | i18n }}</h3>
                  <p>{{ 'home.quickLinks.items.report.body' | i18n }}</p>
                  <span class="ql-go">{{ 'home.quickLinks.items.report.action' | i18n }}<span class="ql-go-arr" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg></span></span>
                </div>
              </a>

              <a class="quick-link-item glass-card" routerLink="/steps" [queryParams]="{ tab: 'appointment' }" aria-hidden="true" tabindex="-1">
                <div class="quick-link-icon non-border">
                  <img
                    src="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_fill,g_auto,w_160,h_160,q_auto,f_auto/v1774367046/prendre_rendez_vous_q1twgk.jpg"
                    [alt]="''"
                  />
                </div>
                <div class="quick-link-content">
                  <h3>{{ 'home.quickLinks.items.appointment.title' | i18n }}</h3>
                  <p>{{ 'home.quickLinks.items.appointment.body' | i18n }}</p>
                  <span class="ql-go">{{ 'home.quickLinks.items.appointment.action' | i18n }}<span class="ql-go-arr" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg></span></span>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- ═══ KEY FACTS ═══ -->
      <section class="kf-section">
        <div class="kf-bg-aura"></div>
        <div class="container">
          <div class="sec-head">
            <div class="sec-line anim-line"></div>
            <h2 class="sec-title anim-up">{{ 'home.keyFacts.title' | i18n }}</h2>
          </div>
          <p class="sec-sub anim-up a-d1">{{ 'home.keyFacts.subtitle' | i18n }}</p>
          <div class="kf-grid">
            <div
              class="kf-card"
              style="--i:0"
              
            >
              
              
              <div class="kf-meta">
                <h3>{{ 'home.keyFacts.cards.volume.title' | i18n }}</h3>
                <span class="card-chip">{{ 'home.keyFacts.cards.volume.note' | i18n }}</span>
              </div>
              <app-svg-chart
                class="kf-chart"
                [config]="volumeChart()"
                [height]="220"
                role="figure"
                [attr.aria-label]="'home.keyFacts.cards.volume.aria' | i18n"
              ></app-svg-chart>
            </div>
            <div
              class="kf-card"
              style="--i:1"
              
            >
              
              
              <div class="kf-meta">
                <h3>{{ 'home.keyFacts.cards.processing.title' | i18n }}</h3>
                <span class="card-chip">{{ 'home.keyFacts.cards.processing.note' | i18n }}</span>
              </div>
              <app-svg-chart
                class="kf-chart"
                [config]="processingChart()"
                [height]="220"
                role="figure"
                [attr.aria-label]="'home.keyFacts.cards.processing.aria' | i18n"
              ></app-svg-chart>
            </div>
            <div
              class="kf-card"
              style="--i:2"
              
            >
              
              
              <div class="kf-meta">
                <h3>{{ 'home.keyFacts.cards.decisions.title' | i18n }}</h3>
                <span class="card-chip">{{ 'home.keyFacts.cards.decisions.note' | i18n }}</span>
              </div>
              <app-svg-chart
                class="kf-chart"
                [config]="decisionsChart()"
                [height]="230"
                role="figure"
                [attr.aria-label]="'home.keyFacts.cards.decisions.aria' | i18n"
              ></app-svg-chart>
            </div>
          </div>
        </div>
      </section>

      <app-footer></app-footer>
    </div>
  `,
  styles: [
    `
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 20px;
      }

      /* ━━━━━━━━━━━━━━ KEYFRAMES ━━━━━━━━━━━━━━ */
      @keyframes labelPulse {
        0%,
        100% {
          opacity: 0.6;
        }
        50% {
          opacity: 1;
        }
      }
      @keyframes heroTagIn {
        from {
          opacity: 0;
          transform: translateY(20px) rotateX(40deg);
        }
        to {
          opacity: 1;
          transform: translateY(0) rotateX(0);
        }
      }
      @keyframes heroH1In {
        from {
          opacity: 0;
          transform: translateY(30px) rotateX(30deg) scale(0.96);
        }
        to {
          opacity: 1;
          transform: translateY(0) rotateX(0) scale(1);
        }
      }
      @keyframes shimmerSweep {
        from {
          transform: translateX(-120%) skewX(-20deg);
        }
        to {
          transform: translateX(220%) skewX(-20deg);
        }
      }
      @keyframes cardIn {
        from {
          opacity: 0;
          transform: translateY(40px) rotateX(20deg) scale(0.94);
        }
        to {
          opacity: 1;
          transform: translateY(0) rotateX(0) scale(1);
        }
      }
      @keyframes lineExpand {
        from {
          width: 0;
          opacity: 0;
        }
        to {
          width: 60px;
          opacity: 1;
        }
      }
      @keyframes lineCExpand {
        from {
          width: 0;
          opacity: 0;
        }
        to {
          width: 160px;
          opacity: 1;
        }
      }
      @keyframes upFade {
        from {
          opacity: 0;
          transform: translateY(28px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes pulseRing {
        0% {
          transform: scale(1);
          opacity: 0.7;
        }
        100% {
          transform: scale(2.2);
          opacity: 0;
        }
      }
      @keyframes iconIconBob {
        0%,
        100% {
          transform: translateY(0) rotateY(0);
        }
        50% {
          transform: translateY(-6px) rotateY(12deg);
        }
      }
      @keyframes auroraShift {
        0%,
        100% {
          transform: translate(0, 0) scale(1);
        }
        50% {
          transform: translate(40px, -30px) scale(1.1);
        }
      }
      @keyframes presImgIn {
        from {
          opacity: 0;
          transform: translateX(-40px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      @keyframes presContentIn {
        from {
          opacity: 0;
          transform: translateX(60px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      @keyframes gridMove {
        from {
          background-position: 0 0;
        }
        to {
          background-position: 60px 60px;
        }
      }
      @keyframes arrPress {
        0% {
          transform: translateZ(0) rotateX(0);
        }
        50% {
          transform: translateZ(-4px) rotateX(8deg);
        }
        100% {
          transform: translateZ(0) rotateX(0);
        }
      }

      /* ━━━━━━━━━━━━━━ LOADER ━━━━━━━━━━━━━━ */
      /* ━━━━━━━━━━━━━━ HERO ━━━━━━━━━━━━━━ */
      .hero {
        position: relative;
        height: 600px;
        overflow: hidden;
        perspective: 800px;
      }
      .hero-bg {
        position: absolute;
        inset: -5%;
        background-size: cover;
        background-position: center;
        transition: opacity 0.9s ease;
        transform: translateZ(-40px) scale(1.1);
        z-index: 0;
        will-change: opacity;
      }
      .hero-bg-prev {
        opacity: 1;
      }
      .hero-bg-prev.fade-out {
        opacity: 0;
      }
      .hero-bg-current {
        opacity: 1;
      }
      .hero-fog {
        position: absolute;
        inset: 0;
        background: linear-gradient(
          90deg,
          rgba(0, 0, 0, 0.7) 0%,
          rgba(0, 0, 0, 0.45) 55%,
          rgba(0, 0, 0, 0.2) 100%
        );
        z-index: 1;
      }
      .hero-body {
        position: relative;
        z-index: 3;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        padding-left: 370px;
      }
      .hero-body .container {
        display: flex;
        justify-content: flex-start;
        margin: 0;
        padding: 0;
        max-width: none;
      }
      .hero-text {
        max-width: 660px;
        color: #fff;
        perspective: 600px;
        text-align: left;
      }
      .hero-tag {
        /* Readable on any photo: white text on a dark see-through pill */
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 14px 6px 12px;
        border-radius: 999px;
        background: rgba(8, 14, 26, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.18);
        -webkit-backdrop-filter: blur(6px);
        backdrop-filter: blur(6px);
        font-size: 0.8rem;
        font-weight: 600;
        letter-spacing: 0.6px;
        text-transform: none;
        color: #ffffff;
        margin-bottom: 18px;
        animation: heroTagIn 0.7s cubic-bezier(0.23, 1, 0.32, 1) 0.2s both;
      }
      .hero-tag::before {
        content: '';
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #4fc3f7;
        flex-shrink: 0;
      }
      .hero-h1 {
        font-size: 2.9rem;
        font-weight: 700;
        line-height: 1.12;
        margin-bottom: 28px;
        text-transform: none;
        color: #fff;
        animation: heroH1In 0.8s cubic-bezier(0.23, 1, 0.32, 1) 0.4s both;
        text-shadow: 0 4px 30px rgba(0, 0, 0, 0.4);
      }

      .hbtn {
        position: relative;
        padding: 17px 44px;
        font-size: 0.95rem;
        font-weight: 700;
        cursor: pointer;
        overflow: hidden;
        transform-style: preserve-3d;
        transition: transform 0.25s cubic-bezier(0.23, 1, 0.32, 1);
      }
      .hbtn span {
        position: relative;
        z-index: 2;
      }
      .hbtn-side {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 5px;
        transform: translateY(100%) translateZ(-5px);
        transition: opacity 0.3s ease;
      }
      .hbtn.primary {
        background: #c82333;
        color: #fff;
        border: none;
        box-shadow:
          0 6px 0 #8b1020,
          0 12px 30px rgba(200, 35, 51, 0.4);
      }
      .hbtn.primary .hbtn-side {
        background: #8b1020;
      }
      .hbtn.primary:hover {
        transform: translateY(-4px) rotateX(8deg);
        box-shadow:
          0 10px 0 #8b1020,
          0 20px 40px rgba(200, 35, 51, 0.5);
      }
      .hbtn.primary:active {
        transform: translateY(2px) rotateX(-4deg);
        box-shadow:
          0 3px 0 #8b1020,
          0 6px 15px rgba(200, 35, 51, 0.3);
      }
      .hbtn.ghost {
        background: transparent;
        color: #fff;
        border: 1.5px solid rgba(255, 255, 255, 0.5);
        box-shadow:
          0 6px 0 rgba(255, 255, 255, 0.1),
          0 12px 30px rgba(0, 0, 0, 0.2);
      }
      .hbtn.ghost:hover {
        transform: translateY(-4px) rotateX(8deg);
        background: rgba(255, 255, 255, 0.1);
        border-color: #fff;
      }
      .hbtn.ghost:active {
        transform: translateY(2px) rotateX(-4deg);
      }
      .hbtn::before {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
          105deg,
          transparent 40%,
          rgba(255, 255, 255, 0.2) 50%,
          transparent 60%
        );
        transform: translateX(-120%) skewX(-20deg);
        pointer-events: none;
      }

      .mag-btn {
        transition: transform 0.25s cubic-bezier(0.23, 1, 0.32, 1);
      }

      .hero-nav {
        position: absolute;
        bottom: 32px;
        left: 0;
        right: 0;
        z-index: 4;
      }
      .hero-controls {
        display: flex;
        align-items: center;
        gap: 30px;
        justify-content: flex-start;
      }
      .h-arr {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.5);
        color: #fff;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transform-style: preserve-3d;
        position: relative;
        overflow: hidden;
        transition:
          transform 0.3s cubic-bezier(0.23, 1, 0.32, 1),
          box-shadow 0.3s ease,
          background 0.3s ease;
      }
      .arr-face {
        position: absolute;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .arr-front {
        inset: 0;
        z-index: 1;
        transition: transform 0.3s ease;
      }
      .arr-front svg {
        width: 24px;
        height: 24px;
      }
      .arr-top {
        top: 0;
        left: 0;
        right: 0;
        height: 6px;
        background: #1F9BD9;
        transform: rotateX(90deg) translateZ(3px);
        transform-origin: top;
      }
      .arr-bottom {
        bottom: 0;
        left: 0;
        right: 0;
        height: 6px;
        background: rgba(0, 0, 0, 0.3);
        transform: rotateX(-90deg) translateZ(3px);
        transform-origin: bottom;
      }
      .h-arr:hover {
        transform: translateZ(6px) scale(1.1);
        background: #82BCDC;
        border-color: #1F9BD9;
        box-shadow: 0 0 20px #1f9bd9;
      }
      .h-arr:active {
        transform: translateZ(-2px) scale(0.96);
        animation: arrPress 0.2s ease;
      }

      .h-dots {
        display: flex;
        gap: 16px;
      }
      .h-dot {
        position: relative;
        width: 52px;
        height: 5px;
        background: rgba(255, 255, 255, 0.3);
        border: none;
        cursor: pointer;
        border-radius: 3px;
        overflow: visible;
        transition: transform 0.3s ease;
      }
      .h-dot.on {
        transform: scaleY(1.5);
      }
      /* Invisible touch area: the bar is only a few px tall. */
      .h-dot::before {
        content: '';
        position: absolute;
        inset: -20px -6px;
      }
      .hdot-bar {
        position: absolute;
        inset: 0;
        border-radius: 3px;
        transition: background 0.4s ease;
      }
      .h-dot.on .hdot-bar {
        background: #1F9BD9;
      }
      .hdot-glow {
        position: absolute;
        bottom: -10px;
        left: 50%;
        transform: translateX(-50%);
        width: 0;
        height: 8px;
        border-radius: 50%;
        background: #1F9BD9;
        filter: blur(5px);
        opacity: 0;
        transition: all 0.4s ease;
      }
      .h-dot.on .hdot-glow {
        width: 36px;
        opacity: 0.9;
      }
      .h-dot.on .hdot-bar::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.5), transparent);
        animation: shimmerSweep 2s ease infinite;
      }

      /* ━━━━━━━━━━━━━━ SHARED CARD ENTRANCE ━━━━━━━━━━━━━━ */
      .nl-card,
      .exp-card,
      .kf-card {
        opacity: 0;
        animation: cardIn 0.7s cubic-bezier(0.23, 1, 0.32, 1) calc(var(--i, 0) * 0.1s) forwards;
        position: relative;
        overflow: hidden;
      }

      /* ━━━━━━━━━━━━━━ KEY FACTS ━━━━━━━━━━━━━━ */
      .kf-section {
        background: linear-gradient(180deg, #f8f6f2, #fff);
        padding: 64px 0 48px;
        border-bottom: 1px solid rgba(26, 41, 66, 0.08);
        position: relative;
        overflow: hidden;
      }
      .kf-section .sec-sub {
        color: #1a1a1a;
      }
      .kf-bg-aura {
        position: absolute;
        top: -100px;
        left: -100px;
        width: 500px;
        height: 500px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(184, 134, 11, 0.12), transparent 70%);
        pointer-events: none;
        animation: auroraShift 8s ease-in-out infinite;
      }
      .kf-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
        align-items: stretch;
      }
      .kf-card {
        display: flex;
        flex-direction: column;
        height: 100%;
        background: var(--card-bg);
        border: var(--card-border);
        border-radius: var(--card-radius);
        padding: 22px 24px 18px;
        box-shadow: var(--card-shadow);
        transition: box-shadow 0.25s ease;
        position: relative;
        overflow: visible;
      }
      .kf-card:hover {
        box-shadow: var(--card-shadow-hover);
      }
      .kf-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
      }
      .kf-meta h3 {
        font-size: 1rem;
        font-weight: 700;
        color: #1a1a1a;
      }
      .kf-chart {
        flex: 1;
        width: 100%;
        overflow: visible;
        display: block;
      }

      /* ━━━━━━━━━━━━━━ SEC HEADERS ━━━━━━━━━━━━━━ */
      .sec-head {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 10px;
      }
      .sec-head.center {
        justify-content: center;
      }
      .sec-line {
        width: 60px;
        height: 3px;
        background: linear-gradient(90deg, #1F9BD9, #4a9fff);
      }
      .anim-line {
        animation: lineExpand 0.8s ease-out both;
      }
      .sec-line-c {
        width: 160px;
        height: 1px;
        background: linear-gradient(90deg, transparent, #1F9BD9, transparent);
      }
      .anim-line-c {
        animation: lineCExpand 0.8s ease-out both;
      }
      .sec-title {
        font-size: 2.3rem;
        font-weight: 700;
        color: #1a1a1a;
        margin: 0;
      }
      .sec-sub {
        font-size: 0.9rem;
        color: #1a1a1a;
        line-height: 1.6;
        margin-bottom: 38px;
        max-width: 720px;
      }
      .sec-sub.center {
        text-align: center;
        margin: 0 auto 38px;
      }
      .anim-up {
        animation: upFade 0.7s cubic-bezier(0.23, 1, 0.32, 1) both;
        opacity: 0;
      }
      .a-d1 {
        animation-delay: 0.15s;
      }

      /* ━━━━━━━━━━━━━━ QUICK LINKS ━━━━━━━━━━━━━━ */
      .ql-section {
        background: var(--ql-bg, #f3f6fa);
        padding: 28px 0;
        border-top: 1px solid rgba(255, 255, 255, 0.2);
        border-bottom: 1px solid rgba(255, 255, 255, 0.2);
      }
      .ql-row {
        display: flex;
        align-items: stretch;
        gap: 8px;
      }
      .ql-divider {
        width: 1px;
        background: linear-gradient(to bottom, transparent, rgba(184, 134, 11, 0.4), transparent);
        flex-shrink: 0;
      }
      .ql-card {
        flex: 1;
        border-radius: var(--radius-md);
        overflow: hidden;
        cursor: pointer;
        perspective: 600px;
      }
      .flip-card {
        transition: none;
      }
      .flip-inner {
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform 0.65s cubic-bezier(0.23, 1, 0.32, 1);
        position: relative;
        min-height: 110px;
      }
      .ql-card.flipped .flip-inner {
        transform: rotateY(180deg);
      }
      .flip-front,
      .flip-back {
        position: absolute;
        inset: 0;
        backface-visibility: hidden;
        display: flex;
        align-items: stretch;
        gap: 12px;
        padding: 12px;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.2));
        backdrop-filter: blur(12px);
        border-radius: var(--radius-md);
      }
      .flip-back {
        transform: rotateY(180deg);
        background: linear-gradient(135deg, #1a2942, #2c3e50);
      }
      .flip-back-inner {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        color: #fff;
        text-align: center;
        width: 100%;
      }
      .flip-back-icon {
        width: 40px;
        height: 40px;
        color: var(--accent-text);
      }
      .flip-back-icon svg {
        width: 100%;
        height: 100%;
      }
      .flip-back p {
        font-size: 0.78rem;
        line-height: 1.5;
        color: rgba(255, 255, 255, 0.8);
      }
      .flip-back-btn {
        padding: 8px 20px;
        background: #1F9BD9;
        color: #fff;
        border: none;
        border-radius: 99px;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.3s ease;
      }
      .flip-back-btn:hover {
        background: #82BCDC;
      }
      .ql-img {
        width: 64px;
        flex-shrink: 0;
        border-radius: var(--radius-sm);
        overflow: hidden;
        position: relative;
      }
      .ql-img img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .img-zoom img {
        transition: transform 0.5s ease;
      }
      .img-zoom:hover img {
        transform: scale(1.1);
      }
      .img-sheen {
        position: absolute;
        inset: 0;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.3) 0%, transparent 50%);
        pointer-events: none;
      }
      .ql-info {
        flex: 1;
        display: flex;
        flex-direction: column;
      }
      .ql-info h3 {
        font-size: 0.72rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.7px;
        color: #1a1a1a;
        margin-bottom: 6px;
      }
      .ql-info p {
        font-size: 0.75rem;
        color: #4b5563;
        line-height: 1.5;
        flex: 1;
      }
      .ql-cta {
        font-size: 0.72rem;
        font-weight: 700;
        color: #1a2942;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        margin-top: 6px;
        transition: gap 0.3s ease;
      }
      .ql-cta:hover {
        gap: 8px;
      }
      .ql-card:hover {
        box-shadow: 0 16px 40px rgba(9, 16, 40, 0.22);
      }

      /* ━━━━━━━━━━━━━━ OFFER ━━━━━━━━━━━━━━ */
      .feature-img-section {
        padding: 80px 0;
        background: #eef3f8;
        position: relative;
        overflow: hidden;
      }
      /* "Le Conseil d'État expliqué simplement" card */
      .ce-card {
        max-width: 440px;
        border-radius: var(--radius-md);
        overflow: hidden;
        background: #f6f4ef;
        color: #0e1b2e;
        box-shadow: 0 18px 42px rgba(26, 41, 66, 0.16);
      }
      .ce-head {
        position: relative;
        overflow: hidden;
        background: #0b2545;
        color: #fff;
        padding: 22px 22px 18px;
      }
      .ce-head::after {
        content: '';
        position: absolute;
        right: -80px;
        top: -80px;
        width: 180px;
        height: 180px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 30%, rgba(10, 108, 255, 0.55), rgba(10, 108, 255, 0) 70%);
        pointer-events: none;
      }
      .ce-eyebrow {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: #f7c600;
      }
      .ce-eyebrow svg { width: 10px; height: 10px; flex-shrink: 0; }
      .ce-title {
        margin: 8px 0 0;
        font-size: clamp(24px, 5vw, 29px);
        font-weight: 700;
        line-height: 1.05;
        letter-spacing: -0.02em;
        color: #fff;
      }
      .ce-subtitle {
        margin: 4px 0 0;
        font-size: clamp(15px, 3vw, 17px);
        font-weight: 500;
        color: rgba(255, 255, 255, 0.85);
      }
      .ce-stripe { display: flex; height: 4px; }
      .ce-stripe span:nth-child(1) { flex: 6; background: #0a6cff; }
      .ce-stripe span:nth-child(2) { flex: 1; background: #f7c600; }
      .ce-stripe span:nth-child(3) { flex: 2; background: #d6372b; }

      .ce-body { padding: 14px; display: flex; flex-direction: column; gap: 9px; }
      .ce-def {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 12px;
        align-items: center;
        background: #fff;
        border: 1px solid #e6e1d6;
        border-radius: var(--radius-md);
        padding: 13px 14px;
      }
      .ce-label {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #0a6cff;
      }
      .ce-def p { margin: 4px 0 0; font-size: 13.5px; line-height: 1.5; color: #0e1b2e; }
      .ce-def strong { font-weight: 600; }
      .ce-mission { display: flex; flex-direction: column; gap: 5px; }
      .ce-mission-cap { font-size: 11px; font-weight: 600; color: #4a5568; text-align: center; }
      .ce-pill {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        padding: 4px 11px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
      }
      .ce-pill svg {
        width: 11px; height: 11px; fill: none; stroke: currentColor;
        stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
      }
      .ce-pill-a { background: #e7f0ff; color: #0a57c2; }
      .ce-pill-b { background: #fdebe9; color: #b02a1f; }

      .ce-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
      .ce-item {
        display: grid;
        grid-template-columns: 36px 1fr auto;
        gap: 12px;
        align-items: center;
        border: 1px solid;
        border-radius: var(--radius-md);
        padding: 11px 14px 11px 11px;
      }
      .ce-icon { width: 36px; height: 36px; border-radius: var(--radius-sm); display: grid; place-items: center; }
      .ce-icon svg {
        width: 20px; height: 20px; fill: none; stroke: #fff;
        stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round;
      }
      .ce-text h3 { margin: 0; font-size: 14.5px; font-weight: 700; color: #0e1b2e; }
      .ce-text p { margin: 2px 0 0; font-size: 13px; line-height: 1.5; color: #3f4a5a; }
      .ce-num { font-size: 19px; font-weight: 700; letter-spacing: -0.02em; line-height: 1; }

      .ce-c1 { background: #e7f0ff; border-color: #cfe0ff; }
      .ce-c1 .ce-icon { background: #6aa6ff; }
      .ce-c1 .ce-num { color: rgba(10, 108, 255, 0.28); }
      .ce-c2 { background: #fdebe9; border-color: #f8d3cf; }
      .ce-c2 .ce-icon { background: #ec8178; }
      .ce-c2 .ce-num { color: rgba(214, 55, 43, 0.28); }
      .ce-c3 { background: #fff6d6; border-color: #f6e5a8; }
      .ce-c3 .ce-icon { background: #edc23c; }
      .ce-c3 .ce-num { color: rgba(184, 143, 0, 0.32); }
      .ce-c4 { background: #e6f5ec; border-color: #c8e8d4; }
      .ce-c4 .ce-icon { background: #4caf7a; }
      .ce-c4 .ce-num { color: rgba(30, 130, 76, 0.3); }

      /* Dark mode: deeper navy card on the #1a2332 section, tinted rows kept as soft accents */
      :host-context([data-theme="dark"]) .ce-card {
        background: #111a27;
        color: #e4eaf0;
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.06);
      }
      :host-context([data-theme="dark"]) .ce-head { background: #0a1424; }
      :host-context([data-theme="dark"]) .ce-def { background: #182436; border-color: #26364c; }
      :host-context([data-theme="dark"]) .ce-label { color: #6aa6ff; }
      :host-context([data-theme="dark"]) .ce-def p,
      :host-context([data-theme="dark"]) .ce-text h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .ce-mission-cap,
      :host-context([data-theme="dark"]) .ce-text p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .ce-pill-a { background: rgba(10, 108, 255, 0.18); color: #8dbbff; }
      :host-context([data-theme="dark"]) .ce-pill-b { background: rgba(214, 55, 43, 0.2); color: #f39a92; }
      :host-context([data-theme="dark"]) .ce-c1 { background: rgba(10, 108, 255, 0.12); border-color: rgba(106, 166, 255, 0.28); }
      :host-context([data-theme="dark"]) .ce-c1 .ce-icon { background: #3d7fe0; }
      :host-context([data-theme="dark"]) .ce-c1 .ce-num { color: rgba(106, 166, 255, 0.4); }
      :host-context([data-theme="dark"]) .ce-c2 { background: rgba(214, 55, 43, 0.12); border-color: rgba(236, 129, 120, 0.28); }
      :host-context([data-theme="dark"]) .ce-c2 .ce-icon { background: #d0645a; }
      :host-context([data-theme="dark"]) .ce-c2 .ce-num { color: rgba(236, 129, 120, 0.42); }
      :host-context([data-theme="dark"]) .ce-c3 { background: rgba(237, 194, 60, 0.1); border-color: rgba(237, 194, 60, 0.28); }
      :host-context([data-theme="dark"]) .ce-c3 .ce-icon { background: #c9a12a; }
      :host-context([data-theme="dark"]) .ce-c3 .ce-num { color: rgba(237, 194, 60, 0.42); }
      :host-context([data-theme="dark"]) .ce-c4 { background: rgba(46, 160, 96, 0.12); border-color: rgba(92, 196, 138, 0.28); }
      :host-context([data-theme="dark"]) .ce-c4 .ce-icon { background: #3f9d68; }
      :host-context([data-theme="dark"]) .ce-c4 .ce-num { color: rgba(92, 196, 138, 0.42); }

      .ce-layout {
        display: grid;
        grid-template-columns: 440px minmax(0, 1fr);
        gap: 64px;
        align-items: center;
      }
      .ce-card { width: 100%; }
      /* The balance sits centred above the title, whatever its length. */
      .ce-titleblock { display: flex; flex-direction: column; align-items: center; width: fit-content; max-width: 100%; }
      .ce-titleblock .sec-head { align-self: stretch; }
      .ce-aside .sec-sub { margin-bottom: 28px; max-width: 520px; }
      .ce-aside .ce-cta { display: inline-block; text-decoration: none; text-transform: none; }
      .ce-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 28px; }
      .ce-download {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        gap: 8px;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--accent-text);
        text-decoration: none;
        border-bottom: 1px solid transparent;
        transition: border-color 0.2s ease, color 0.2s ease;
      }
      .ce-download:hover { border-bottom-color: currentColor; color: #157db0; }
      .ce-download svg {
        width: 18px; height: 18px; fill: none; stroke: currentColor;
        stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
      }
      :host-context([data-theme="dark"]) .ce-download { color: #4fc3f7; }
      @media (max-width: 991px) {
        .ce-layout { grid-template-columns: minmax(0, 1fr); gap: 32px; }
        .ce-aside { order: -1; }
        .ce-card { margin: 0 auto; }
      }

      /* Staggered reveal: .ce-ready is added from code only when motion is allowed,
         .ce-in when the card scrolls into view. */
      .ce-ready .ce-card,
      .ce-ready .ce-aside,
      .ce-ready .ce-head,
      .ce-ready .ce-def,
      .ce-ready .ce-item {
        opacity: 0;
      }
      .ce-ready .ce-aside,
      .ce-ready .ce-head,
      .ce-ready .ce-def,
      .ce-ready .ce-item {
        transform: translateY(16px);
      }
      .ce-ready .ce-stripe { clip-path: inset(0 100% 0 0); }
      .ce-ready .ce-icon { opacity: 0; transform: scale(0.5); }

      .ce-in .ce-card { opacity: 1; transition: opacity 0.4s ease; }
      .ce-in .ce-aside,
      .ce-in .ce-head,
      .ce-in .ce-def,
      .ce-in .ce-item {
        opacity: 1;
        transform: none;
        transition:
          opacity 0.55s ease,
          transform 0.55s cubic-bezier(0.23, 1, 0.32, 1);
      }
      .ce-in .ce-stripe {
        clip-path: inset(0 0 0 0);
        transition: clip-path 0.6s cubic-bezier(0.65, 0, 0.35, 1) 0.25s;
      }
      .ce-in .ce-icon {
        opacity: 1;
        transform: none;
        transition:
          opacity 0.3s ease,
          transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .ce-in .ce-def { transition-delay: 0.45s; }
      .ce-in .ce-aside { transition-delay: 0.3s; }
      .ce-in .ce-item:nth-child(1) { transition-delay: 0.6s; }
      .ce-in .ce-item:nth-child(2) { transition-delay: 0.72s; }
      .ce-in .ce-item:nth-child(3) { transition-delay: 0.84s; }
      .ce-in .ce-item:nth-child(4) { transition-delay: 0.96s; }
      .ce-in .ce-item:nth-child(1) .ce-icon { transition-delay: 0.78s; }
      .ce-in .ce-item:nth-child(2) .ce-icon { transition-delay: 0.9s; }
      .ce-in .ce-item:nth-child(3) .ce-icon { transition-delay: 1.02s; }
      .ce-in .ce-item:nth-child(4) .ce-icon { transition-delay: 1.14s; }

      /* Once its tile has popped in, each icon traces its lines, one stroke after another. */
      .ce-ready .ce-icon svg > * {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
      }
      .ce-in .ce-item:nth-child(1) { --draw: 0.95s; }
      .ce-in .ce-item:nth-child(2) { --draw: 1.07s; }
      .ce-in .ce-item:nth-child(3) { --draw: 1.19s; }
      .ce-in .ce-item:nth-child(4) { --draw: 1.31s; }
      .ce-in .ce-icon svg > * {
        stroke-dashoffset: 0;
        transition: stroke-dashoffset 0.7s cubic-bezier(0.65, 0, 0.35, 1) var(--draw, 0s);
      }
      .ce-in .ce-icon svg > :nth-child(2) { transition-delay: calc(var(--draw, 0s) + 0.1s); }
      .ce-in .ce-icon svg > :nth-child(3) { transition-delay: calc(var(--draw, 0s) + 0.2s); }
      .ce-in .ce-icon svg > :nth-child(4) { transition-delay: calc(var(--draw, 0s) + 0.3s); }
      .ce-in .ce-icon svg > :nth-child(5) { transition-delay: calc(var(--draw, 0s) + 0.4s); }
      .ce-in .ce-icon svg > :nth-child(6) { transition-delay: calc(var(--draw, 0s) + 0.5s); }
      @media (max-width: 520px) {
        .ce-head { padding: 20px 18px 16px; }
        .ce-body { padding: 12px; }
        .ce-def { grid-template-columns: 1fr; }
        .ce-mission { flex-direction: row; flex-wrap: wrap; align-items: center; }
        .ce-mission-cap { width: 100%; text-align: left; }
        .ce-item { grid-template-columns: 36px 1fr; gap: 12px; padding: 11px; }
        .ce-num { display: none; }
      }

      .offer-section {
        padding: 80px 0;
        background: #f9fafb;
        position: relative;
        overflow: hidden;
      }
      .offer-section .sec-sub {
        color: #4a5a6e;
        max-width: 720px;
      }
      .offer-section .sec-line {
        background: linear-gradient(90deg, #82BCDC, #1F9BD9);
      }
      .offer-section::before {
        content: '';
        position: absolute;
        top: -50%;
        left: -50%;
        width: 200%;
        height: 200%;
        background:
          radial-gradient(circle at 30% 50%, rgba(212, 165, 116, 0.08), transparent 50%),
          radial-gradient(circle at 70% 50%, rgba(212, 165, 116, 0.06), transparent 50%);
        pointer-events: none;
        animation: lightRotate 20s linear infinite;
      }
      @keyframes lightRotate {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }
      .offer-section .container {
        position: relative;
        z-index: 1;
      }
      .offer-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
        max-width: 1200px;
        margin: 0 auto;
        align-items: stretch;
      }
      /* The site's blue: --oc for the icon and bar, --oc-soft for the icon's tile. */
      .o-card {
        --oc: var(--accent-text);
        --oc-soft: rgba(31, 155, 217, 0.12);
        display: flex;
        flex-direction: column;
        height: 100%;
        background: #fff;
        padding: 28px 26px 26px;
        border-radius: var(--radius-md);
        gap: 14px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
        transition:
          box-shadow 0.3s ease,
          transform 0.3s ease;
        animation: upFade 0.7s ease calc(var(--i, 0) * 0.1s) both;
        min-height: 160px;
        position: relative;
        overflow: hidden;
        isolation: isolate;
      }
      /* A bar in the card's colour slides across the top on hover. */
      .o-card::before {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        height: 3px;
        background: var(--oc);
        transform: scaleX(0);
        transform-origin: left center;
        transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }
      /* A soft wash of the card's colour from the top corner. */
      .o-card::after {
        content: '';
        position: absolute;
        top: -60px;
        right: -60px;
        width: 200px;
        height: 200px;
        border-radius: 50%;
        background: radial-gradient(circle, var(--oc-soft), transparent 70%);
        opacity: 0.6;
        z-index: -1;
        pointer-events: none;
        transition: opacity 0.4s ease, transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .o-card:hover::before {
        transform: scaleX(1);
      }
      .o-card:hover::after {
        opacity: 1;
        transform: scale(1.25);
      }
      .o-card:hover {
        border-color: color-mix(in srgb, var(--oc) 28%, transparent);
      }
      .o-num {
        position: absolute;
        top: 18px;
        right: 22px;
        font-size: 2.6rem;
        font-weight: 800;
        line-height: 1;
        letter-spacing: -0.04em;
        color: rgba(15, 35, 60, 0.06);
        font-variant-numeric: tabular-nums;
        pointer-events: none;
        transition: color 0.35s ease;
      }
      .o-card:hover .o-num {
        color: color-mix(in srgb, var(--oc) 22%, transparent);
      }
      .o-card-header {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 18px;
        position: relative;
        z-index: 1;
      }
      .o-icon {
        flex-shrink: 0;
        width: 54px;
        height: 54px;
        border-radius: 16px;
        background: var(--oc-soft);
        color: var(--oc);
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--oc) 14%, transparent);
        display: flex;
        align-items: center;
        justify-content: center;
        transition:
          background-color 0.35s ease,
          color 0.35s ease,
          box-shadow 0.35s ease,
          transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .o-card:hover .o-icon {
        background: var(--oc);
        color: #fff;
        transform: translateY(-2px);
        box-shadow: 0 10px 20px -6px color-mix(in srgb, var(--oc) 60%, transparent);
      }

      /* Each icon draws its strokes in as its card scrolls into view, card after card
         (offer-ready is only set when motion is allowed, so icons never stay blank). */
      .offer-ready .o-icon svg > * {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
      }
      .offer-in .o-icon svg > * {
        stroke-dashoffset: 0;
        transition: stroke-dashoffset 0.9s cubic-bezier(0.65, 0, 0.35, 1) calc(var(--i, 0) * 0.18s);
      }
      .offer-in .o-icon svg > :nth-child(2) { transition-delay: calc(var(--i, 0) * 0.18s + 0.25s); }
      .offer-in .o-icon svg > :nth-child(3) { transition-delay: calc(var(--i, 0) * 0.18s + 0.4s); }
      .offer-in .o-icon svg > :nth-child(4) { transition-delay: calc(var(--i, 0) * 0.18s + 0.55s); }

      /* On hover each icon makes a small move of its own. */
      .o-icon svg * {
        transform-box: fill-box;
        transform-origin: center;
      }
      .o-card:hover .oi-star {
        animation: oiStar 0.7s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .o-card:hover .oi-page {
        transform-origin: left center;
        animation: oiPage 0.8s ease-in-out;
      }
      .o-icon .oi-medal {
        transform-origin: 50% 0;
      }
      .o-card:hover .oi-medal {
        animation: oiSwing 1s ease-in-out;
      }
      .o-card:hover .oi-meridian {
        animation: oiSpin 1.1s ease-in-out;
      }
      @keyframes oiStar {
        0% { transform: rotate(0) scale(1); }
        50% { transform: rotate(72deg) scale(1.2); }
        100% { transform: rotate(72deg) scale(1); }
      }
      @keyframes oiPage {
        0%, 100% { transform: scaleX(1); }
        45% { transform: scaleX(0.15); }
      }
      @keyframes oiSwing {
        0%, 100% { transform: rotate(0); }
        25% { transform: rotate(9deg); }
        55% { transform: rotate(-6deg); }
        80% { transform: rotate(3deg); }
      }
      @keyframes oiSpin {
        0%, 100% { transform: scaleX(1); }
        50% { transform: scaleX(-1); }
      }
      @media (prefers-reduced-motion: reduce) {
        .o-card:hover .o-icon svg * {
          animation: none;
        }
      }
      .o-icon svg {
        width: 26px;
        height: 26px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.8;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .o-card h3 {
        font-size: 1.08rem;
        font-weight: 800;
        color: #10233d;
        margin: 0;
        line-height: 1.3;
        letter-spacing: -0.005em;
        padding-right: 40px;
        position: relative;
        z-index: 1;
      }
      .o-card p {
        flex: 1;
        font-size: 0.9rem;
        color: #5b6b80;
        line-height: 1.65;
        margin: 0;
        position: relative;
        z-index: 1;
      }

      /* ━━━━━━━━━━━━━━ EXPERTISE ━━━━━━━━━━━━━━ */
      .exp-section {
        position: relative;
        padding: 90px 0;
        overflow: hidden;
        background: transparent;
      }
      .exp-section .sec-sub {
        color: #1a1a1a;
      }
      .exp-grid-bg {
        position: absolute;
        inset: 0;
        background-image:
          linear-gradient(rgba(184, 134, 11, 0.07) 1px, transparent 1px),
          linear-gradient(90deg, rgba(184, 134, 11, 0.07) 1px, transparent 1px);
        background-size: 55px 55px;
        animation: gridMove 5s linear infinite;
        pointer-events: none;
      }
      .exp-glow-orb {
        position: absolute;
        border-radius: 50%;
        filter: blur(80px);
        pointer-events: none;
      }
      .exp-orb1 {
        width: 500px;
        height: 500px;
        top: -150px;
        right: -150px;
        background: radial-gradient(circle, rgba(184, 134, 11, 0.18), transparent 70%);
        animation: auroraShift 9s ease-in-out infinite;
      }
      .exp-orb2 {
        width: 350px;
        height: 350px;
        bottom: -100px;
        left: -80px;
        background: radial-gradient(circle, rgba(44, 62, 80, 0.12), transparent 70%);
        animation: auroraShift 12s ease-in-out infinite reverse;
      }
      .exp-section .sec-title {
        text-align: center;
        letter-spacing: 3px;
        font-size: clamp(1.8rem, 2.2vw, 2.6rem);
      }
      .exp-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 20px;
        max-width: 1200px;
        margin: 0 auto;
        align-items: stretch;
      }
      .exp-card {
        --accent: #1F9BD9;
        position: relative;
        height: 100%;
        padding: 32px 28px;
        background: #fff;
        border-radius: var(--radius-md);
        border-top: 3px solid var(--accent);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        text-decoration: none;
        color: inherit;
        min-height: 220px;
        display: flex;
        flex-direction: column;
      }
      .exp-card-accent-bar {
        position: absolute;
        left: 0;
        top: 3px;
        bottom: 0;
        width: 3px;
        background: linear-gradient(to bottom, var(--accent), transparent);
        transform: scaleY(0);
        transform-origin: top;
        transition: transform 0.45s cubic-bezier(0.23, 1, 0.32, 1);
        border-radius: 0 0 0 var(--radius-md);
      }
      .exp-card:hover .exp-card-accent-bar {
        transform: scaleY(1);
      }
      .exp-card-depth {
        position: absolute;
        bottom: -4px;
        left: 4px;
        right: -4px;
        top: 4px;
        background: linear-gradient(135deg, var(--accent), transparent);
        border-radius: var(--radius-md);
        z-index: -1;
        opacity: 0;
        transition:
          opacity 0.4s ease,
          transform 0.4s ease;
      }
      .exp-card:hover .exp-card-depth {
        opacity: 0.12;
        transform: translate(2px, 2px);
      }
      .exp-icon-wrap {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 12px;
      }
      .exp-icon {
        width: 52px;
        height: 52px;
        border-radius: var(--radius-md);
        background: linear-gradient(135deg, rgba(0, 127, 255, 0.2), rgba(0, 127, 255, 0.04));
        color: var(--accent-text);
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        flex-shrink: 0;
      }
      .float-icon {
        animation: iconIconBob 3.5s ease-in-out infinite;
      }
      .float-icon:nth-child(odd) {
        animation-delay: 0.5s;
      }
      .exp-icon svg {
        width: 26px;
        height: 26px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.8;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .exp-icon-pulse {
        position: absolute;
        inset: -6px;
        border-radius: inherit;
        border: 2px solid #1F9BD9;
        opacity: 0;
      }
      .exp-card:hover .exp-icon-pulse {
        animation: pulseRing 0.7s ease-out forwards;
      }
      .exp-icon-wrap h3 {
        font-size: 1rem;
        font-weight: 700;
        color: #1a1a1a;
        line-height: 1.2;
      }
      .exp-desc {
        flex: 1;
        font-size: 0.86rem;
        color: #6a6a6a;
        line-height: 1.6;
        margin-bottom: 12px;
      }
      .exp-list {
        list-style: none;
        padding: 0;
        flex: 1;
      }
      .exp-list li {
        display: flex;
        align-items: baseline;
        gap: 8px;
        padding: 5px 0;
        color: #5b5b5b;
        font-size: 0.87rem;
        line-height: 1.5;
      }
      .exp-list li::before {
        content: '•';
        color: var(--accent);
        font-weight: 700;
        flex-shrink: 0;
      }
      .exp-cta {
        margin-top: auto;
        padding-top: 14px;
        font-size: 0.78rem;
        font-weight: 700;
        color: var(--accent-text);
        text-transform: uppercase;
        letter-spacing: 1px;
        display: flex;
        align-items: center;
        gap: 6px;
        transition: gap 0.3s ease;
      }
      .cta-arr {
        display: inline-block;
        transition: transform 0.3s cubic-bezier(0.23, 1, 0.32, 1);
      }
      .exp-card:hover .exp-cta {
        gap: 10px;
      }
      .exp-card:hover .cta-arr {
        transform: translateX(5px);
      }
      .accent-civil {
        --accent: #1F9BD9;
      }
      .accent-family {
        --accent: #1F9BD9;
      }
      .accent-public {
        --accent: #1F9BD9;
      }
      .accent-labor {
        --accent: #1F9BD9;
      }
      .accent-criminal {
        --accent: #1F9BD9;
      }
      .accent-property {
        --accent: #1F9BD9;
      }

      /* ━━━━━━━━━━━━━━ CONTACT ━━━━━━━━━━━━━━ */
      .ct-section {
        background: #fff;
      }
      .ct-bar {
        display: flex;
        align-items: stretch;
      }

      .ct-item:hover {
        background: rgba(0, 127, 255, 0.05);
      }
      .ct-icon-box {
        width: 52px;
        height: 52px;
        flex-shrink: 0;
        border-radius: var(--radius-md);
        background: linear-gradient(135deg, rgba(0, 127, 255, 0.18), rgba(0, 127, 255, 0.05));
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--accent-text);
        position: relative;
        transform-style: preserve-3d;
        transition:
          transform 0.4s cubic-bezier(0.23, 1, 0.32, 1),
          box-shadow 0.4s ease;
      }
      .ct-item:hover .ct-icon-box {
        transform: translateY(-6px) rotateY(15deg) rotateX(10deg);
        box-shadow: 0 12px 28px rgba(0, 127, 255, 0.25);
      }
      .ct-icon-ring {
        position: absolute;
        inset: -5px;
        border-radius: inherit;
        border: 2px solid rgba(0, 127, 255, 0.3);
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      .ct-text h3 {
        font-size: 0.88rem;
        font-weight: 700;
        color: #1a1a1a;
        margin-bottom: 5px;
      }
      .ct-text p {
        font-size: 0.83rem;
        color: #4b5563;
        line-height: 1.5;
      }
      .ct-sep {
        width: 1px;
        background: linear-gradient(to bottom, transparent, rgba(0, 127, 255, 0.6), transparent);
      }

      /* ━━━━━━━━━━━━━━ PRESIDENT ━━━━━━━━━━━━━━ */
      .pres-section {
        --pres-ink: #10233d;
        --pres-text: #4a5a6e;
        --pres-line: rgba(15, 35, 60, 0.1);
        padding: 100px 0;
        background: linear-gradient(180deg, #f3f6fa 0%, #eef2f7 100%);
        position: relative;
        overflow: hidden;
      }
      .pres-aurora {
        position: absolute;
        border-radius: 50%;
        filter: blur(90px);
        pointer-events: none;
      }
      .pres-a1 {
        width: 560px;
        height: 560px;
        top: -220px;
        right: -160px;
        background: radial-gradient(circle, rgba(226, 169, 30, 0.16), transparent 70%);
        animation: auroraShift 14s ease-in-out infinite;
      }
      .pres-a2 {
        width: 460px;
        height: 460px;
        bottom: -180px;
        left: -140px;
        background: radial-gradient(circle, rgba(31, 155, 217, 0.14), transparent 70%);
        animation: auroraShift 18s ease-in-out infinite reverse;
      }
      .pres-layout {
        display: grid;
        grid-template-columns: 400px 1fr;
        gap: 84px;
        align-items: center;
        position: relative;
        z-index: 1;
      }

      /* Portrait: rounded photo with an offset outline frame and a dotted corner behind it. */
      .pres-media {
        position: relative;
        height: 500px;
        margin: 0;
        animation: presImgIn 0.9s cubic-bezier(0.23, 1, 0.32, 1) 0.2s both;
      }
      .pres-media::before {
        content: '';
        position: absolute;
        inset: 22px -22px -22px 22px;
        border: 1.5px solid rgba(31, 155, 217, 0.35);
        border-radius: 24px;
        pointer-events: none;
      }
      .pres-media::after {
        content: '';
        position: absolute;
        top: -26px;
        left: -26px;
        width: 120px;
        height: 120px;
        background-image: radial-gradient(rgba(31, 155, 217, 0.45) 1.5px, transparent 1.6px);
        background-size: 14px 14px;
        pointer-events: none;
      }
      .pres-img-stage {
        position: absolute;
        inset: 0;
        z-index: 1;
        border-radius: 24px;
        overflow: hidden;
        background: linear-gradient(160deg, #ffffff 0%, #dde7f2 100%);
        box-shadow:
          0 2px 6px rgba(15, 35, 60, 0.06),
          0 30px 60px -18px rgba(15, 35, 60, 0.3);
      }
      .pres-img-stage img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: top center;
        display: block;
        transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .pres-media:hover .pres-img-stage img {
        transform: scale(1.03);
      }
      .pres-img-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, transparent 55%, rgba(8, 22, 44, 0.55) 100%);
        pointer-events: none;
      }

      /* Name plate over the bottom of the photo. */
      .pres-caption {
        position: absolute;
        left: 16px;
        right: 16px;
        bottom: 16px;
        display: grid;
        gap: 2px;
        padding: 14px 16px 13px 20px;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.86);
        -webkit-backdrop-filter: blur(10px) saturate(1.4);
        backdrop-filter: blur(10px) saturate(1.4);
        box-shadow: 0 10px 24px rgba(8, 22, 44, 0.18);
        overflow: hidden;
      }
      .pres-caption-bar {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 5px;
        background: linear-gradient(180deg, #007fff 0 62%, #f7d618 62% 76%, #ce1021 76% 100%);
      }
      .pres-caption strong {
        font-size: 0.98rem;
        font-weight: 800;
        color: var(--pres-ink);
        line-height: 1.25;
      }
      .pres-caption span:last-child {
        font-size: 0.74rem;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--accent-text);
      }

      .pres-content {
        min-width: 0;
        animation: presContentIn 0.9s cubic-bezier(0.23, 1, 0.32, 1) 0.4s both;
      }
      .pres-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 14px 6px 10px;
        margin-bottom: 18px;
        border-radius: 999px;
        background: rgba(31, 155, 217, 0.1);
        color: var(--accent-text);
        font-size: 0.74rem;
        font-weight: 800;
        letter-spacing: 0.1em;
        text-transform: uppercase;
      }
      .pres-eyebrow-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #1f9bd9;
        box-shadow: 0 0 0 3px rgba(31, 155, 217, 0.2);
      }

      /* The slide's text is rebuilt on each change, so it eases in every time. */
      .pres-slide {
        min-height: 300px;
      }
      .pres-title {
        font-size: clamp(1.75rem, 2.4vw, 2.35rem);
        font-weight: 800;
        color: var(--pres-ink);
        margin: 0 0 26px;
        line-height: 1.15;
        letter-spacing: -0.015em;
        position: relative;
        padding-bottom: 18px;
      }
      .pres-title::after {
        content: '';
        position: absolute;
        left: 0;
        bottom: 0;
        width: 64px;
        height: 4px;
        border-radius: 2px;
        background: linear-gradient(90deg, #007fff 0 62%, #f7d618 62% 76%, #ce1021 76% 100%);
      }
      .pres-para {
        font-size: 0.95rem;
        line-height: 1.75;
        color: var(--pres-text);
        margin: 0 0 14px;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .pres-para.pres-lead {
        -webkit-line-clamp: 4;
        font-size: 1.05rem;
        color: var(--pres-ink);
        font-weight: 500;
      }

      .pres-foot {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 20px 28px;
        margin-top: 30px;
        padding-top: 26px;
        border-top: 1px solid var(--pres-line);
      }
      .pres-btn {
        display: inline-flex;
        align-items: center;
        gap: 12px;
        min-height: var(--btn-height, 48px);
        padding: 6px 6px 6px 24px;
        border-radius: 999px;
        border: none;
        background: var(--btn-primary-bg, #146fa3);
        color: var(--btn-primary-text, #ffffff);
        font-size: var(--btn-font-size, 0.9rem);
        font-weight: 700;
        text-decoration: none;
        box-shadow: 0 10px 22px -8px rgba(20, 111, 163, 0.6);
        transition:
          background-color 0.3s ease,
          box-shadow 0.3s ease,
          transform 0.3s ease;
      }
      .pres-btn:hover {
        background: var(--btn-primary-bg-hover, #0f5a86);
        transform: translateY(-2px);
        box-shadow: 0 16px 28px -10px rgba(20, 111, 163, 0.7);
      }
      .pres-btn:focus-visible {
        outline: 2px solid #1f9bd9;
        outline-offset: 3px;
      }
      .pres-btn-arr {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.18);
        transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .pres-btn:hover .pres-btn-arr {
        transform: translateX(3px);
      }

      /* Slide controls: arrows, progress pills and a counter. */
      .pres-nav {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .pres-arrow {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        padding: 0;
        border-radius: 50%;
        border: 1px solid var(--pres-line);
        background: #ffffff;
        color: var(--pres-ink);
        cursor: pointer;
        box-shadow: 0 2px 6px rgba(15, 35, 60, 0.06);
        transition:
          background-color 0.25s ease,
          color 0.25s ease,
          border-color 0.25s ease;
      }
      .pres-arrow:hover {
        background: var(--accent-text);
        border-color: var(--accent-text);
        color: #ffffff;
      }
      /* On hover the chevron nudges the way it points, twice, then rests a little forward. */
      @media (prefers-reduced-motion: no-preference) {
        .pres-arrow svg { transition: translate 0.25s ease; }
        .pres-next:hover svg { --dir: 1; animation: presNudge 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .pres-prev:hover svg { --dir: -1; animation: presNudge 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .pres-arrow:active svg { scale: 0.85; }
      }
      @keyframes presNudge {
        0% { translate: 0 0; }
        30% { translate: calc(var(--dir) * 4px) 0; }
        50% { translate: 0 0; }
        75% { translate: calc(var(--dir) * 4px) 0; }
        100% { translate: calc(var(--dir) * 2px) 0; }
      }
      .pres-arrow:focus-visible,
      .pres-dot:focus-visible {
        outline: 2px solid #1f9bd9;
        outline-offset: 3px;
      }
      .pres-dots {
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .pres-dot {
        position: relative;
        width: 10px;
        height: 6px;
        padding: 0;
        border: none;
        border-radius: 999px;
        background: rgba(15, 35, 60, 0.16);
        cursor: pointer;
        overflow: hidden;
        transition:
          width 0.4s cubic-bezier(0.22, 1, 0.36, 1),
          background-color 0.3s ease;
      }
      /* A bigger invisible target for fingers. */
      .pres-dot::before {
        content: '';
        position: absolute;
        inset: -14px -4px;
      }
      .pres-dot:hover {
        background: rgba(15, 35, 60, 0.3);
      }
      .pres-dot.on {
        width: 40px;
        background: rgba(31, 155, 217, 0.2);
      }
      .pres-dot-fill {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: #1f9bd9;
        transform-origin: left center;
        transform: scaleX(0);
      }
      .pres-dot.on .pres-dot-fill {
        transform: scaleX(1);
      }
      .pres-count {
        min-width: 40px;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--pres-text);
        font-variant-numeric: tabular-nums;
      }
      .pres-count b {
        color: var(--pres-ink);
        font-weight: 800;
      }

      @media (prefers-reduced-motion: no-preference) {
        .pres-slide {
          animation: presSlideIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        /* The active pill fills over the 8 s the slide stays up. */
        .pres-dot.on .pres-dot-fill {
          animation: presDotFill 8s linear both;
        }
      }
      @keyframes presSlideIn {
        from {
          opacity: 0;
          transform: translateY(14px);
        }
        to {
          opacity: 1;
          transform: none;
        }
      }
      @keyframes presDotFill {
        from {
          transform: scaleX(0);
        }
        to {
          transform: scaleX(1);
        }
      }

      /* ━━━━━━━━━━━━━━ NEWSLETTER ━━━━━━━━━━━━━━ */
      .nl-section {
        padding: 80px 0;
        background: #fff;
        position: relative;
        overflow: hidden;
      }
      .nl-section .container {
        position: relative;
        z-index: 1;
      }
      .nl-head {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 36px;
        margin-bottom: 0;
      }
      .nl-head h2 {
        font-size: 2.3rem;
        font-weight: 700;
        color: #1a1a1a;
        margin: 0;
        letter-spacing: 4px;
        text-align: center;
        animation: upFade 0.7s ease both;
      }
      .nl-line {
        flex: 1;
        max-width: 180px;
        height: 1px;
        background: linear-gradient(90deg, transparent, #1F9BD9, transparent);
      }
      .nl-grid {
        overflow: hidden;
        margin: 55px 0 44px;
        padding-bottom: 20px;
        min-height: 450px;
      }
      .nl-track {
        display: flex;
        gap: 20px;
        width: max-content;
        animation: nl-marquee 40s linear infinite;
        will-change: transform;
        height: 100%;
      }
      .nl-grid:hover .nl-track,
      .nl-grid:focus-within .nl-track {
        animation-play-state: paused;
      }
      /* Touch devices (tablets/phones): swipeable list instead of marquee */
      @media (hover: none), (pointer: coarse) {
        .nl-grid {
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
        }
        .nl-track {
          animation: none;
        }
        .nl-card {
          scroll-snap-align: start;
        }
        .nl-card[aria-hidden='true'] {
          display: none;
        }
      }
      @keyframes nl-marquee {
        from {
          transform: translateX(0);
        }
        to {
          transform: translateX(-50%);
        }
      }
      .nl-card {
        --nl-ink: #10233d;
        --nl-muted: #5b6b80;
        --nl-line: rgba(15, 35, 60, 0.08);
        background: #ffffff;
        border-radius: var(--radius-lg);
        border: 1px solid var(--nl-line);
        overflow: hidden;
        display: flex;
        flex-direction: column;
        text-decoration: none;
        box-shadow:
          0 1px 2px rgba(15, 35, 60, 0.04),
          0 10px 26px rgba(15, 35, 60, 0.08);
        height: 420px;
        flex: 0 0 300px;
        transition:
          transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 0.35s ease,
          border-color 0.35s ease;
        will-change: transform;
      }
      .nl-card:hover,
      .nl-card:focus-visible {
        transform: translateY(-6px);
        border-color: rgba(31, 155, 217, 0.35);
        box-shadow:
          0 2px 4px rgba(15, 35, 60, 0.05),
          0 22px 44px rgba(15, 35, 60, 0.16);
      }
      .nl-card:focus-visible {
        outline: 2px solid #1f9bd9;
        outline-offset: 3px;
      }

      /* Photo: faces sit high in most press photos, so keep the top in frame. */
      .nl-img-wrap {
        position: relative;
        width: 100%;
        height: 230px;
        flex-shrink: 0;
        overflow: hidden;
        background: #e8eef5;
      }
      .nl-img-wrap img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 22%;
        transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .nl-card:hover .nl-img-wrap img,
      .nl-card:focus-visible .nl-img-wrap img {
        transform: scale(1.05);
      }
      .nl-img-wrap::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(10, 25, 45, 0.28) 0%, transparent 34%);
        pointer-events: none;
      }

      /* Category: a frosted chip with a coloured dot. */
      .nl-chip {
        position: absolute;
        top: 14px;
        left: 14px;
        z-index: 2;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        max-width: calc(100% - 28px);
        padding: 6px 12px 6px 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.9);
        -webkit-backdrop-filter: blur(8px);
        backdrop-filter: blur(8px);
        color: var(--nl-ink);
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        box-shadow: 0 4px 14px rgba(10, 25, 45, 0.18);
      }
      .nl-chip-dot {
        flex-shrink: 0;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #1f9bd9;
        box-shadow: 0 0 0 3px rgba(31, 155, 217, 0.18);
      }
      .nl-chip[data-cat='event'] .nl-chip-dot {
        background: #e2a91e;
        box-shadow: 0 0 0 3px rgba(226, 169, 30, 0.22);
      }
      .nl-chip[data-cat='announcement'] .nl-chip-dot {
        background: #ce1021;
        box-shadow: 0 0 0 3px rgba(206, 16, 33, 0.18);
      }

      /* Body: date, title, then the link on its own line at the foot. */
      .nl-body {
        position: relative;
        padding: 18px 20px 16px;
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        background: #ffffff;
      }
      /* A line in the colours of the flag runs along the top on hover. */
      .nl-body::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(90deg, #007fff 0 62%, #f7d618 62% 74%, #ce1021 74% 100%);
        transform: scaleX(0);
        transform-origin: left;
        transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .nl-card:hover .nl-body::before,
      .nl-card:focus-visible .nl-body::before {
        transform: scaleX(1);
      }
      .nl-date {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--nl-muted);
        font-size: 0.78rem;
        font-weight: 600;
        letter-spacing: 0.01em;
        margin-bottom: 8px;
      }
      .nl-date svg {
        width: 14px;
        height: 14px;
        color: #1f9bd9;
      }
      .nl-body h3 {
        font-size: 1.04rem;
        font-weight: 700;
        line-height: 1.45;
        color: var(--nl-ink);
        margin: 0;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
        transition: color 0.25s ease;
      }
      .nl-card:hover .nl-body h3,
      .nl-card:focus-visible .nl-body h3 {
        color: #0f5e9c;
      }
      .nl-link {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: auto;
        padding-top: 14px;
        border-top: 1px solid var(--nl-line);
        color: var(--accent-text);
        font-size: 0.86rem;
        font-weight: 700;
      }
      .nl-arr {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: rgba(31, 155, 217, 0.1);
        color: var(--accent-text);
        transition:
          background-color 0.3s ease,
          color 0.3s ease,
          transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .nl-card:hover .nl-arr,
      .nl-card:focus-visible .nl-arr {
        background: #1f9bd9;
        color: #ffffff;
        transform: translateX(3px);
      }
      @media (prefers-reduced-motion: reduce) {
        .nl-card,
        .nl-img-wrap img,
        .nl-body::before,
        .nl-arr {
          transition: none;
        }
        .nl-card:hover,
        .nl-card:focus-visible,
        .nl-card:hover .nl-img-wrap img,
        .nl-card:hover .nl-arr {
          transform: none;
        }
      }
      .nl-action {
        text-align: center;
      }
      .nl-btn {
        padding: 15px 48px;
        background: transparent;
        color: var(--accent-text);
        border: 1.5px solid #1f9bd9;
        border-radius: var(--radius-sm);
        font-size: 0.92rem;
        font-weight: 700;
        cursor: pointer;
        text-transform: capitalize;
        position: relative;
        overflow: hidden;
        transition: all 0.3s ease;
      }
      .nl-btn:hover {
        background: #1f9bd9;
        color: #fff;
        transform: translateY(-2px);
        box-shadow: 0 10px 30px rgba(31, 155, 217, 0.35);
      }
      .nl-btn::before {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(
          105deg,
          transparent 40%,
          rgba(255, 255, 255, 0.2) 50%,
          transparent 60%
        );
        transform: translateX(-120%) skewX(-20deg);
        pointer-events: none;
      }
      .nl-btn:hover::before {
        animation: shimmerSweep 0.6s ease forwards;
      }

      /* ━━━━━━━━━━━━━━ RESPONSIVE ━━━━━━━━━━━━━━ */
      @media (max-width: 1199px) {
        .container {
          padding: 0 28px;
        }
        .hero-body {
          padding-left: 280px;
        }
        .hero-h1 {
          font-size: 2.4rem;
        }
        .sec-title {
          font-size: 2rem;
        }
        .kf-grid {
          grid-template-columns: repeat(2, 1fr);
        }
        .offer-grid {
          grid-template-columns: repeat(2, 1fr);
        }
        .exp-grid {
          grid-template-columns: repeat(2, 1fr);
        }
        .pres-layout {
          grid-template-columns: 340px 1fr;
          gap: 64px;
        }
        .pres-media {
          height: 440px;
        }
      }
      @media (max-width: 1023px) {
        .hero {
          height: 500px;
        }
        .hero-h1 {
          font-size: 2rem;
        }
        .hero-body {
          padding-left: 200px;
        }
        .ql-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        .ql-divider {
          display: none;
        }
        .flip-inner {
          min-height: 120px;
        }
        .offer-section,
        .exp-section,
        .pres-section,
        .nl-section {
          padding: 56px 0;
        }
        .sec-title {
          font-size: 1.8rem;
        }
        .kf-grid {
          grid-template-columns: repeat(2, 1fr);
        }
        .ct-bar {
          flex-direction: column;
        }
        .ct-sep {
          width: 100%;
          height: 1px;
          background: linear-gradient(to right, transparent, rgba(191, 152, 116, 0.5), transparent);
        }
        .ct-item {
          padding: 22px 20px;
        }
        .pres-layout {
          grid-template-columns: 1fr;
          gap: 56px;
        }
        .pres-media {
          width: min(380px, calc(100% - 22px));
          margin: 0 auto;
          height: 460px;
        }
        .pres-slide {
          min-height: 0;
        }
      }
      @media (max-width: 767px) {
        .container {
          padding: 0 20px;
        }
        .hero-body {
          padding-left: 60px;
        }
        .hero {
          height: 460px;
        }
        .hero-h1 {
          font-size: 1.7rem;
        }
        .hero-tag {
          font-size: 0.72rem;
        }
        .hbtn {
          padding: 14px 30px;
          font-size: 0.85rem;
        }
        .hero-btns {
          gap: 10px;
        }
        .hero-nav {
          bottom: 20px;
        }
        .hero-controls {
          gap: 16px;
        }
        .h-arr {
          width: 40px;
          height: 40px;
        }
        .h-arr svg {
          width: 22px;
          height: 22px;
        }
        .h-dot {
          width: 38px;
        }
        .kf-grid {
          grid-template-columns: 1fr;
        }
        .ql-row {
          grid-template-columns: 1fr;
          gap: 12px;
        }
        .offer-grid {
          grid-template-columns: 1fr;
          gap: 20px;
        }
        .offer-section,
        .exp-section,
        .pres-section,
        .nl-section {
          padding: 46px 0;
        }
        .sec-title {
          font-size: 1.5rem;
        }
        .exp-section .sec-title {
          letter-spacing: 1.5px;
        }
        .exp-grid {
          grid-template-columns: 1fr;
          gap: 14px;
        }
        .nl-head {
          gap: 16px;
        }
        .nl-head h2 {
          font-size: 1.6rem;
          letter-spacing: 2px;
        }
        .nl-line {
          display: none;
        }
        .nl-grid {
          margin: 40px 0 36px;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
        }
        .nl-track {
          animation: none;
        }
        .nl-card {
          scroll-snap-align: start;
        }
        .nl-card[aria-hidden='true'] {
          display: none;
        }
        .pres-title {
          font-size: 1.7rem;
        }
        .pres-layout {
          gap: 32px;
        }
        .pres-media {
          width: calc(100% - 14px);
          margin: 0;
          height: auto;
          aspect-ratio: 4/5;
        }
        .pres-media::before {
          inset: 14px -14px -14px 14px;
        }
        .pres-media::after {
          top: -14px;
          left: -14px;
          width: 84px;
          height: 84px;
        }
        .pres-foot {
          justify-content: flex-start;
        }
        .pres-img-stage img {
          object-position: top center;
        }
      }
      @media (max-width: 575px) {
        .container {
          padding: 0 15px;
        }
        .hero-body {
          padding-left: 40px;
          padding-right: 24px;
        }
        .hero {
          height: 410px;
        }
        .hero-h1 {
          font-size: 1.4rem;
        }
        .hbtn {
          padding: 12px 24px;
          font-size: 0.8rem;
        }
        .h-dot {
          width: 32px;
          height: 4px;
        }
        .offer-section,
        .exp-section,
        .pres-section,
        .nl-section {
          padding: 36px 0;
        }
        .sec-title {
          font-size: 1.3rem;
        }
        .nl-head h2 {
          font-size: 1.4rem;
        }
      }
      @media (max-width: 374px) {
        .hero {
          height: 360px;
        }
        .hero-h1 {
          font-size: 1.2rem;
        }
        .sec-title {
          font-size: 1.2rem;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        *,
        *::before,
        *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 20px;
      }

      /* Hero Carousel */
      .hero-carousel {
        position: relative;
        width: 100%;
        overflow: hidden;
      }

      .hero-slide {
        position: relative;
        height: 600px;
        background-size: cover;
        background-position: center;
        display: flex;
        align-items: center;
        transition: background-image 0.8s ease;
      }

      .hero-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(
          90deg,
          rgba(0, 0, 0, 0.7) 0%,
          rgba(0, 0, 0, 0.45) 50%,
          rgba(0, 0, 0, 0.25) 100%
        );
      }

      .hero-content {
        position: relative;
        z-index: 2;
        width: 100%;
      }

      .hero-text {
        max-width: 650px;
        color: white;
        text-align: left;
      }

      .hero-subtitle {
        font-size: 0.75rem;
        font-weight: 700;
        letter-spacing: 2.5px;
        margin-bottom: 18px;
        text-transform: uppercase;
        text-align: left;
        color: #fcd116 !important; /* Bright yellow OK on dark background */
      }

      .hero-title {
        font-size: 2.8rem;
        font-weight: 700;
        line-height: 1.15;
        margin-bottom: 22px;
        color: white;
        text-transform: uppercase;
        text-align: left;
      }

      .hero-description {
        font-size: 0.95rem;
        line-height: 1.7;
        color: rgba(255, 255, 255, 0.95);
        margin-bottom: 35px;
        text-align: left;
      }

      .hero-actions {
        display: flex;
        align-items: center;
        gap: 14px;
        flex-wrap: wrap;
        justify-content: flex-start;
      }

      .hero-button {
        padding: 18px 46px;
        background-color: #ce1126;
        color: white;
        border: 1px solid rgba(255, 255, 255, 0.2);
        font-size: 1rem;
        font-weight: 700;
        letter-spacing: 0.5px;
        cursor: pointer;
        transition: all 0.3s ease;
        text-transform: capitalize;
        box-shadow: 0 12px 26px rgba(12, 18, 40, 0.35);
      }

      .hero-button:hover {
        background-color: #a00d1e;
        transform: translateY(-1px);
      }

      .hero-button.secondary {
        background-color: transparent;
        color: #ffffff;
        border-color: rgba(255, 255, 255, 0.55);
        box-shadow: 0 8px 18px rgba(12, 18, 40, 0.25);
      }

      .hero-button.secondary:hover {
        background-color: rgba(255, 255, 255, 0.12);
        border-color: rgba(255, 255, 255, 0.75);
      }

      .carousel-nav {
        position: absolute;
        bottom: 35px;
        left: 0;
        right: 0;
        z-index: 3;
      }

      .carousel-controls {
        display: flex;
        align-items: center;
        gap: 35px;
        justify-content: flex-start;
      }

      .nav-arrow {
        width: 48px;
        height: 48px;
        background-color: rgba(255, 255, 255, 0.15);
        border: 1px solid rgba(255, 255, 255, 0.6);
        border-radius: 50%;
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
      }

      .nav-arrow:hover {
        background-color: rgba(255, 255, 255, 0.25);
      }

      .nav-arrow svg {
        width: 26px;
        height: 26px;
      }

      .carousel-indicators {
        display: flex;
        gap: 18px;
      }

      .indicator {
        width: 55px;
        height: 5px;
        background-color: rgba(255, 255, 255, 0.35);
        border: none;
        cursor: pointer;
        transition: all 0.4s ease;
        border-radius: 3px;
      }

      .indicator.active {
        background-color: #1F9BD9; /* DRC blue */
      }

      /* Key Facts Section */
      .key-facts-section {
        background:
          radial-gradient(circle at top left, rgba(0, 127, 255, 0.12), transparent 55%),
          linear-gradient(180deg, #f8f6f2 0%, #ffffff 100%);
        padding: 64px 0 48px;
        border-bottom: 1px solid rgba(26, 41, 66, 0.08);
        --glass-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.58), rgba(255, 255, 255, 0.18));
        --glass-shadow: 0 16px 32px rgba(26, 41, 66, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.5);
      }

      .key-facts-header {
        display: flex;
        align-items: center;
        gap: 18px;
        margin-bottom: 10px;
      }

      .key-facts-line {
        width: 60px;
        height: 3px;
        background: #1F9BD9;
      }

      .key-facts-subtitle {
        font-size: 0.9rem;
        color: var(--accent-text) !important;
        margin: 0 0 28px;
        max-width: 720px;
        text-align: left;
        line-height: 1.6;
      }

      .key-facts-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 18px;
      }

      .glass-card {
        background: var(
          --glass-bg,
          linear-gradient(135deg, rgba(255, 255, 255, 0.62), rgba(255, 255, 255, 0.22))
        );
        border: none;
        box-shadow: var(
          --glass-shadow,
          0 16px 32px rgba(26, 41, 66, 0.14),
          inset 0 1px 0 rgba(255, 255, 255, 0.5)
        );
        backdrop-filter: var(--glass-blur, blur(14px) saturate(130%));
        -webkit-backdrop-filter: var(--glass-blur, blur(14px) saturate(130%));
      }

      .key-fact-card {
        border-radius: var(--radius-md);
        padding: 18px 18px 12px;
        border: 1px solid rgba(26, 41, 66, 0.08);
        box-shadow:
          0 18px 36px rgba(26, 41, 66, 0.12),
          inset 0 1px 0 rgba(255, 255, 255, 0.7);
        background: linear-gradient(165deg, rgba(255, 255, 255, 0.92), rgba(255, 255, 255, 0.7));
      }

      .key-fact-meta {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
      }

      .key-fact-meta h3 {
        font-size: 1rem;
        font-weight: 700;
        color: #1a1a1a;
        margin: 0;
        text-align: left;
        letter-spacing: 0.3px;
      }

      .key-fact-note {
        font-size: 0.75rem;
        color: var(--accent-text);
        text-transform: uppercase;
        letter-spacing: 1.5px;
        font-weight: 600;
        white-space: nowrap;
      }

      .key-fact-chart,
      .kf-chart {
        width: 100%;
        overflow: visible;
        display: block;
      }

      /* Quick Links Section */
      .quick-links-section {
        background: #f9fafb;
        position: relative;
        overflow: hidden;
        padding: 44px 0;
        --quick-link-width: 284px;
      }

      .quick-links-section .container {
        position: relative;
        z-index: 1;
      }

      .ql-section {
        --quick-link-width: 340px;
        --ql-bg: #f3f6fa;
        --ql-ink: #10233d;
        --ql-muted: #5b6b80;
      }

      .quick-links-marquee {
        overflow: hidden;
        position: relative;
        /* Room for the cards' lift and shadow inside the clipped strip. */
        padding: 8px 0 14px;
      }

      /* Soft fades at both ends, in the section's own colour. */
      .quick-links-marquee::before,
      .quick-links-marquee::after {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        width: 48px;
        z-index: 2;
        pointer-events: none;
      }

      .quick-links-marquee::before {
        left: 0;
        background: linear-gradient(90deg, var(--ql-bg) 0%, transparent 100%);
      }

      .quick-links-marquee::after {
        right: 0;
        background: linear-gradient(270deg, var(--ql-bg) 0%, transparent 100%);
      }

      .quick-links-container {
        display: flex;
        align-items: stretch;
        gap: 18px;
        width: max-content;
        animation: quick-links-marquee 36s linear infinite;
        will-change: transform;
      }

      .quick-links-marquee:hover .quick-links-container,
      .quick-links-marquee:focus-within .quick-links-container {
        animation-play-state: paused;
      }

      .quick-link-item {
        display: flex;
        align-items: center;
        gap: 16px;
        flex: 0 0 var(--quick-link-width);
        position: relative;
        padding: 14px 16px 14px 14px;
        border-radius: var(--radius-md);
        border: 1px solid rgba(15, 35, 60, 0.07);
        background: #ffffff;
        text-decoration: none;
        color: inherit;
        cursor: pointer;
        box-shadow:
          0 1px 2px rgba(15, 35, 60, 0.04),
          0 8px 20px rgba(15, 35, 60, 0.07);
        transition:
          transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
          border-color 0.3s ease,
          box-shadow 0.35s ease;
      }

      .quick-link-item:hover,
      .quick-link-item:focus-visible {
        transform: translateY(-4px);
        border-color: rgba(31, 155, 217, 0.35);
        box-shadow:
          0 2px 4px rgba(15, 35, 60, 0.05),
          0 16px 32px rgba(15, 35, 60, 0.13);
      }

      .quick-link-item:focus-visible {
        outline: 2px solid #1f9bd9;
        outline-offset: 3px;
      }

      /* Photo: one square size for all four, softly rounded. */
      .quick-link-icon {
        position: relative;
        width: 76px;
        height: 76px;
        flex-shrink: 0;
        border-radius: 14px;
        overflow: hidden;
        background: #e8eef5;
        box-shadow: 0 6px 14px rgba(15, 35, 60, 0.14);
      }

      .quick-link-icon::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        box-shadow: inset 0 0 0 1px rgba(15, 35, 60, 0.08);
        pointer-events: none;
      }

      .quick-link-icon img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .quick-link-item:hover .quick-link-icon img,
      .quick-link-item:focus-visible .quick-link-icon img {
        transform: scale(1.08);
      }

      .quick-link-content {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        text-align: left;
      }

      /* Title with a short bar in the flag's colours before it. */
      .quick-link-content h3 {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.74rem;
        font-weight: 800;
        color: var(--ql-ink);
        margin: 0 0 5px;
        text-transform: uppercase;
        letter-spacing: 0.09em;
        line-height: 1.25;
        text-align: left;
      }

      .quick-link-content h3::before {
        content: '';
        flex-shrink: 0;
        width: 14px;
        height: 3px;
        border-radius: 2px;
        background: linear-gradient(90deg, #007fff 0 62%, #f7d618 62% 76%, #ce1021 76% 100%);
      }

      .quick-link-content p {
        font-size: 0.84rem;
        color: var(--ql-muted);
        line-height: 1.5;
        margin: 0 0 8px;
        text-align: left;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .ql-go {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        align-self: flex-start;
        color: var(--accent-text);
        font-size: 0.82rem;
        font-weight: 700;
        line-height: 1.2;
      }

      .ql-go-arr {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: rgba(31, 155, 217, 0.1);
        transition:
          background-color 0.3s ease,
          color 0.3s ease,
          transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
      }

      .quick-link-item:hover .ql-go-arr,
      .quick-link-item:focus-visible .ql-go-arr {
        background: #1f9bd9;
        color: #ffffff;
        transform: translateX(3px);
      }

      @keyframes quick-links-marquee {
        from {
          transform: translateX(0);
        }
        to {
          transform: translateX(-50%);
        }
      }

      /* Fields of Expertise */
      .expertise-section {
        position: relative;
        padding: 90px 0;
        background: transparent !important;
        overflow: hidden;
      }

      /*
    .style-hr {
      background: #FCD116 !important;
      color: var(--accent-text) !important;
      border: none !important;
      height: 1px !important;
      width: auto !important;
    }
    */

      .expertise-section::before {
        content: '';
        position: absolute;
        inset: 0;
        background: repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.04) 0,
          rgba(255, 255, 255, 0.04) 1px,
          transparent 1px,
          transparent 120px
        );
        opacity: 0.25;
        pointer-events: none;
      }

      .expertise-header {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 24px;
        margin-bottom: 12px;
        text-transform: uppercase;
      }

      .expertise-line {
        width: 180px;
        height: 1px;
        background: linear-gradient(90deg, transparent, #1F9BD9, transparent);
      }

      .expertise-section .section-title {
        color: black;
        font-size: clamp(1.8rem, 2.2vw, 2.6rem);
        letter-spacing: 3px;
        font-weight: 700;
        text-align: center;
      }

      .expertise-section .section-subtitle {
        text-align: center;
        font-size: 0.95rem;
        line-height: 1.7;
        margin: 12px auto 52px;
        max-width: 720px;
      }

      .expertise-subtitle {
        text-align: center;
        margin-left: auto;
        margin-right: auto;
        color: var(--accent-text) !important;
      }

      .practice-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 18px;
        max-width: 1200px;
        margin: 0 auto;
      }

      @property --float-y {
        syntax: '<length>';
        inherits: false;
        initial-value: 0px;
      }


      .practice-card:hover {
        transform: translateY(calc(-6px + var(--float-y))) scale(1.01);
        box-shadow: 0 16px 36px rgba(0, 127, 255, 0.25);
        border-color: rgba(0, 127, 255, 0.85);
      }

      .practice-card:focus-visible {
        outline: 2px solid rgba(0, 127, 255, 0.9);
        outline-offset: 3px;
      }

      .practice-icon {
        width: 54px;
        height: 54px;
        color: var(--accent-text); /* DRC blue */
        flex-shrink: 0;
        border-radius: 50%; /* Circle */
        background: transparent;
        border: 1px solid #1F9BD9; /* Blue border */
        display: flex;
        align-items: center;
        justify-content: center;
        transition:
          transform 0.35s ease,
          box-shadow 0.35s ease;
      }

      .practice-card:hover .practice-icon {
        transform: translateY(-3px) rotate(-2deg);
        box-shadow: 0 10px 20px rgba(0, 127, 255, 0.3);
      }

      .practice-icon svg {
        width: 32px;
        height: 32px;
      }


      .practice-header {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 10px;
      }

      .practice-content h3 {
        font-size: 1.05rem;
        font-weight: 700;
        margin: 0;
        color: #1a1a1a;
        line-height: 1.2;
        text-align: left;
      }

      .practice-content {
        display: flex;
        flex-direction: column;
        height: 100%;
        text-align: left;
      }

      .practice-desc {
        font-size: 0.88rem;
        color: #6a6a6a;
        line-height: 1.6;
        margin: 0 0 12px 0;
        text-align: left;
      }

      .practice-content ul {
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .practice-content li {
        display: flex;
        align-items: baseline;
        gap: 10px;
        padding: 6px 0;
        color: #5b5b5b;
        font-size: 0.9rem;
        position: relative;
        line-height: 1.55;
        text-align: left;
      }

      .practice-content li::before {
        content: '•';
        position: static;
        flex: 0 0 auto;
        color: var(--accent);
        font-weight: bold;
        font-size: 1rem;
        line-height: 1;
      }

      .practice-cta {
        margin-top: auto;
        padding-top: 16px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 0.8rem;
        font-weight: 700;
        color: var(--accent);
        text-transform: uppercase;
        letter-spacing: 1px;
        text-decoration: none; /* Remove underline */
      }

      .practice-cta::after {
        content: '→';
        font-size: 0.95rem;
      }

      .accent-civil {
        --accent: #1F9BD9;
      }
      .accent-family {
        --accent: #1F9BD9;
      }
      .accent-public {
        --accent: #1F9BD9;
      }
      .accent-labor {
        --accent: #1F9BD9;
      }
      .accent-criminal {
        --accent: #1F9BD9;
      }
      .accent-property {
        --accent: #1F9BD9;
      }








      /* Contact Info */
      .contact-info-section {
        background: #ffffff;
      }

      .contact-bar {
        display: flex;
        align-items: stretch;
      }

      .contact-item {
        flex: 1;
        text-align: center;
        padding: 35px 20px;
        border: 1px solid rgba(31, 155, 217, 0.2);
        border-radius: var(--radius-md);
        background: #ffffff;
        box-shadow: 0 2px 8px rgba(31, 155, 217, 0.06);
        transition: box-shadow 0.25s ease, border-color 0.25s ease;
      }
      .contact-item:hover {
        border-color: rgba(31, 155, 217, 0.35);
        box-shadow: 0 4px 16px rgba(31, 155, 217, 0.1);
      }

      .contact-item h3 {
        font-size: 0.9rem;
        font-weight: 600;
        margin-bottom: 10px;
        color: #1a1a1a;
        text-align: center;
      }

      .contact-item p {
        font-size: 0.85rem;
        color: #4b5563;
        text-align: center;
      }

      .contact-divider {
        width: 2px;
        background: linear-gradient(to bottom, transparent, rgba(0, 127, 255, 0.7), transparent);
      }

      /* President Section */
      .president-section {
        padding: 90px 0;
        background: #ececf1;
        position: relative;
        overflow: hidden;
      }

      .president-section::before {
        content: '';
        position: absolute;
        inset: 0;
        background:
          radial-gradient(circle at 85% 10%, rgba(0, 127, 255, 0.15), transparent 55%),
          radial-gradient(circle at 10% 80%, rgba(252, 209, 22, 0.08), transparent 55%);
        pointer-events: none;
      }

      .president-content {
        display: grid;
        grid-template-columns: 420px 1fr;
        gap: 70px;
        align-items: center;
        position: relative;
        z-index: 1;
      }

      .president-image-wrapper {
        border-radius: var(--radius-md);
        overflow: hidden;
        box-shadow: 0 20px 40px rgba(20, 28, 40, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.7);
        background: #fff;
        height: 520px;
        position: relative;
      }



      .president-text {
        background: transparent;
        padding: 36px 38px;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        height: 520px;
        display: flex;
        flex-direction: column;
        text-align: left;
      }


      .president-text h2::after {
        content: '';
        position: absolute;
        left: 0;
        bottom: 0;
        width: 70px;
        height: 3px;
        background: linear-gradient(90deg, #1F9BD9, transparent);
      }






      .president-learn-btn:hover {
        background-color: #1F9BD9;
        color: white;
      }


      .pagination-dot {
        width: 12px;
        height: 12px;
        background-color: #d0d0d0;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        padding: 0;
        transition: all 0.3s ease;
      }

      .pagination-dot.active {
        background-color: #1F9BD9;
        transform: scale(1.1);
      }




      /* Newsletter */
      .newsletter-section {
        padding: 80px 0;
        background: #ffffff;
        color: #1a1a1a;
        position: relative;
        overflow: hidden;
        --glass-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.05));
        --glass-shadow: 0 16px 34px rgba(11, 18, 42, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.4);
      }

      .newsletter-section::before {
        content: '';
        position: absolute;
        inset: 0;
        background:
          radial-gradient(circle at 20% 20%, rgba(0, 127, 255, 0.08), transparent 45%),
          radial-gradient(circle at 80% 10%, rgba(44, 62, 80, 0.05), transparent 55%);
        pointer-events: none;
        z-index: 0;
      }

      .newsletter-section .container {
        position: relative;
        z-index: 1;
      }

      .newsletter-header {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 40px;
        margin-bottom: 15px;
      }

      .newsletter-header h2 {
        font-size: 2.4rem;
        font-weight: 700;
        color: #1a1a1a;
        margin: 0;
        letter-spacing: 4px;
        text-shadow: none;
        text-align: center;
      }

      .header-line {
        flex: 1;
        max-width: 200px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(0, 127, 255, 0.75), transparent);
      }

      .newsletter-grid {
        --news-card-width: 270px;
        overflow: hidden;
        margin-bottom: 50px;
        margin-top: 60px;
        padding-bottom: 10px;
      }



      .news-card {
        position: relative;
        background-color: #ffffff;
        border-radius: var(--radius-lg);
        overflow: hidden;
        transition:
          transform 0.3s ease,
          box-shadow 0.3s ease;
        display: flex;
        flex-direction: column;
        border: none;
        flex: 0 0 var(--news-card-width);
        box-shadow:
          0 6px 16px rgba(0, 0, 0, 0.12),
          0 2px 6px rgba(0, 0, 0, 0.08);
        height: 380px;
      }


      .news-card:hover {
        transform: translateY(-6px);
        box-shadow:
          0 16px 32px rgba(0, 0, 0, 0.18),
          0 8px 16px rgba(0, 0, 0, 0.12);
      }

      .news-image {
        position: relative;
        width: 100%;
        height: 220px;
        overflow: hidden;
        border-radius: var(--radius-lg) var(--radius-lg) 0 0;
        background: #f5f5f5;
      }

      .news-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        border-radius: var(--radius-lg) var(--radius-lg) 0 0;
        transition: transform 0.4s ease;
      }

      .news-card:hover .news-image img {
        transform: scale(1.05);
      }

      .news-content {
        padding: 24px 22px 22px;
        color: #1a1a1a;
        flex: 1;
        display: flex;
        flex-direction: column;
        background: #ffffff;
        text-align: left;
        position: relative;
      }

      .news-date {
        position: absolute;
        top: 16px;
        left: 16px;
        background: rgba(197, 122, 69, 0.95);
        color: #ffffff !important;
        font-weight: 700;
        font-size: 0.625rem;
        padding: 8px 16px;
        border-radius: var(--radius-sm);
        text-transform: uppercase;
        letter-spacing: 0.5px;
        z-index: 2;
        backdrop-filter: blur(6px);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        white-space: nowrap;
      }

      .news-content h3 {
        font-size: 1.1rem;
        font-weight: 700;
        line-height: 1.45;
        color: #1a1a1a;
        margin: 0 0 18px 0;
        text-align: left;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        min-height: 3rem;
      }

      .read-more-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--accent-text);
        font-size: 0.875rem;
        font-weight: 700;
        text-decoration: none;
        margin-top: auto;
        padding-top: 8px;
        align-self: flex-start;
        transition:
          gap 0.3s ease,
          color 0.3s ease;
      }

      .read-more-link svg {
        transition: transform 0.3s ease;
        width: 16px;
        height: 16px;
      }

      .read-more-link:hover {
        color: #0066cc;
        gap: 10px;
      }

      .read-more-link:hover svg {
        transform: translateX(4px);
      }

      .newsletter-actions {
        text-align: center;
      }

      .newsletter-learn-btn {
        padding: 16px 50px;
        background: transparent;
        color: var(--accent-text);
        border: 1px solid #1F9BD9;
        font-size: 0.95rem;
        font-weight: 700;
        cursor: pointer;
        text-transform: capitalize;
        transition: all 0.3s ease;
      }

      .newsletter-learn-btn:hover {
        background: #1F9BD9;
        color: white;
      }

      /* Footer */
      .footer-section {
        background-color: transparent;
      }

      .footer-main {
        background: #ececf1;
        color: #55645c;
        padding: 60px 0 40px;
        position: relative;
        /* border-top: 1px solid rgba(255, 255, 255, 0.8); */
      }

      .footer-main::before {
        content: '';
        position: absolute;
        inset: 0;
        background:
          radial-gradient(circle at 50% 0%, rgba(0, 127, 255, 0.18), transparent 55%),
          linear-gradient(
            90deg,
            rgba(255, 255, 255, 0.3),
            transparent 45%,
            rgba(255, 255, 255, 0.2)
          );
        pointer-events: none;
      }

      .footer-main::after {
        content: '';
        position: absolute;
        inset: 0;
        background: repeating-linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.25) 0,
          rgba(255, 255, 255, 0.25) 1px,
          transparent 1px,
          transparent 140px
        );
        opacity: 0.15;
        pointer-events: none;
      }

      .footer-logo-wrapper {
        position: absolute;
        top: -46px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #ffffff, #f1f5fb);
        width: 120px;
        height: 120px;
        display: flex;
        align-items: center;
        justify-content: center;
        clip-path: polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%);
        box-shadow:
          0 18px 36px rgba(12, 18, 40, 0.22),
          inset 0 1px 0 rgba(255, 255, 255, 0.8);
        border: 1px solid rgba(255, 255, 255, 0.9);
      }

      .footer-logo-wrapper img {
        max-width: 64%;
        max-height: 80%;
        object-fit: contain;
      }

      .footer-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 50px;
        padding-top: 40px;
        position: relative;
        z-index: 1;
      }

      .footer-column {
        text-align: left;
      }

      .footer-column h3 {
        color: #1a1a1a;
        font-size: 1.1rem;
        font-weight: 600;
        margin-bottom: 20px;
        text-transform: uppercase;
        letter-spacing: 1.2px;
        position: relative;
        display: inline-flex;
        padding-bottom: 10px;
        text-align: left;
      }

      .footer-column h3::after {
        content: '';
        position: absolute;
        left: 0;
        bottom: 0;
        width: 36px;
        height: 2px;
        background: linear-gradient(90deg, #1F9BD9, transparent);
      }

      .footer-column p {
        font-size: 0.9rem;
        line-height: 1.8;
        margin: 5px 0;
        color: #4f5b66;
        text-align: left;
      }

      .footer-column ul {
        list-style: none;
        padding: 0;
      }

      .footer-column ul li {
        margin-bottom: 12px;
        text-align: left;
      }

      .footer-column ul li a {
        color: #4f5b66;
        text-decoration: none;
        font-size: 0.9rem;
        transition: color 0.3s ease;
        text-align: left;
      }

      .footer-column ul li a:hover {
        color: var(--accent-text);
        text-decoration: underline;
        text-underline-offset: 4px;
      }

      .footer-bottom {
        background: #ffffff;
        padding: 16px 0 !important;
        border-top: 1px solid rgba(26, 41, 66, 0.08);
      }

      .footer-bottom-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
      }

      .social-icons {
        display: flex;
        gap: 15px;
      }

      .social-icon {
        width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #ffffff;
        border-radius: 50%;
        color: #1f2937;
        border: 1px solid rgba(0, 127, 255, 0.35);
        box-shadow: 0 6px 14px rgba(10, 16, 32, 0.12);
        text-decoration: none;
        transition: all 0.3s ease;
      }

      .social-icon:hover {
        background-color: #1F9BD9;
        border-color: #1F9BD9;
        color: #ffffff;
      }

      .social-icon svg {
        width: 16px;
        height: 16px;
      }

      .copyright {
        font-size: 0.85rem;
        color: #555;
        text-align: center;
      }

      .privacy-link {
        color: #555;
        text-decoration: none;
        font-size: 0.85rem;
        transition: color 0.3s ease;
      }

      .privacy-link:hover {
        color: var(--accent-text);
      }

      /* ========================================
       RESPONSIVE DESIGN - MEDIA QUERIES
       ======================================== */

      /* Large Tablets & Small Desktops (1024px - 1199px) */
      @media (max-width: 1199px) {
        .container {
          padding: 0 30px;
        }

        .hero-title {
          font-size: 2.4rem;
        }

        .section-title {
          font-size: 2rem;
        }

        .key-facts-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .offer-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 25px;
        }

        .practice-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }

        .newsletter-grid {
          --news-card-width: 280px;
        }

        .president-content {
          grid-template-columns: 380px 1fr;
          gap: 50px;
        }
      }

      /* Tablets (768px - 1023px) */
      @media (max-width: 1023px) {
        .hero-slide {
          height: 500px;
        }

        .hero-title {
          font-size: 2rem;
        }

        .hero-description {
          font-size: 0.9rem;
        }

        .carousel-controls {
          gap: 20px;
        }

        .nav-arrow {
          width: 42px;
          height: 42px;
        }

        .offer-section,
        .expertise-section,
        .president-section,
        .newsletter-section {
          padding: 56px 0;
        }

        .section-title {
          font-size: 1.8rem;
        }

        .key-facts-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .key-fact-chart {
          height: 220px;
        }

        .expertise-line {
          width: 100px;
        }

        .practice-card {
          padding: 28px 24px;
          min-height: auto;
        }

        .contact-bar {
          flex-direction: column;
        }

        .contact-divider {
          width: 100%;
          height: 1px;
          background: linear-gradient(to right, transparent, #1F9BD9, transparent);
        }

        .contact-item {
          padding: 25px 20px;
        }

        .president-content {
          grid-template-columns: 1fr;
          gap: 40px;
        }

        .president-image-wrapper {
          max-width: 400px;
          margin: 0 auto;
        }

        .newsletter-header h2 {
          font-size: 2rem;
        }

        .footer-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 40px;
        }
      }

      /* Mobile Landscape & Small Tablets (576px - 767px) */
      @media (max-width: 767px) {
        .container {
          padding: 0 20px;
        }

        .hero-slide {
          height: 450px;
        }

        .hero-title {
          font-size: 1.6rem;
        }

        .hero-subtitle {
          font-size: 0.7rem;
          letter-spacing: 1.5px;
        }

        .hero-description {
          font-size: 0.85rem;
          margin-bottom: 25px;
        }

        .hero-button {
          padding: 14px 30px;
          font-size: 0.85rem;
        }

        .hero-actions {
          gap: 10px;
        }

        .carousel-nav {
          bottom: 20px;
        }

        .carousel-controls {
          gap: 15px;
        }

        .nav-arrow {
          width: 38px;
          height: 38px;
        }

        .nav-arrow svg {
          width: 22px;
          height: 22px;
        }

        .indicator {
          width: 40px;
        }

        .key-facts-grid {
          grid-template-columns: 1fr;
        }

        .key-fact-chart {
          height: 210px;
        }

        .key-facts-section {
          padding: 50px 0 36px;
        }

        .key-fact-card {
          padding: 16px;
        }

        .key-fact-meta {
          flex-direction: column;
          align-items: flex-start;
          gap: 6px;
        }

        .key-fact-note {
          white-space: normal;
        }

        .ql-section {
          --quick-link-width: 300px;
        }

        .quick-link-icon {
          width: 64px;
          height: 64px;
        }

        .quick-link-content h3 {
          font-size: 0.85rem;
          margin-bottom: 6px;
        }

        .quick-link-content p {
          font-size: 0.8rem;
          line-height: 1.45;
          margin-bottom: 4px;
        }

        .offer-section,
        .expertise-section,
        .president-section,
        .newsletter-section {
          padding: 50px 0;
        }

        .section-title {
          font-size: 1.5rem;
        }

        .section-subtitle {
          font-size: 0.85rem;
        }

        .offer-grid {
          grid-template-columns: 1fr;
          gap: 20px;
        }

        .offer-card {
          padding: 20px;
        }

        .expertise-header {
          gap: 15px;
          flex-wrap: wrap;
        }

        .expertise-line {
          width: 60px;
        }

        .practice-grid {
          grid-template-columns: 1fr;
          gap: 15px;
        }

        .practice-card {
          padding: 24px 20px;
          gap: 15px;
        }

        .practice-icon {
          width: 48px;
          height: 48px;
        }

        .practice-content h3 {
          font-size: 0.95rem;
        }

        .practice-desc {
          font-size: 0.85rem;
        }

        .practice-content li {
          font-size: 0.85rem;
        }

        .president-text h2 {
          font-size: 1.6rem;
          margin-bottom: 20px;
        }

        .president-text p {
          font-size: 0.9rem;
        }

        .newsletter-header {
          gap: 20px;
          flex-direction: column;
        }

        .header-line {
          max-width: 100px;
          display: none;
        }

        .newsletter-header h2 {
          font-size: 1.6rem;
          letter-spacing: 2px;
        }

        .newsletter-grid {
          --news-card-width: 260px;
          gap: 25px;
          margin-top: 40px;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          padding-bottom: 16px;
          margin-bottom: 30px;
          -webkit-overflow-scrolling: touch;
          scrollbar-color: rgba(0, 127, 255, 0.35) transparent;
        }

        .newsletter-grid::-webkit-scrollbar {
          height: 6px;
        }

        .newsletter-grid::-webkit-scrollbar-thumb {
          background: rgba(0, 127, 255, 0.35);
          border-radius: 999px;
        }


        .news-card {
          scroll-snap-align: start;
        }

        .news-card[aria-hidden='true'] {
          display: none;
        }

        .news-content {
          padding: 22px 18px;
        }

        .news-content h3 {
          font-size: 0.95rem;
        }

        .footer-logo-wrapper {
          width: 100px;
          height: 100px;
          top: -35px;
        }

        .footer-grid {
          grid-template-columns: 1fr;
          gap: 35px;
          padding-top: 30px;
        }

        .footer-bottom-content {
          flex-direction: column;
          gap: 15px;
          text-align: center;
        }

        .social-icons {
          justify-content: center;
        }
      }

      /* Mobile Portrait (up to 575px) */
      @media (max-width: 575px) {
        .container {
          padding: 0 15px;
        }

        .hero-slide {
          height: 400px;
        }

        .hero-title {
          font-size: 1.4rem;
          margin-bottom: 15px;
        }

        .hero-subtitle {
          font-size: 0.65rem;
          margin-bottom: 12px;
        }

        .hero-description {
          font-size: 0.8rem;
          margin-bottom: 20px;
        }

        .hero-button {
          padding: 12px 25px;
          font-size: 0.8rem;
        }

        .hero-actions {
          gap: 8px;
        }

        .carousel-controls {
          gap: 12px;
        }

        .nav-arrow {
          width: 36px;
          height: 36px;
        }

        .indicator {
          width: 35px;
          height: 4px;
        }

        .quick-links-section {
          padding: 20px 0;
        }

        .key-facts-grid {
          grid-template-columns: 1fr;
        }

        .key-fact-card {
          padding: 14px 14px 10px;
        }

        .key-fact-meta h3 {
          font-size: 0.95rem;
        }

        .key-fact-note {
          font-size: 0.7rem;
        }

        .key-fact-chart {
          height: 190px;
        }

        .ql-section {
          --quick-link-width: 280px;
        }

        .quick-link-item {
          padding: 12px;
          gap: 12px;
        }

        .quick-link-icon {
          width: 60px;
          height: 60px;
        }

        .quick-link-content h3 {
          font-size: 0.85rem;
          margin-bottom: 5px;
        }

        .quick-link-content p {
          font-size: 0.8rem;
          line-height: 1.4;
          margin-bottom: 4px;
        }

        .read-more-link {
          padding: 8px 12px;
          border-radius: 999px;
          background: rgba(0, 127, 255, 0.12);
        }

        .offer-section,
        .expertise-section,
        .president-section,
        .newsletter-section {
          padding: 36px 0;
        }

        .section-title {
          font-size: 1.3rem;
        }

        .section-subtitle {
          font-size: 0.8rem;
          margin-bottom: 35px;
        }

        .offer-header {
          gap: 12px;
        }

        .offer-line {
          width: 40px;
          height: 2px;
        }

        .offer-card {
          padding: 18px;
        }

        .offer-icon {
          width: 40px;
          height: 40px;
        }

        .offer-card h3 {
          font-size: 0.85rem;
        }

        .offer-card p {
          font-size: 0.8rem;
        }

        .expertise-header {
          gap: 12px;
        }

        .expertise-line {
          width: 40px;
        }

        .expertise-section .section-title {
          font-size: 1.3rem;
          letter-spacing: 1.5px;
        }

        .expertise-section .section-subtitle {
          font-size: 0.85rem;
          margin-bottom: 35px;
        }

        .practice-card {
          padding: 20px 16px;
        }

        .practice-icon {
          width: 44px;
          height: 44px;
        }

        .practice-icon svg {
          width: 28px;
          height: 28px;
        }

        .practice-content h3 {
          font-size: 0.9rem;
        }

        .practice-desc {
          font-size: 0.8rem;
        }

        .practice-content li {
          font-size: 0.8rem;
        }

        .practice-cta {
          font-size: 0.75rem;
        }

        .contact-item {
          padding: 20px 15px;
        }

        .contact-item h3 {
          font-size: 0.85rem;
        }

        .contact-item p {
          font-size: 0.8rem;
        }

        .president-text h2 {
          font-size: 1.4rem;
        }

        .president-text p {
          font-size: 0.85rem;
          line-height: 1.7;
        }

        .president-learn-btn {
          padding: 12px 30px;
          font-size: 0.85rem;
        }

        .newsletter-header h2 {
          font-size: 1.4rem;
        }

        .newsletter-grid {
          --news-card-width: 230px;
          margin-top: 30px;
          gap: 20px;
        }

        .news-image {
          height: 180px;
        }

        .news-content {
          padding: 20px 16px;
        }

        .news-date {
          font-size: 0.7rem;
        }

        .news-content h3 {
          font-size: 0.9rem;
        }

        .read-more-link {
          font-size: 0.8rem;
        }

        .newsletter-learn-btn {
          padding: 14px 40px;
          font-size: 0.85rem;
        }

        .footer-main {
          padding: 50px 0 30px;
        }

        .footer-logo-wrapper {
          width: 90px;
          height: 90px;
          top: -30px;
        }

        .footer-grid {
          gap: 30px;
        }

        .footer-column h3 {
          font-size: 1rem;
        }

        .footer-column p,
        .footer-column ul li a {
          font-size: 0.85rem;
        }

        .footer-bottom {
          padding: 20px 0;
        }

        .copyright,
        .privacy-link {
          font-size: 0.8rem;
        }

        .social-icon {
          width: 32px;
          height: 32px;
        }
      }

      /* Extra Small Devices (up to 374px) */
      @media (max-width: 374px) {
        .hero-slide {
          height: 350px;
        }

        .hero-title {
          font-size: 1.2rem;
        }

        .hero-subtitle {
          font-size: 0.6rem;
        }

        .hero-description {
          font-size: 0.75rem;
        }

        .section-title {
          font-size: 1.2rem;
        }

        .practice-card {
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .practice-content li {
          text-align: left;
        }
      }

      /* Reduce Motion for Accessibility */
      @media (prefers-reduced-motion: reduce) {


        .hero-slide,
        .quick-link-item,
        .news-card,
        .nav-arrow,
        .hero-button,
        .president-learn-btn,
        .newsletter-learn-btn {
          transition: none;
        }


        .quick-links-container {
          animation: none;
        }


      }

      /* ── Dark Mode ── */
      :host-context([data-theme="dark"]) .page-wrap { background: #1a2332; }

      /* Key Facts */
      :host-context([data-theme="dark"]) .kf-section { background: linear-gradient(180deg, #243447, #1a2332); border-color: #2d4156; }
      :host-context([data-theme="dark"]) .kf-section .sec-sub { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .kf-card { background: var(--card-bg); }
      :host-context([data-theme="dark"]) .kf-meta h3 { color: #e4eaf0; }

      /* Section headers */
      :host-context([data-theme="dark"]) .sec-title { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .sec-sub { color: #9fb0c3; }

      /* Quick Links */
      :host-context([data-theme="dark"]) .ql-section { border-color: #2d4156; }
      :host-context([data-theme="dark"]) .ql-info h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .ql-info p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .ql-cta { color: #4fc3f7; }

      /* Quick Link marquee cards */
      :host-context([data-theme="dark"]) .ql-section { --ql-bg: #1a2332; --ql-ink: #e4eaf0; --ql-muted: #9fb0c3; }
      :host-context([data-theme="dark"]) .quick-link-item {
        background: #243447;
        border-color: rgba(255, 255, 255, 0.07);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
      }
      :host-context([data-theme="dark"]) .quick-link-item:hover,
      :host-context([data-theme="dark"]) .quick-link-item:focus-visible {
        border-color: rgba(79, 195, 247, 0.4);
        box-shadow: 0 16px 32px rgba(0, 0, 0, 0.45);
      }
      :host-context([data-theme="dark"]) .quick-link-icon { background: #1b2a3a; box-shadow: 0 6px 14px rgba(0, 0, 0, 0.35); }
      :host-context([data-theme="dark"]) .ql-go { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .ql-go-arr { background: rgba(79, 195, 247, 0.14); }
      :host-context([data-theme="dark"]) .quick-link-item:hover .ql-go-arr { background: #4fc3f7; color: #0b1626; }

      /* Offer */
      :host-context([data-theme="dark"]) .offer-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .offer-section .sec-sub { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .o-card { background: #243447; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .o-card:hover { box-shadow: 0 8px 20px rgba(0,0,0,0.5); }
      :host-context([data-theme="dark"]) .o-card h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .o-card p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .o-card { --oc-soft: rgba(79, 195, 247, 0.14); }
      :host-context([data-theme="dark"]) .o-num { color: rgba(255, 255, 255, 0.06); }
      :host-context([data-theme="dark"]) .o-card:hover .o-icon { color: #0b1626; }

      /* Expertise */
      :host-context([data-theme="dark"]) .exp-section .sec-sub { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .exp-card { background: #243447; box-shadow: 0 10px 30px rgba(0,0,0,0.35); }
      :host-context([data-theme="dark"]) .exp-icon-wrap h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .exp-desc { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .exp-list li { color: #9fb0c3; }

      /* Contact */
      :host-context([data-theme="dark"]) .ct-section { background: #243447; }
      :host-context([data-theme="dark"]) .ct-text h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .ct-text p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .ct-item:hover { background: rgba(79,195,247,0.05); }
      :host-context([data-theme="dark"]) .ct-sep { background: linear-gradient(to bottom, transparent, rgba(79,195,247,0.4), transparent); }

      /* President */
      :host-context([data-theme="dark"]) .pres-section {
        --pres-ink: #e4eaf0;
        --pres-text: #9fb0c3;
        --pres-line: rgba(255, 255, 255, 0.1);
        background: linear-gradient(180deg, #1d2b3c 0%, #1a2332 100%);
      }
      :host-context([data-theme="dark"]) .pres-media::before { border-color: rgba(79, 195, 247, 0.3); }
      :host-context([data-theme="dark"]) .pres-media::after { background-image: radial-gradient(rgba(79, 195, 247, 0.4) 1.5px, transparent 1.6px); }
      :host-context([data-theme="dark"]) .pres-img-stage { box-shadow: 0 30px 60px -18px rgba(0, 0, 0, 0.6); }
      :host-context([data-theme="dark"]) .pres-caption { background: rgba(26, 35, 50, 0.85); }
      :host-context([data-theme="dark"]) .pres-caption span:last-child,
      :host-context([data-theme="dark"]) .pres-eyebrow { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .pres-eyebrow { background: rgba(79, 195, 247, 0.12); }
      :host-context([data-theme="dark"]) .pres-btn { box-shadow: 0 10px 22px -8px rgba(0, 0, 0, 0.6); }
      :host-context([data-theme="dark"]) .pres-arrow { background: #243447; color: #e4eaf0; }
      :host-context([data-theme="dark"]) .pres-arrow:hover { background: #4fc3f7; border-color: #4fc3f7; color: #0b1626; }
      :host-context([data-theme="dark"]) .pres-dot { background: rgba(255, 255, 255, 0.16); }
      :host-context([data-theme="dark"]) .pres-dot.on { background: rgba(79, 195, 247, 0.2); }
      :host-context([data-theme="dark"]) .pres-dot-fill { background: #4fc3f7; }

      /* Newsletter / News */
      :host-context([data-theme="dark"]) .nl-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .feature-img-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .nl-head h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .nl-card { --nl-ink: #e4eaf0; --nl-muted: #9fb0c3; --nl-line: rgba(255,255,255,0.08); background: #243447; box-shadow: 0 10px 26px rgba(0,0,0,0.35); }
      :host-context([data-theme="dark"]) .nl-card:hover,
      :host-context([data-theme="dark"]) .nl-card:focus-visible { border-color: rgba(79,195,247,0.4); box-shadow: 0 22px 44px rgba(0,0,0,0.5); }
      :host-context([data-theme="dark"]) .nl-body { background: #243447; }
      :host-context([data-theme="dark"]) .nl-card:hover .nl-body h3 { color: #81d4fa; }
      :host-context([data-theme="dark"]) .nl-img-wrap { background: #1b2a3a; }
      :host-context([data-theme="dark"]) .nl-chip { background: rgba(16, 28, 44, 0.82); }
      :host-context([data-theme="dark"]) .nl-date svg { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .nl-link { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .nl-arr { background: rgba(79,195,247,0.14); color: #4fc3f7; }
      :host-context([data-theme="dark"]) .nl-card:hover .nl-arr { background: #4fc3f7; color: #0b1626; }
      /* News area: placeholder cards while loading, message when nothing can be shown */
      .nl-skeletons {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 20px;
        margin: 55px 0 44px;
      }
      .nl-skel-card {
        border-radius: var(--radius-lg);
        background: #ffffff;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
        overflow: hidden;
        padding-bottom: 22px;
      }
      .nl-skel-img,
      .nl-skel-line {
        background: linear-gradient(90deg, #eef2f6 0%, #f7f9fb 50%, #eef2f6 100%);
        background-size: 200% 100%;
        animation: nlShimmer 1.4s ease-in-out infinite;
      }
      .nl-skel-img { height: 190px; }
      .nl-skel-line { height: 14px; border-radius: var(--radius-sm); margin: 20px 20px 0; }
      .nl-skel-line.short { width: 45%; margin-top: 12px; }
      @keyframes nlShimmer {
        from { background-position: 200% 0; }
        to { background-position: -200% 0; }
      }
      @media (prefers-reduced-motion: reduce) {
        .nl-skel-img, .nl-skel-line { animation: none; }
      }
      .nl-message {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
        max-width: 520px;
        margin: 48px auto 36px;
        padding: 36px 28px;
        border: 1px dashed #c9d6e3;
        border-radius: var(--radius-md);
        background: #f7f9fb;
        text-align: center;
      }
      .nl-message-icon { width: 40px; height: 40px; color: var(--accent-text); }
      .nl-message p { margin: 0; color: #4a5565; font-size: 1rem; line-height: 1.6; }
      .nl-retry {
        font: inherit;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--accent-text);
        background: none;
        border: 0;
        padding: 8px 12px;
        cursor: pointer;
        text-decoration: underline;
        text-underline-offset: 3px;
      }
      @media (max-width: 991px) {
        .nl-skeletons { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .nl-skel-card:nth-child(n + 3) { display: none; }
      }
      @media (max-width: 575px) {
        .nl-skeletons { grid-template-columns: 1fr; margin: 40px 0 36px; }
        .nl-skel-card:nth-child(n + 2) { display: none; }
      }
      :host-context([data-theme="dark"]) .nl-skel-card { background: #243447; box-shadow: none; }
      :host-context([data-theme="dark"]) .nl-skel-img,
      :host-context([data-theme="dark"]) .nl-skel-line {
        background-image: linear-gradient(90deg, #2d4156 0%, #36506b 50%, #2d4156 100%);
      }
      :host-context([data-theme="dark"]) .nl-message { background: #1f2d3d; border-color: #36506b; }
      :host-context([data-theme="dark"]) .nl-message p { color: #c3cfdb; }
      /* ── Shared button look (variables live in styles.css) ── */
      .ce-aside .nl-btn.ce-cta {
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        min-height: var(--btn-height); padding: 0 28px; border-radius: var(--btn-radius);
        font-size: var(--btn-font-size); font-weight: var(--btn-font-weight);
        letter-spacing: normal; text-transform: none; text-decoration: none; line-height: 1.2;
        background: var(--btn-primary-bg); background-image: none; color: var(--btn-primary-text);
        border: 1.5px solid var(--btn-primary-bg); box-shadow: none;
      }
      .ce-aside .nl-btn.ce-cta:hover {
        background: var(--btn-primary-bg-hover); border-color: var(--btn-primary-bg-hover);
        color: var(--btn-primary-text); box-shadow: 0 8px 20px rgba(15, 90, 133, 0.25);
      }
      :host-context([data-theme="dark"]) .ce-aside .nl-btn.ce-cta { background: var(--btn-primary-bg); color: var(--btn-primary-text); border-color: var(--btn-primary-bg); }
      :host-context([data-theme="dark"]) .ce-aside .nl-btn.ce-cta:hover { background: var(--btn-primary-bg-hover); border-color: var(--btn-primary-bg-hover); color: var(--btn-primary-text); }
      .nl-btn:not(.ce-cta) {
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        min-height: var(--btn-height); padding: 0 28px; border-radius: var(--btn-radius);
        font-size: var(--btn-font-size); font-weight: var(--btn-font-weight);
        letter-spacing: normal; text-transform: none; text-decoration: none; line-height: 1.2;
        background: transparent; color: var(--btn-outline); border: 1.5px solid var(--btn-outline);
      }
      .nl-btn:not(.ce-cta):hover { background: var(--btn-outline); color: var(--btn-outline-hover-text); border-color: var(--btn-outline); }
      :host-context([data-theme="dark"]) .nl-btn:not(.ce-cta) { background: transparent; color: var(--btn-outline); border-color: var(--btn-outline); }
      :host-context([data-theme="dark"]) .nl-btn:not(.ce-cta):hover { background: var(--btn-outline); color: var(--btn-outline-hover-text); }
      .exp-cta, .practice-cta, .quick-link-action, .president-learn-btn, .newsletter-learn-btn { text-transform: none; letter-spacing: normal; }
      .nl-btn::before { display: none; }
      /* ── Shared section titles and spacing (variables live in styles.css) ── */
      .nl-head h2,
      .sec-title,
      .exp-section .sec-title,
      .pres-title {
        font-size: var(--section-title-size);
        font-weight: var(--section-title-weight);
        color: var(--section-title-color);
        letter-spacing: var(--section-title-tracking);
        line-height: var(--section-title-line);
      }
      .nl-section,
      .feature-img-section,
      .offer-section,
      .exp-section,
      .pres-section,
      .kf-section {
        padding-top: var(--section-space);
        padding-bottom: var(--section-space);
      }

      /* ── Shared card look (variables live in styles.css) ── */
      .o-card { border-radius: var(--card-radius) !important; border: var(--card-border); box-shadow: var(--card-shadow); }
      .o-card { padding: var(--card-padding); }
      .o-card, .exp-card { transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease; }
      .o-card:hover, .exp-card:hover { box-shadow: var(--card-shadow-hover); }
      @media (hover: hover) and (prefers-reduced-motion: no-preference) {
        .o-card:hover, .exp-card:hover { transform: translateY(var(--card-lift)); }
      }
      .exp-card { border-radius: var(--card-radius); border: var(--card-border); border-top: 3px solid var(--accent); box-shadow: var(--card-shadow); }
      /* ── Pause button for the moving strips ── */
      .ticker-controls { display: flex; justify-content: flex-end; margin: 0 0 10px; }
      .ticker-toggle {
        display: inline-flex; align-items: center; justify-content: center;
        width: 44px; height: 44px; padding: 0; border-radius: 50%;
        border: 1.5px solid var(--btn-outline); background: transparent; color: var(--btn-outline);
        cursor: pointer; transition: background 0.2s ease, color 0.2s ease;
      }
      .ticker-toggle:hover { background: var(--btn-outline); color: var(--btn-outline-hover-text); }
      .ticker-toggle:focus-visible { outline: 3px solid var(--btn-outline); outline-offset: 2px; }
      :host-context([data-theme="dark"]) .ticker-toggle { border-color: var(--btn-outline); color: var(--btn-outline); }
      :host-context([data-theme="dark"]) .ticker-toggle:hover { background: var(--btn-outline); color: var(--btn-outline-hover-text); }
      .nl-grid.is-paused .nl-track,
      .quick-links-marquee.is-paused .quick-links-container { animation-play-state: paused; }
      /* Pause/play icon. The two bars are each four points; where the browser can animate
         a path's shape they slide into the two halves of the play triangle. Elsewhere the
         bars and the triangle simply swap. */
      .tt-icon path { fill: currentColor; stroke: currentColor; stroke-width: 1.2; stroke-linejoin: round; }
      .tt-play { opacity: 0; }
      .ticker-toggle.is-paused .tt-a,
      .ticker-toggle.is-paused .tt-b { opacity: 0; }
      .ticker-toggle.is-paused .tt-play { opacity: 1; }
      @supports (d: path('M0 0')) {
        .tt-play { display: none; }
        .tt-a { d: path('M6 5L10 5L10 19L6 19Z'); }
        .tt-b { d: path('M14 5L18 5L18 19L14 19Z'); }
        .ticker-toggle.is-paused .tt-a { opacity: 1; d: path('M8 5L13.5 8.5L13.5 15.5L8 19Z'); }
        .ticker-toggle.is-paused .tt-b { opacity: 1; d: path('M13.5 8.5L19 12L19 12L13.5 15.5Z'); }
        @media (prefers-reduced-motion: no-preference) {
          .tt-a, .tt-b { transition: d 0.35s cubic-bezier(0.65, 0, 0.35, 1); }
        }
      }
      /* The news strip does not move on touch screens, and nothing moves when reduced motion is on */
      @media (hover: none), (pointer: coarse) { .ticker-controls--news { display: none; } }
      @media (prefers-reduced-motion: reduce) { .ticker-controls { display: none; } }




    `,
  ],
})
export class HomeComponent implements OnInit, AfterViewInit {
  private heroIntervalId?: number;
  private presIntervalId?: number;
  private slideTransitionTimeoutId?: number;
  private heroTransitionToken = 0;
  private ceCardObserver?: IntersectionObserver;
  private offerObserver?: IntersectionObserver;

  private readonly i18n = inject(I18nService);
  private readonly http = inject(HttpClient);

  private readonly chartMonths = computed(() => monthLabels(this.i18n.activeLang(), LAST_SIX_MONTHS));

  protected readonly volumeChart = computed<ChartConfig>(() => ({
    kind: 'bar',
    categories: this.chartMonths(),
    series: [
      {
        name: this.i18n.translate('home.keyFacts.cards.volume.title'),
        data: [420, 460, 510, 470, 530, 590],
        color: '#1F9BD9',
      },
    ],
  }));

  protected readonly processingChart = computed<ChartConfig>(() => {
    this.i18n.activeLang();
    return {
      kind: 'line',
      categories: [1, 2, 3, 4].map((n) => this.i18n.translate('home.keyFacts.quarter', { n })),
      unit: this.i18n.translate('home.keyFacts.days'),
      series: [
        {
          name: this.i18n.translate('home.keyFacts.cards.processing.title'),
          data: [92, 84, 76, 68],
          color: '#3D8FC4',
          darkColor: '#82BCDC',
        },
      ],
    };
  });

  protected readonly decisionsChart = computed<ChartConfig>(() => {
    this.i18n.activeLang();
    const t = (k: string) => this.i18n.translate(`home.keyFacts.cards.decisions.types.${k}`);
    return {
      kind: 'donut',
      categories: [t('civil'), t('public'), t('labor'), t('other')],
      colors: ['#1F9BD9', '#4A9FFF', '#CE1126', '#82BCDC'],
      series: [{ name: this.i18n.translate('home.keyFacts.cards.decisions.title'), data: [38, 27, 18, 17], color: '#1F9BD9' }],
    };
  });
  private readonly destroyRef = inject(DestroyRef);
  private readonly apiUrl = 'https://patient-wonder-production.up.railway.app/api/posts';
  private readonly fallbackImage =
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=600&fit=crop&auto=format&q=60';

  @ViewChild('ceLayout') ceLayout?: ElementRef<HTMLElement>;
  @ViewChild('offerGrid') offerGrid?: ElementRef<HTMLElement>;
  currentSlide = signal(0);
  prevHeroSlide = signal(0);
  isSlideTransitioning = signal(false);
  currentPresSlide = signal(0);
  readonly newsletterPosts = signal<HomeNewsPost[]>([]);
  /** What the home news area shows: placeholder cards, the ticker, or a short message. */
  readonly newsState = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  /** Visitors can stop the two moving strips (news and shortcuts) with one button. */
  readonly tickersPaused = signal(false);
  /** Tips the 3D balance: 1 toward "advise" (left pan), -1 toward "judge" (right pan). */
  readonly balanceLean = signal(0);

  ql = [
    {
      key: 'news',
      img: 'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_pad,b_auto:predominant,w_160,h_160,q_auto,f_auto/v1774366565/news_dmugrc.jpg',
      title: 'home.quickLinks.items.news.title',
      body: 'home.quickLinks.items.news.body',
      action: 'home.quickLinks.items.news.action',
    },
    {
      key: 'excerpts',
      img: 'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_fill,g_auto,w_160,h_160,q_auto,f_auto/v1774365470/extraits_de_roles_jtffkz.jpg',
      title: 'home.quickLinks.items.excerpts.title',
      body: 'home.quickLinks.items.excerpts.body',
      action: 'home.quickLinks.items.excerpts.action',
    },
    {
      key: 'report',
      img: 'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_fill,g_auto,w_160,h_160,q_auto,f_auto/v1774366744/signalement_cfkcii.jpg',
      title: 'home.quickLinks.items.report.title',
      body: 'home.quickLinks.items.report.body',
      action: 'home.quickLinks.items.report.action',
    },
    {
      key: 'appt',
      img: 'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_fill,g_auto,w_160,h_160,q_auto,f_auto/v1774367046/prendre_rendez_vous_q1twgk.jpg',
      title: 'home.quickLinks.items.appointment.title',
      body: 'home.quickLinks.items.appointment.body',
      action: 'home.quickLinks.items.appointment.action',
    },
  ];

  heroSlides: HeroSlide[] = [
    { id:1, titleKey:'home.hero.slides.1.title', subtitleKey:'home.hero.slides.1.subtitle', descriptionKey:'home.hero.slides.1.body', buttonKey:'home.hero.slides.1.cta', image:'https://res.cloudinary.com/dhqvb8wbn/image/upload/v1772019774/Accueil_Site_1_qzidwt.jpg' },
    { id:2, titleKey:'home.hero.slides.2.title', subtitleKey:'home.hero.slides.2.subtitle', descriptionKey:'home.hero.slides.2.body', buttonKey:'home.hero.slides.2.cta', image:'https://res.cloudinary.com/dhqvb8wbn/image/upload/v1772545211/BATIMENTS.jpg_gbz5ea.jpg' },
    { id:3, titleKey:'home.hero.slides.3.title', subtitleKey:'home.hero.slides.3.subtitle', descriptionKey:'home.hero.slides.3.body', buttonKey:'home.hero.slides.3.cta', image:'https://res.cloudinary.com/dhqvb8wbn/image/upload/v1772545434/BATIMENT_2.jpg_rvmjqd.jpg' },
  ];

  presSlides: PresidentSlide[] = [
    { id:1, titleKey:'home.president.slides.1.title', image:'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772555485/Brigitte_NSENSELE_wa_NSENSELE_OK.jpg_ndsjzg.jpg', paragraphKeys:['home.president.slides.1.paragraphs.1','home.president.slides.1.paragraphs.2','home.president.slides.1.paragraphs.3'] },
    { id:2, titleKey:'home.president.slides.2.title', image:'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772555485/Brigitte_NSENSELE_wa_NSENSELE_OK.jpg_ndsjzg.jpg', paragraphKeys:['home.president.slides.2.paragraphs.1','home.president.slides.2.paragraphs.2','home.president.slides.2.paragraphs.3'] },
    { id:3, titleKey:'home.president.slides.3.title', image:'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772555485/Brigitte_NSENSELE_wa_NSENSELE_OK.jpg_ndsjzg.jpg', paragraphKeys:['home.president.slides.3.paragraphs.1','home.president.slides.3.paragraphs.2','home.president.slides.3.paragraphs.3'] },
  ];

  ngOnInit() {
    this.heroIntervalId = window.setInterval(() => this.nextSlide(), 7000);
    this.presIntervalId = window.setInterval(() => this.nextPresSlide(), 8000);
    this.loadNewsletterPosts();
    this.destroyRef.onDestroy(() => {
      if (this.heroIntervalId) window.clearInterval(this.heroIntervalId);
      if (this.presIntervalId) window.clearInterval(this.presIntervalId);
      if (this.slideTransitionTimeoutId) window.clearTimeout(this.slideTransitionTimeoutId);
    });
  }

  ngAfterViewInit() {
    this.initCeCardReveal();
    this.initOfferIcons();
    this.destroyRef.onDestroy(() => {
      this.ceCardObserver?.disconnect();
      this.ceCardObserver = undefined;
      this.offerObserver?.disconnect();
      this.offerObserver = undefined;
    });
  }



  ripple(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const rip = document.createElement('span');
    const size = Math.max(r.width, r.height) * 2;
    rip.style.cssText = `position:absolute;width:${size}px;height:${size}px;border-radius:50%;background:rgba(255,255,255,.35);transform:scale(0);left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px;animation:rippleAnim .6s ease-out forwards;pointer-events:none;z-index:10;`;
    const style = document.createElement('style');
    style.textContent = '@keyframes rippleAnim{to{transform:scale(1);opacity:0;}}';
    document.head.appendChild(style);
    el.style.position = 'relative';
    el.style.overflow = 'hidden';
    el.appendChild(rip);
    setTimeout(() => {
      rip.remove();
      style.remove();
    }, 700);
  }
  flipToggle(e: MouseEvent) {
    const card = e.currentTarget as HTMLElement;
    card.classList.toggle('flipped');
  }

  arrHover(e: MouseEvent, enter: boolean) {
    const el = e.currentTarget as HTMLElement;
    if (enter) {
      el.style.transform = 'translateZ(8px) scale(1.12)';
    } else {
      el.style.transform = '';
    }
  }

  ctPop(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    const box = el.querySelector<HTMLElement>('.ct-icon-box');
    if (box) box.style.transform = 'translateY(-7px) rotateY(18deg) rotateX(12deg)';
  }

  ctUnpop(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    const box = el.querySelector<HTMLElement>('.ct-icon-box');
    if (box) box.style.transform = '';
  }

  nextSlide() {
    const next = this.currentSlide() === this.heroSlides.length - 1 ? 0 : this.currentSlide() + 1;
    this.transitionToSlide(next);
  }
  prevSlide() {
    const next = this.currentSlide() === 0 ? this.heroSlides.length - 1 : this.currentSlide() - 1;
    this.transitionToSlide(next);
  }
  gotoSlide(i: number) {
    this.transitionToSlide(i);
  }

  /** Full-width hero photo sized to the screen: 640, 1200 or 1920 px wide (same steps as the preload in index.html). */
  private readonly heroWidth = (() => {
    const needed = (typeof window === 'undefined' ? 1920 : window.innerWidth * (window.devicePixelRatio || 1));
    return [640, 1200, 1920].find((w) => w >= needed) ?? 1920;
  })();

  responsiveHeroBg(url: string): string {
    if (!url || !url.includes('cloudinary.com')) {
      return `url('${url}')`;
    }
    return `url('${url.replace('/upload/', `/upload/w_${this.heroWidth},q_auto,f_auto/`)}')`;
  }

  /** `manual` restarts the 8 s timer, so a picked slide gets its full time (and its pill fills in step). */
  nextPresSlide(manual = false) {
    this.currentPresSlide.update((c) => (c === this.presSlides.length - 1 ? 0 : c + 1));
    if (manual) this.restartPresTimer();
  }
  prevPresSlide() {
    this.currentPresSlide.update((c) => (c === 0 ? this.presSlides.length - 1 : c - 1));
    this.restartPresTimer();
  }
  gotoPresSlide(i: number) {
    this.currentPresSlide.set(i);
    this.restartPresTimer();
  }
  private restartPresTimer() {
    if (this.presIntervalId) window.clearInterval(this.presIntervalId);
    this.presIntervalId = window.setInterval(() => this.nextPresSlide(), 8000);
  }

  private transitionToSlide(nextIndex: number) {
    if (nextIndex === this.currentSlide()) {
      return;
    }

    const reduceMotion =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

    if (this.slideTransitionTimeoutId) {
      window.clearTimeout(this.slideTransitionTimeoutId);
      this.slideTransitionTimeoutId = undefined;
    }

    const targetImage = this.heroSlides[nextIndex]?.image;
    const token = ++this.heroTransitionToken;

    const applyTransition = () => {
      if (token !== this.heroTransitionToken) {
        return;
      }

      this.prevHeroSlide.set(this.currentSlide());
      this.currentSlide.set(nextIndex);

      if (reduceMotion) {
        this.isSlideTransitioning.set(false);
        return;
      }

      this.isSlideTransitioning.set(true);
      this.slideTransitionTimeoutId = window.setTimeout(() => {
        this.isSlideTransitioning.set(false);
        this.slideTransitionTimeoutId = undefined;
      }, 900);
    };

    if (!targetImage || typeof Image === 'undefined') {
      applyTransition();
      return;
    }

    const preload = new Image();
    preload.onload = applyTransition;
    preload.onerror = applyTransition;
    preload.src = targetImage;
    if (preload.complete) {
      applyTransition();
    }
  }

  /** Plays the "Conseil d'État expliqué simplement" card's staggered reveal once it scrolls into view. */
  private initCeCardReveal() {
    const card = this.ceLayout?.nativeElement;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!card || reduceMotion || typeof IntersectionObserver === 'undefined') return;

    card.classList.add('ce-ready');
    this.ceCardObserver = new IntersectionObserver(
      (entries, observer) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          this.ceCardObserver = undefined;
          card.classList.add('ce-in');
        }
      },
      { threshold: 0.2 },
    );
    this.ceCardObserver.observe(card);
  }

  /**
   * Draws each "Ce que nous offrons" icon in as its card scrolls into view. Cards that
   * arrive together (side by side on wide screens) follow one another through --i.
   */
  private initOfferIcons() {
    const grid = this.offerGrid?.nativeElement;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!grid || reduceMotion || typeof IntersectionObserver === 'undefined') return;

    grid.classList.add('offer-ready');
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('.o-card'));
    let left = cards.length;
    this.offerObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('offer-in');
          observer.unobserve(entry.target);
          if (--left === 0) {
            observer.disconnect();
            this.offerObserver = undefined;
          }
        }
      },
      { threshold: 0.5 },
    );
    cards.forEach((card) => this.offerObserver!.observe(card));
  }

  toggleTickers() {
    this.tickersPaused.update((paused) => !paused);
  }

  retryNews() {
    this.loadNewsletterPosts();
  }

  private loadNewsletterPosts() {
    this.newsState.set('loading');
    this.http.get<PostsResponse>(this.apiUrl).subscribe({
      next: (response) => {
        const posts = (response?.posts ?? [])
          .sort((a, b) => this.getTimestamp(b.date) - this.getTimestamp(a.date))
          .slice(0, 8)
          .map((post) => this.mapPostToHomePost(post));
        this.newsletterPosts.set(posts);
        this.newsState.set(posts.length ? 'ready' : 'empty');
      },
      error: () => {
        this.newsletterPosts.set([]);
        this.newsState.set('error');
      },
    });
  }

  private mapPostToHomePost(post: ApiPost): HomeNewsPost {
    const title = post.title?.trim() || 'Untitled';
    const category = post.category?.trim() || 'General';
    const image = post.image_url?.trim() || this.fallbackImage;
    return {
      id: post.id,
      title,
      category,
      image,
      date: this.formatDate(post.date),
      link: post.external_link?.trim() || undefined,
      ...newsCategory(category),
    };
  }

  private formatDate(dateValue?: string | null): string {
    if (!dateValue) {
      return '';
    }
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) {
      return '';
    }
    const lang = this.i18n.activeLang();
    return new Intl.DateTimeFormat(lang, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  }

  private getTimestamp(dateValue?: string | null): number {
    if (!dateValue) {
      return 0;
    }
    const parsed = new Date(dateValue);
    return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
  }
}

type ApiPost = {
  id: number;
  title?: string | null;
  category?: string | null;
  image_url?: string | null;
  date?: string | null;
  external_link?: string | null;
};

type PostsResponse = {
  posts?: ApiPost[];
};

/** The feed's categories, in English or French, mapped to their wording on the site. */
const NEWS_CATEGORIES: Record<string, { group: string; key: string }> = {
  news: { group: 'news', key: 'header.nav.news' },
  actualite: { group: 'news', key: 'header.nav.news' },
  actualites: { group: 'news', key: 'header.nav.news' },
  event: { group: 'event', key: 'news.insights.topics.series.events' },
  events: { group: 'event', key: 'news.insights.topics.series.events' },
  evenement: { group: 'event', key: 'news.insights.topics.series.events' },
  evenements: { group: 'event', key: 'news.insights.topics.series.events' },
  announcement: { group: 'announcement', key: 'home.newsletter.categories.announcements' },
  announcements: { group: 'announcement', key: 'home.newsletter.categories.announcements' },
  annonce: { group: 'announcement', key: 'home.newsletter.categories.announcements' },
  annonces: { group: 'announcement', key: 'home.newsletter.categories.announcements' },
};

/** Looks a category up ignoring case and accents; any other category shows as sent. */
function newsCategory(category: string): { categoryKey?: string; categoryGroup?: string } {
  const id = category
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  const match = NEWS_CATEGORIES[id];
  return match ? { categoryKey: match.key, categoryGroup: match.group } : {};
}

type HomeNewsPost = {
  id: number;
  title: string;
  category: string;
  /** Translation key for the category, when there is one. */
  categoryKey?: string;
  /** news, event or announcement: sets the colour of the chip's dot. */
  categoryGroup?: string;
  image: string;
  date: string;
  link?: string;
};
