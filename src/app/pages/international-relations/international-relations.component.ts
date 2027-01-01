import {
  AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef,
  ElementRef, OnInit, ViewChild, computed, inject, signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { I18nPipe } from '../../i18n/i18n.pipe';
import { FooterComponent } from '../../components/footer/footer.component';
import { CooperationGlobeComponent } from './globe/cooperation-globe.component';
import { PARTNERS, PARTNER_SOURCE_URL } from './globe/globe.data';
import { I18nService } from '../../i18n/i18n.service';
import { InViewDirective } from '../../directives/in-view.directive';

@Component({
  selector: 'app-international-relations',
  imports: [CommonModule, RouterLink, I18nPipe, FooterComponent, CooperationGlobeComponent, InViewDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-wrap page-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-overlay"></div>
        <div class="container">
          <div class="hero-grid">
            <div class="hero-title">
              <h1 class="intl-hero-title" [innerHTML]="'international.hero.title' | i18n"></h1>
            </div>
            <div class="vertical-line"></div>
            <div class="hero-description">
              <p>{{ 'international.hero.body' | i18n }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Stats Section -->
      <section class="stats-section">
        <div class="container">
          <div class="stats-grid">
            <div class="stat-item" style="--i:0">
              <div class="stat-number">2</div>
              <div class="stat-divider"></div>
              <div class="stat-label">{{ 'international.stats.associations' | i18n }}</div>
            </div>
            <div class="stat-separator"></div>
            <div class="stat-item" style="--i:1">
              <div class="stat-number">50+</div>
              <div class="stat-divider"></div>
              <div class="stat-label">{{ 'international.stats.partners' | i18n }}</div>
            </div>
            <div class="stat-separator"></div>
            <div class="stat-item" style="--i:2">
              <div class="stat-number">100+</div>
              <div class="stat-divider"></div>
              <div class="stat-label">{{ 'international.stats.exchanges' | i18n }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Cooperation globe: AHJUCAF member countries, with arcs from Kinshasa -->
      <section class="globe-section" aria-labelledby="globe-title">
        <div class="container">
          <div class="globe-grid">
            <div class="globe-text">
              <div class="section-header">
                <div class="header-line anim-line"></div>
                <h2 id="globe-title" class="anim-up">{{ 'international.globe.title' | i18n }}</h2>
              </div>
              <p class="globe-body">{{ 'international.globe.body' | i18n: { count: partnerCount } }}</p>
              <ul class="globe-legend">
                <li><span class="legend-dot legend-dot--home"></span>{{ 'international.globe.legendHome' | i18n }}</li>
                <li><span class="legend-dot legend-dot--member"></span>{{ 'international.globe.legendMember' | i18n }}</li>
              </ul>
              <p class="globe-hint">{{ 'international.globe.hint' | i18n }}</p>
              <details class="globe-list">
                <summary>{{ 'international.globe.listToggle' | i18n: { count: partnerCount } }}</summary>
                <p class="globe-list-hint">{{ 'international.globe.listHint' | i18n }}</p>
                <ul>
                  @for (partner of partnerNames(); track partner.code) {
                    <li>
                      <button
                        type="button"
                        class="globe-country"
                        [attr.aria-pressed]="pinnedCode() === partner.code"
                        (mouseenter)="hoverCode.set(partner.code)"
                        (mouseleave)="hoverCode.set(null)"
                        (focus)="hoverCode.set(partner.code)"
                        (blur)="hoverCode.set(null)"
                        (click)="togglePin(partner.code)"
                      >{{ partner.name }}</button>
                    </li>
                  }
                </ul>
                <p class="globe-source">
                  {{ 'international.globe.source' | i18n }}
                  <a [href]="sourceUrl" target="_blank" rel="noopener noreferrer">ahjucaf.org</a>
                </p>
              </details>
            </div>
            <app-cooperation-globe #coopGlobe [focus]="focusCode()"></app-cooperation-globe>
          </div>
        </div>
      </section>

      <!-- International Judicial Networks Section -->
      <section class="networks-section">
        <div class="container">
          <div class="section-header">
            <div class="header-line anim-line"></div>
            <h2 class="anim-up">{{ 'international.networks.title' | i18n }}</h2>
          </div>
          <p class="section-subtitle anim-up a-d1">{{ 'international.networks.subtitle' | i18n }}</p>

          <div class="network-cards">
            <div class="network-card glass-card" style="--i:0">
              <div class="card-accent"></div>
              <div class="card-content">
                <h3>AHJUCAF</h3>
                <p class="network-full-name">{{ 'international.networks.ahjucaf.name' | i18n }}</p>
                <p class="network-description">{{ 'international.networks.ahjucaf.body' | i18n }}</p>
              </div>
            </div>

            <div class="network-card glass-card" style="--i:1">
              <div class="card-accent"></div>
              <div class="card-content">
                <h3>AA-HJF</h3>
                <p class="network-full-name">{{ 'international.networks.aahjf.name' | i18n }}</p>
                <p class="network-description">{{ 'international.networks.aahjf.body' | i18n }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- International Cooperation Domains Section -->
      <section class="cooperation-section">
        <div class="container">
          <div class="section-header centered">
            <div class="header-line-left anim-line-c"></div>
            <h2 class="anim-up">{{ 'international.domains.title' | i18n }}</h2>
            <div class="header-line-right anim-line-c"></div>
          </div>
          <p class="section-subtitle centered anim-up a-d1">{{ 'international.domains.subtitle' | i18n }}</p>

          <div class="domain-grid" appInView>
            <div class="domain-card glass-card" style="--i:0">
              <div class="domain-header">
                <div class="domain-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path pathLength="1" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                  </svg>
                </div>
                <h3>{{ 'international.domains.dialogue.title' | i18n }}</h3>
              </div>
              <p>{{ 'international.domains.dialogue.body' | i18n }}</p>
            </div>

            <div class="domain-card glass-card" style="--i:1">
              <div class="domain-header">
                <div class="domain-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path pathLength="1" d="M12 20h9"></path>
                    <path pathLength="1" d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                  </svg>
                </div>
                <h3>{{ 'international.domains.assistance.title' | i18n }}</h3>
              </div>
              <p>{{ 'international.domains.assistance.body' | i18n }}</p>
            </div>

            <div class="domain-card glass-card" style="--i:2">
              <div class="domain-header">
                <div class="domain-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path pathLength="1" d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle pathLength="1" cx="9" cy="7" r="4"></circle>
                    <path pathLength="1" d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path pathLength="1" d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                  </svg>
                </div>
                <h3>{{ 'international.domains.capacity.title' | i18n }}</h3>
              </div>
              <p>{{ 'international.domains.capacity.body' | i18n }}</p>
            </div>

            <div class="domain-card glass-card" style="--i:3">
              <div class="domain-header">
                <div class="domain-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle pathLength="1" cx="12" cy="12" r="10"></circle>
                    <line pathLength="1" x1="2" y1="12" x2="22" y2="12"></line>
                    <path pathLength="1" d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                  </svg>
                </div>
                <h3>{{ 'international.domains.forums.title' | i18n }}</h3>
              </div>
              <p>{{ 'international.domains.forums.body' | i18n }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Collaboration Section -->
      <section class="collaboration-section">
        <div class="container">
          <div class="collaboration-content">
            <div class="collaboration-text">
              <h2>{{ 'international.collaboration.title' | i18n }}</h2>
              <p class="section-subtitle">{{ 'international.collaboration.body' | i18n }}</p>
            </div>
            <a class="contact-btn mag-btn" routerLink="/steps">
              <span>{{ 'international.collaboration.cta' | i18n }}</span>
            </a>
          </div>
        </div>
      </section>

      <app-footer></app-footer>
    </div>
  `,
  styles: [`
    /* General Reset */
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    .page-container {
      background: white;
      min-height: 100vh;
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }

    /* Hero Section */
    .hero-section {
      background-image: url('/assets/international-hero.webp');
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      background-color: #1E2E45;
      color: white;
      padding: 120px 0;
      position: relative;
      overflow: hidden;
    }

    /* Fixed background only on desktop pointers; janky scroll on tablets/touch */
    @media (hover: hover) and (pointer: fine) {
      .hero-section {
        background-attachment: fixed;
      }
    }

    .hero-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: var(--banner-overlay);
      z-index: 1;
    }

    .hero-overlay::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background:
        radial-gradient(circle at 20% 30%, rgba(31, 155, 217, 0.18) 0%, transparent 50%),
        radial-gradient(circle at 80% 70%, rgba(31, 155, 217, 0.15) 0%, transparent 50%),
        radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.03) 0%, transparent 60%);
      z-index: 2;
    }

    .hero-section .container {
      position: relative;
      z-index: 3;
    }

    .hero-grid {
      display: grid;
      grid-template-columns: 1fr auto 1.3fr;
      gap: 60px;
      align-items: center;
    }

    .hero-title h1 {
      font-size: 4rem;
      font-weight: 700;
      line-height: 1.15;
      margin: 0;
      letter-spacing: 3px;
      color: white;
      text-shadow: 0 2px 20px rgba(0, 0, 0, 0.3);
    }

    .hero-title h1.intl-hero-title {
      margin: 0;
      font-size: clamp(1.8rem, 4vw, 2.9rem);
      font-weight: 700;
      letter-spacing: 2px;
      color: #ffffff;
    }

    .vertical-line {
      width: 3px;
      height: 180px;
      background: linear-gradient(
        180deg,
        transparent 0%,
        rgba(255, 255, 255, 0.8) 15%,
        rgba(31, 155, 217, 0.9) 50%,
        rgba(255, 255, 255, 0.8) 85%,
        transparent 100%
      );
      display: block;
      box-shadow: 0 0 20px rgba(31, 155, 217, 0.4);
    }

    .hero-description p {
      font-size: 1.05rem;
      line-height: 1.9;
      opacity: 0.95;
      margin: 0;
      font-weight: 300;
      text-shadow: 0 1px 10px rgba(0, 0, 0, 0.2);
    }

    /* Stats Section */
    .stats-section {
      background: linear-gradient(180deg, #e8eef7 0%, #f5f8fc 100%);
      padding: 60px 0;
      border-bottom: 1px solid rgba(31, 155, 217, 0.1);
    }

    .stats-grid {
      display: flex;
      justify-content: space-around;
      align-items: center;
      gap: 40px;
    }

    .stat-item {
      text-align: center;
      flex: 1;
    }

    .stat-number {
      font-size: 3.5rem;
      font-weight: 700;
      color: #1E2E45;
      margin-bottom: 15px;
      line-height: 1;
    }

    .stat-divider {
      width: 60px;
      height: 2px;
      background: linear-gradient(90deg, transparent, #1F9BD9, transparent);
      margin: 15px auto;
    }

    .stat-label {
      font-size: 0.9rem;
      color: #666;
      line-height: 1.5;
      max-width: 220px;
      margin: 0 auto;
    }

    .stat-separator {
      width: 1px;
      height: 80px;
      background: linear-gradient(180deg, transparent, #1F9BD9, transparent);
      flex-shrink: 0;
    }

    /* Networks Section */
    .networks-section {
      padding: 100px 0;
      background: white;
    }

    .section-header {
      display: flex;
      align-items: center;
      gap: 30px;
      margin-bottom: 20px;
    }

    .section-header.centered {
      justify-content: center;
    }

    .section-header h2 {
      font-size: 2.5rem;
      font-weight: 700;
      color: #1a1a1a;
      margin: 0;
      letter-spacing: 1px;
      white-space: nowrap;
    }

    .header-line {
      flex: 0 0 60px;
      height: 2px;
      background: linear-gradient(90deg, transparent, #1F9BD9);
    }

    .header-line-left,
    .header-line-right {
      flex: 0 0 60px;
      height: 2px;
    }

    .header-line-left {
      background: linear-gradient(90deg, transparent, #1F9BD9);
    }

    .header-line-right {
      background: linear-gradient(90deg, #1F9BD9, transparent);
    }

    .section-subtitle {
      font-size: 0.95rem;
      color: #1a1a1a !important;
      margin: 0 0 60px 0;
      line-height: 1.7;
      letter-spacing: 0.3px;
    }

    .section-subtitle.centered {
      text-align: center;
    }

    .network-cards {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 40px;
    }

    .network-card {
      background: white;
      border: 1px solid #e0e0e0;
      position: relative;
      transition: all 0.3s ease;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .network-card:hover {
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
      transform: translateY(-2px);
    }

    .card-accent {
      width: 4px;
      height: 100%;
      background: linear-gradient(180deg, #1F9BD9 0%, #a87e5f 100%);
      position: absolute;
      left: 0;
      top: 0;
      box-shadow: 2px 0 8px rgba(31, 155, 217, 0.3);
    }

    .card-content {
      padding: 30px 30px 30px 40px;
    }

    .network-card h3 {
      font-size: 1.4rem;
      color: #1a1a1a;
      margin: 0 0 10px 0;
      font-weight: 700;
      letter-spacing: 0.5px;
    }

    .network-full-name {
      font-size: 0.9rem;
      color: #666;
      margin: 0 0 20px 0;
      display: block;
      font-weight: 400;
    }

    .network-description {
      line-height: 1.8;
      color: #555;
      font-size: 0.95rem;
      margin: 0;
    }

    /* Cooperation Section */
    .cooperation-section {
      padding: 100px 0;
      background: linear-gradient(180deg, #e8eef7 0%, #f5f8fc 100%);
    }

    .domain-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 30px;
    }

    .domain-card {
      background: white;
      padding: 30px;
      transition: all 0.3s ease;
      border: 1px solid #e0e0e0;
      border-radius: var(--radius-sm);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .domain-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
      border-color: #1F9BD9;
    }

    .domain-header {
      display: flex;
      align-items: center;
      gap: 15px;
      margin-bottom: 20px;
    }

    .domain-icon {
      width: 50px;
      height: 50px;
      min-width: 50px;
      color: var(--accent-text);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #1F9BD9;
      border-radius: 50%;
      transition: all 0.3s ease;
    }

    .domain-card:hover .domain-icon {
      background: #1F9BD9;
      color: white;
    }

    .domain-icon svg {
      width: 24px;
      height: 24px;
    }

    /* The icons draw their outlines in, card by card, as the grid comes into view. */
    @media (prefers-reduced-motion: no-preference) {
      .domain-grid .domain-icon svg > * {
        stroke-dasharray: 1;
        stroke-dashoffset: 1;
      }
      .domain-grid.in-view .domain-icon svg > * {
        --d: calc(0.15s + var(--i, 0) * 0.22s);
        animation: domainDraw 0.9s cubic-bezier(0.65, 0, 0.35, 1) var(--d) forwards;
      }
      .domain-grid.in-view .domain-icon svg > :nth-child(2) { --d: calc(0.3s + var(--i, 0) * 0.22s); }
      .domain-grid.in-view .domain-icon svg > :nth-child(3) { --d: calc(0.45s + var(--i, 0) * 0.22s); }
      .domain-grid.in-view .domain-icon svg > :nth-child(4) { --d: calc(0.6s + var(--i, 0) * 0.22s); }
      .domain-grid .domain-icon {
        border-color: rgba(31, 155, 217, 0);
        scale: 0.85;
        transition: all 0.3s ease, scale 0.5s cubic-bezier(0.34, 1.56, 0.64, 1), border-color 0.5s ease;
      }
      .domain-grid.in-view .domain-icon {
        border-color: #1F9BD9;
        scale: 1;
        transition-delay: 0s, calc(var(--i, 0) * 0.22s), calc(var(--i, 0) * 0.22s);
      }
    }

    @keyframes domainDraw {
      to { stroke-dashoffset: 0; }
    }

    .domain-card h3 {
      font-size: 1.1rem;
      color: #1a1a1a;
      margin: 0;
      font-weight: 600;
      letter-spacing: 0.3px;
    }

    .domain-card p {
      line-height: 1.7;
      color: #666;
      font-size: 0.9rem;
      text-align: left;
      margin: 0;
    }

    /* Collaboration Section */
    .collaboration-section {
      background: linear-gradient(135deg, #1E2E45 0%, #2c3e50 100%);
      padding: 60px 0;
      position: relative;
      overflow: hidden;
    }

    .collaboration-section::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background:
        radial-gradient(circle at 10% 20%, rgba(31, 155, 217, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 90% 80%, rgba(31, 155, 217, 0.08) 0%, transparent 50%);
    }

    .collaboration-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 50px;
      position: relative;
      z-index: 1;
    }

    .collaboration-text {
      flex: 1;
    }

    .collaboration-text h2 {
      font-size: 1.8rem;
      margin-bottom: 15px;
      color: #ffffff;
      font-weight: 600;
      letter-spacing: 0.5px;
    }

    .collaboration-text p {
      font-size: 1rem;
      line-height: 1.7;
      margin: 0;
      color: rgba(255, 255, 255, 0.85);
    }

    .collaboration-text .section-subtitle {
      color: white !important;
    }

    .contact-btn {
      background-color: transparent;
      color: var(--accent-text);
      border: 2px solid #1F9BD9;
      padding: 16px 40px;
      font-size: 0.85rem;
      font-weight: 600;
      border-radius: var(--radius-sm);
      cursor: pointer;
      transition: all 0.3s ease;
      letter-spacing: 1px;
      white-space: nowrap;
      flex-shrink: 0;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .contact-btn:hover {
      background-color: #1F9BD9;
      color: #1E2E45;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(31, 155, 217, 0.4);
    }

    /* ========================================
       RESPONSIVE DESIGN - MEDIA QUERIES
       ======================================== */

    /* Large Tablets & Small Desktops (1024px - 1199px) */
    @media (max-width: 1199px) {
      .container {
        padding: 0 30px;
      }

      .hero-title h1:not(.intl-hero-title) {
        font-size: 3.5rem;
      }

      .hero-grid {
        gap: 50px;
      }

      .vertical-line {
        height: 150px;
      }

      .section-header h2 {
        font-size: 2.2rem;
      }

      .domain-grid {
        grid-template-columns: repeat(2, 1fr);
        gap: 25px;
      }
    }

    /* Tablets (768px - 1023px) */
    @media (max-width: 1023px) {
      .hero-section {
        padding: 100px 0;
        background-attachment: scroll;
      }

      .hero-title h1:not(.intl-hero-title) {
        font-size: 3rem;
        letter-spacing: 2px;
      }

      .hero-grid {
        gap: 40px;
      }

      .vertical-line {
        height: 130px;
      }

      .hero-description p {
        font-size: 1rem;
      }

      .stats-section,
      .networks-section,
      .cooperation-section {
        padding: 80px 0;
      }

      .stat-number {
        font-size: 3rem;
      }

      .section-header h2 {
        font-size: 2rem;
      }

      .network-cards {
        gap: 30px;
      }

      .card-content {
        padding: 25px 25px 25px 35px;
      }

      .collaboration-content {
        gap: 40px;
      }

      .collaboration-text h2 {
        font-size: 1.6rem;
      }
    }

    /* Mobile Landscape & Small Tablets (576px - 767px) */
    @media (max-width: 767px) {
      .container {
        padding: 0 20px;
      }

      .hero-section {
        padding: 80px 0;
      }

      .hero-grid {
        grid-template-columns: 1fr;
        gap: 30px;
        text-align: center;
      }

      .hero-title h1:not(.intl-hero-title) {
        font-size: 2.5rem;
        letter-spacing: 2px;
      }

      .vertical-line {
        width: 80px;
        height: 3px;
        margin: 0 auto;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), #1F9BD9, rgba(255, 255, 255, 0.8), transparent);
      }

      .hero-description p {
        font-size: 0.95rem;
        line-height: 1.7;
      }

      .stats-section,
      .networks-section,
      .cooperation-section {
        padding: 60px 0;
      }

      .stats-grid {
        flex-direction: column;
        gap: 35px;
      }

      .stat-separator {
        display: none;
      }

      .stat-number {
        font-size: 2.8rem;
      }

      .section-header {
        gap: 20px;
        flex-wrap: wrap;
        justify-content: center;
      }

      .section-header h2 {
        font-size: 1.8rem;
        white-space: normal;
        text-align: center;
      }

      .section-header.centered {
        flex-direction: column;
      }

      .header-line {
        flex: 0 0 50px;
      }

      .cooperation-section .header-line-left,
      .cooperation-section .header-line-right {
        display: none;
      }

      .section-subtitle {
        font-size: 0.85rem;
        margin-bottom: 40px;
      }

      .network-cards {
        grid-template-columns: 1fr;
        gap: 25px;
      }

      .card-content {
        padding: 25px;
      }

      .network-card h3 {
        font-size: 1.3rem;
      }

      .network-description {
        font-size: 0.9rem;
      }

      .domain-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }

      .domain-card {
        padding: 25px;
      }

      .domain-header {
        flex-direction: row;
        align-items: center;
        gap: 12px;
      }

      .collaboration-section {
        padding: 50px 0;
      }

      .collaboration-content {
        flex-direction: column;
        gap: 30px;
        text-align: center;
      }

      .collaboration-text h2 {
        font-size: 1.5rem;
      }

      .collaboration-text p {
        font-size: 0.95rem;
      }

      .contact-btn {
        width: 100%;
        padding: 14px 30px;
      }
    }

    /* Mobile Portrait (up to 575px) */
    @media (max-width: 575px) {
      .container {
        padding: 0 15px;
      }

      .hero-section {
        padding: 60px 0;
      }

      .hero-title h1:not(.intl-hero-title) {
        font-size: 2rem;
        letter-spacing: 1.5px;
      }

      .vertical-line {
        width: 60px;
        height: 2px;
      }

      .hero-description p {
        font-size: 0.9rem;
      }

      .stats-section,
      .networks-section,
      .cooperation-section {
        padding: 50px 0;
      }

      .stats-grid {
        gap: 30px;
      }

      .stat-number {
        font-size: 2.5rem;
      }

      .stat-divider {
        width: 50px;
      }

      .stat-label {
        font-size: 0.85rem;
      }

      .section-header {
        gap: 15px;
      }

      .section-header h2 {
        font-size: 1.5rem;
      }

      .header-line {
        flex: 0 0 40px;
      }

      .cooperation-section .header-line-left,
      .cooperation-section .header-line-right {
        display: none;
      }

      .section-subtitle {
        font-size: 0.8rem;
        margin-bottom: 35px;
      }

      .network-cards {
        gap: 20px;
      }

      .card-content {
        padding: 20px;
      }

      .network-card h3 {
        font-size: 1.2rem;
      }

      .network-full-name {
        font-size: 0.85rem;
      }

      .network-description {
        font-size: 0.85rem;
      }

      .domain-grid {
        gap: 18px;
      }

      .domain-card {
        padding: 20px;
      }

      .domain-icon {
        width: 45px;
        height: 45px;
        min-width: 45px;
      }

      .domain-icon svg {
        width: 22px;
        height: 22px;
      }

      .domain-card h3 {
        font-size: 1rem;
      }

      .domain-card p {
        font-size: 0.85rem;
      }

      .collaboration-section {
        padding: 40px 0;
      }

      .collaboration-text h2 {
        font-size: 1.3rem;
      }

      .collaboration-text p {
        font-size: 0.9rem;
      }

      .contact-btn {
        padding: 12px 25px;
        font-size: 0.8rem;
      }
    }

    /* Extra Small Devices (up to 374px) */
    @media (max-width: 374px) {
      .hero-title h1:not(.intl-hero-title) {
        font-size: 1.8rem;
      }

      .stat-number {
        font-size: 2.2rem;
      }

      .section-header h2 {
        font-size: 1.3rem;
      }

      .header-line,
      .header-line-left,
      .header-line-right {
        flex: 0 0 30px;
      }

      .network-card h3 {
        font-size: 1.1rem;
      }

      .domain-card {
        padding: 18px;
      }

      .collaboration-text h2 {
        font-size: 1.2rem;
      }

      .contact-btn {
        padding: 10px 20px;
        font-size: 0.75rem;
      }
    }

    /* Landscape Orientation Fixes */
    @media (max-height: 600px) and (orientation: landscape) {
      .hero-section {
        padding: 50px 0;
      }

      .stats-section,
      .networks-section,
      .cooperation-section {
        padding: 40px 0;
      }
    }

    /* Reduce Motion for Accessibility */
    @media (prefers-reduced-motion: reduce) {
      .network-card,
      .domain-card,
      .contact-btn {
        transition: none;
      }

      .domain-card:hover,
      .contact-btn:hover,
      .network-card:hover {
        transform: none;
      }
    }
    /* ━━━ Home-style animations ━━━ */
    @keyframes shimmerSweep{from{transform:translateX(-120%) skewX(-20deg)}to{transform:translateX(220%) skewX(-20deg)}}
    @keyframes rippleAnim{to{transform:scale(1);opacity:0}}
    @keyframes lineExpand{from{width:0;opacity:0}to{width:60px;opacity:1}}
    @keyframes lineCExpand{from{width:0;opacity:0}to{width:160px;opacity:1}}
    @keyframes upFade{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}

    .page-wrap{}
    .loader{
      position:fixed;inset:0;background:linear-gradient(135deg,#080e1a,#82BCDC);
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:32px;
      z-index:9999;transition:opacity .7s ease,visibility .7s ease,transform .7s ease;
    }
    .loader.out{opacity:0;visibility:hidden;transform:scale(1.06);pointer-events:none;}
    .loader-sphere{width:120px;height:120px;position:relative;display:flex;align-items:center;justify-content:center;}
    .sphere-ring{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(31,155,217,.35);}




    .sphere-core svg{width:30px;height:30px;}
    .loader-track{width:220px;height:3px;background:rgba(255,255,255,.08);border-radius:99px;overflow:hidden;}



    .anim-line{animation:lineExpand .8s ease-out both;}
    .anim-line-c{animation:lineCExpand .8s ease-out both;}
    .anim-up{animation:upFade .7s cubic-bezier(.23,1,.32,1) both;opacity:0;}
    .a-d1{animation-delay:.15s;}


    .tilt-card{transform-style:preserve-3d;position:relative;overflow:hidden;transition:transform .5s cubic-bezier(.23,1,.32,1),box-shadow .5s ease;}


    .mag-btn{position:relative;overflow:hidden;transition:transform .25s ease;}
    .mag-btn::before{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.2) 50%,transparent 60%);transform:translateX(-120%) skewX(-20deg);pointer-events:none;}
    .mag-btn:hover::before{animation:shimmerSweep .6s ease forwards;}

    /* Dark Mode */
    :host-context([data-theme="dark"]) .page-container { background: #1a2332; }
    :host-context([data-theme="dark"]) .stats-section { background: linear-gradient(180deg, #243447 0%, #1a2332 100%); border-bottom-color: #2d4156; }
    :host-context([data-theme="dark"]) .stat-number { color: #e4eaf0; }
    :host-context([data-theme="dark"]) .stat-label { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .networks-section { background: #1a2332; }
    :host-context([data-theme="dark"]) .section-header h2 { color: #e4eaf0; }
    :host-context([data-theme="dark"]) .section-subtitle { color: #9fb0c3 !important; }
    :host-context([data-theme="dark"]) .network-card { background: #243447; border-color: #2d4156; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
    :host-context([data-theme="dark"]) .network-card:hover { box-shadow: 0 8px 20px rgba(0,0,0,0.4); }
    :host-context([data-theme="dark"]) .network-card h3 { color: #e4eaf0; }
    :host-context([data-theme="dark"]) .network-full-name { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .network-description { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .cooperation-section { background: linear-gradient(180deg, #243447 0%, #1a2332 100%); }
    :host-context([data-theme="dark"]) .domain-card { background: #243447; border-color: #2d4156; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
    :host-context([data-theme="dark"]) .domain-card:hover { box-shadow: 0 8px 20px rgba(0,0,0,0.4); border-color: #4fc3f7; }
    :host-context([data-theme="dark"]) .domain-card h3 { color: #e4eaf0; }
    :host-context([data-theme="dark"]) .domain-card p { color: #9fb0c3; }
      /* ── Shared button look (variables live in styles.css) ── */
      .contact-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        min-height: var(--btn-height); padding: 0 28px; border-radius: var(--btn-radius);
        font-size: var(--btn-font-size); font-weight: var(--btn-font-weight);
        letter-spacing: normal; text-transform: none; text-decoration: none; line-height: 1.2;
        background: var(--btn-primary-bg); background-image: none; color: var(--btn-primary-text);
        border: 1.5px solid var(--btn-primary-bg); box-shadow: none;
      }
      .contact-btn:hover {
        background: var(--btn-primary-bg-hover); border-color: var(--btn-primary-bg-hover);
        color: var(--btn-primary-text); box-shadow: 0 8px 20px rgba(15, 90, 133, 0.25);
      }
      :host-context([data-theme="dark"]) .contact-btn { background: var(--btn-primary-bg); color: var(--btn-primary-text); border-color: var(--btn-primary-bg); }
      :host-context([data-theme="dark"]) .contact-btn:hover { background: var(--btn-primary-bg-hover); border-color: var(--btn-primary-bg-hover); color: var(--btn-primary-text); }
      /* ── Shared page banner (variables live in styles.css): same height, title size and left alignment on laptops ── */
      @media (min-width: 992px) {
        .hero-section { height: auto; min-height: var(--banner-min-height); display: flex; align-items: center; }
        .intl-hero-title { font-size: var(--banner-title-size); text-align: left; }
      }
      /* ── Shared section titles and spacing (variables live in styles.css) ── */
      .section-header h2 {
        font-size: var(--section-title-size);
        font-weight: var(--section-title-weight);
        color: var(--section-title-color);
        letter-spacing: var(--section-title-tracking);
        line-height: var(--section-title-line);
      }
      .globe-section,
      .networks-section,
      .cooperation-section {
        padding-top: var(--section-space);
        padding-bottom: var(--section-space);
      }
      .stats-section,
      .collaboration-section {
        padding-top: var(--section-space-sm);
        padding-bottom: var(--section-space-sm);
      }

      /* ── Shared card look (variables live in styles.css) ── */
      .network-card, .domain-card { border-radius: var(--card-radius) !important; border: var(--card-border); box-shadow: var(--card-shadow); }
      .domain-card { padding: var(--card-padding); }
      .network-card, .domain-card { transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease; }
      .network-card:hover, .domain-card:hover { box-shadow: var(--card-shadow-hover); }
      @media (hover: hover) and (prefers-reduced-motion: no-preference) {
        .network-card:hover, .domain-card:hover { transform: translateY(var(--card-lift)); }
      }
      /* ── Cooperation globe ── */
      .globe-section { padding: 80px 0; }
      .globe-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: 48px; align-items: center; }
      .globe-body { color: var(--muted-text); line-height: 1.7; margin: 0 0 20px; max-width: 520px; }
      .globe-legend { list-style: none; padding: 0; margin: 0 0 12px; display: flex; flex-wrap: wrap; gap: 10px 24px; font-size: 0.9rem; font-weight: 500; }
      .globe-legend li { display: inline-flex; align-items: center; gap: 8px; }
      .legend-dot { width: 12px; height: 12px; border-radius: 50%; display: inline-block; }
      .legend-dot--home { background: #ce1021; box-shadow: 0 0 0 4px rgba(206, 16, 33, 0.18); }
      .legend-dot--member { background: #146fa3; }
      .globe-hint { font-size: 0.85rem; color: var(--muted-text); margin: 0 0 20px; }
      .globe-list { border: var(--card-border); border-radius: var(--card-radius); background: #fff; padding: 0 20px; max-width: 520px; }
      .globe-list summary { cursor: pointer; padding: 14px 0; font-weight: 600; color: var(--accent-text); }
      .globe-list summary:focus-visible { outline: 3px solid var(--btn-outline); outline-offset: 4px; border-radius: 4px; }
      .globe-list ul { list-style: none; padding: 0 0 8px; margin: 0; columns: 2; column-gap: 24px; font-size: 0.9rem; }
      .globe-list li { padding: 0; break-inside: avoid; }
      .globe-list-hint { margin: 0 0 8px; font-size: 0.85rem; color: var(--muted-text); }
      .globe-country {
        display: block; width: 100%; text-align: left;
        min-height: 32px; padding: 4px 8px; margin: 0 -8px;
        border: 0; border-radius: var(--radius-sm); background: transparent;
        font: inherit; color: inherit; cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .globe-country:hover, .globe-country:focus-visible { background: rgba(20, 111, 163, 0.08); color: var(--accent-text); }
      .globe-country:focus-visible { outline: 2px solid var(--btn-outline); outline-offset: 1px; }
      .globe-country[aria-pressed="true"] { background: rgba(20, 111, 163, 0.14); color: var(--accent-text); font-weight: 600; }
      :host-context([data-theme="dark"]) .globe-country:hover,
      :host-context([data-theme="dark"]) .globe-country:focus-visible { background: rgba(79, 195, 247, 0.1); }
      :host-context([data-theme="dark"]) .globe-country[aria-pressed="true"] { background: rgba(79, 195, 247, 0.18); }
      @media (max-width: 767px) { .globe-country { min-height: 40px; } }
      .globe-source { font-size: 0.8rem; color: var(--muted-text); margin: 4px 0 14px; }
      .globe-source a { color: var(--accent-text); }
      :host-context([data-theme="dark"]) .globe-list { background: #1e2d3f; }
      :host-context([data-theme="dark"]) .legend-dot--home { background: #ff5a6a; box-shadow: 0 0 0 4px rgba(255, 90, 106, 0.2); }
      :host-context([data-theme="dark"]) .legend-dot--member { background: #4fc3f7; }
      @media (max-width: 900px) {
        .globe-section { padding: 56px 0; }
        .globe-grid { grid-template-columns: 1fr; gap: 28px; }
        app-cooperation-globe { max-width: 420px; width: 100%; margin: 0 auto; }
      }
      @media (max-width: 480px) { .globe-list ul { columns: 1; } }





  `]
})
export class InternationalRelationsComponent implements OnInit, AfterViewInit {
  private readonly i18nService = inject(I18nService);
  readonly partnerCount = PARTNERS.length;
  readonly sourceUrl = PARTNER_SOURCE_URL;
  /** Partner country names in the visitor's language, sorted for that language. */
  readonly partnerNames = computed(() => {
    const lang = this.i18nService.activeLang();
    const locale = ['ln', 'kg', 'ts'].includes(lang) ? 'fr' : lang;
    let names: Intl.DisplayNames | null = null;
    try {
      names = new Intl.DisplayNames([locale, 'fr'], { type: 'region' });
    } catch {
      names = null;
    }
    return PARTNERS.map((p) => {
      const n = names?.of(p.code);
      return { code: p.code, name: n && n !== p.code ? n : p.nameFr };
    }).sort((a, b) => a.name.localeCompare(b.name, locale));
  });

  /** A country from the list shown on the globe: the one under the pointer/focus, else the one clicked. */
  readonly hoverCode = signal<string | null>(null);
  readonly pinnedCode = signal<string | null>(null);
  readonly focusCode = computed(() => this.hoverCode() ?? this.pinnedCode());
  @ViewChild('coopGlobe', { read: ElementRef }) private coopGlobeRef?: ElementRef<HTMLElement>;

  togglePin(code: string): void {
    const pinning = this.pinnedCode() !== code;
    this.pinnedCode.set(pinning ? code : null);
    // Touch screens never send mouseleave, so a second tap must release the hover too.
    if (!pinning) this.hoverCode.set(null);
    // On narrow screens the globe sits below the list: bring it into view.
    const globeEl = this.coopGlobeRef?.nativeElement;
    if (pinning && globeEl && window.matchMedia('(max-width: 900px)').matches) {
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      globeEl.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
    }
  }

  private destroyRef = inject(DestroyRef);

  ngOnInit() {
  }

  ngAfterViewInit() {}

  mag(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) * 0.4;
    const dy = (e.clientY - r.top - r.height / 2) * 0.4;
    el.style.transform = `translate(${dx}px,${dy}px)`;
  }

  magOut(e: MouseEvent) { (e.currentTarget as HTMLElement).style.transform = ''; }

  ripple(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const rip = document.createElement('span');
    const size = Math.max(r.width, r.height) * 2;
    rip.style.cssText = `position:absolute;width:${size}px;height:${size}px;border-radius:50%;background:rgba(255,255,255,.35);transform:scale(0);left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px;animation:rippleAnim .6s ease-out forwards;pointer-events:none;z-index:10;`;
    const style = document.createElement('style');
    style.textContent = '@keyframes rippleAnim{to{transform:scale(1);opacity:0;}}';
    document.head.appendChild(style);
    el.style.position = 'relative'; el.style.overflow = 'hidden';
    el.appendChild(rip);
    setTimeout(() => { rip.remove(); style.remove(); }, 700);
  }
}
