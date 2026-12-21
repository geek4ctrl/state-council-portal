import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Input,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MemberService } from '../../services/members.service';
import type { Member, MemberRole, RoleFilter } from '../../services/members.service';
import { I18nPipe } from '../../i18n/i18n.pipe';
import { I18nService } from '../../i18n/i18n.service';
import type { Chart, Options, SeriesOptionsType } from 'highcharts';
import { FooterComponent } from '../../components/footer/footer.component';
import { SkeletonLoaderComponent } from '../../components/skeleton-loader/skeleton-loader.component';

type HighchartsStatic = typeof import('highcharts');

@Component({
  selector: 'app-organization',
  imports: [
    CommonModule,
    NgOptimizedImage,
    RouterLink,
    I18nPipe,
    FooterComponent,
    SkeletonLoaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-wrap page-container">
      @if (!embedded) {
        <!-- Hero Section -->
        <section class="hero-section">
          <div class="container">
            <h1 class="hero-content-left" [innerHTML]="'organization.hero.title' | i18n"></h1>
          </div>
        </section>
      }

      <!-- First President Section -->
      <section class="first-president-section">
        <div class="container">
          <div
            class="president-card-large tilt-card"
            style="--i:0"
            (mousemove)="tilt($event)"
            (mouseleave)="tiltReset($event)"
          >
            <div class="tilt-shine"></div>
            <div class="president-image-large img-zoom">
              <img
                ngSrc="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772555485/Brigitte_NSENSELE_wa_NSENSELE_OK.jpg_ndsjzg.jpg"
                [attr.alt]="'organization.firstPresident.alt' | i18n"
                width="400"
                height="500"
              />
              <div class="img-sheen"></div>
            </div>
            <div class="president-info-large">
              <h2 class="president-title-underlined">
                {{ 'organization.firstPresident.title' | i18n }}
              </h2>
              <p
                class="president-description"
                [innerHTML]="'organization.firstPresident.body' | i18n"
              ></p>
            </div>
          </div>
        </div>
      </section>

      <!-- About Section -->
      <section class="about-section" aria-labelledby="about-title">
        <div class="container">
          <div class="section-head-wrap">
            <div class="org-header-line anim-line"></div>
            <h2 id="about-title" class="section-title anim-up">
              {{ 'organization.about.title' | i18n }}
            </h2>
          </div>
          <div class="about-grid" role="list">
            @for (card of aboutCards; track card.titleKey) {
              <a
                class="about-card mag-btn"
                role="listitem"
                [routerLink]="card.route || ['/presentation', card.section]"
                [attr.aria-label]="card.titleKey | i18n"
                (mousemove)="mag($event)"
                (mouseleave)="magOut($event)"
                (click)="ripple($event)"
              >
                <div
                  class="about-card-image"
                  aria-hidden="true"
                  [style.backgroundImage]="'url(' + card.imageUrl + ')'"
                  [style.backgroundSize]="card.imageSize || card.imageFit || 'cover'"
                  [style.backgroundColor]="card.imageBackground || '#e2e8f0'"
                ></div>
                <div class="about-card-body">
                  <h3>{{ card.titleKey | i18n }}</h3>
                </div>
              </a>
            }
          </div>
        </div>
      </section>

      @if (!embedded) {
        <!-- Organization Chart Section -->
        <section class="org-chart-section" aria-labelledby="org-chart-title">
          <div class="container">
            <div class="org-chart-header">
              <div class="org-header-line anim-line"></div>
              <h2 id="org-chart-title" class="section-title anim-up">
                {{ 'organization.chart.title' | i18n }}
              </h2>
            </div>
            <p class="org-chart-subtitle anim-up a-d1">{{ 'organization.chart.subtitle' | i18n }}</p>

            <div class="org-chart" role="list">
              <div class="org-chart-tier" role="listitem">
                <div class="org-node primary">
                  {{ 'organization.chart.nodes.firstPresident' | i18n }}
                </div>
              </div>

              <div class="org-chart-connector" aria-hidden="true"></div>

              <div class="org-chart-tier" role="listitem">
                <div class="org-node muted">
                  {{ 'organization.chart.nodes.consultativeSection' | i18n }}
                </div>
                <div class="org-node muted">
                  {{ 'organization.chart.nodes.litigationSection' | i18n }}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Organization Chart (Names) Section -->
        <section class="org-chart-section org-chart-names" aria-labelledby="org-chart-names-title">
          <div class="container">
            <div class="org-chart-header">
              <div class="org-header-line anim-line"></div>
              <h2 id="org-chart-names-title" class="section-title anim-up">
                {{ 'organization.chart.peopleTitle' | i18n }}
              </h2>
            </div>

            <div class="leadership-photo-layout" role="list">
              <article class="leadership-photo-card top" role="listitem">
                <div class="leadership-photo-frame">
                  <img
                    ngSrc="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772555485/Brigitte_NSENSELE_wa_NSENSELE_OK.jpg_ndsjzg.jpg"
                    [alt]="'organization.chart.namedPhotoRoles.firstPresident' | i18n"
                    width="320"
                    height="380"
                  />
                </div>
                <p class="leadership-photo-role">{{ 'organization.chart.namedPhotoRoles.firstPresident' | i18n }}</p>
              </article>

              <div class="leadership-photo-row" role="listitem">
                <article class="leadership-photo-card top">
                  <div class="leadership-photo-frame">
                    <img
                      ngSrc="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772556921/Eug%C3%A8ne_KIBWE_MUTER.jpg_bacl4e.jpg"
                      [alt]="'organization.chart.namedPhotoRoles.consultative' | i18n"
                      width="320"
                      height="380"
                    />
                  </div>
                  <p class="leadership-photo-role">{{ 'organization.chart.namedPhotoRoles.consultative' | i18n }}</p>
                </article>

                <article class="leadership-photo-card top">
                  <div class="leadership-photo-frame">
                    <img
                      ngSrc="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772556705/PRES_MASANI_40x50.jpg_ast5mq.jpg"
                      [alt]="'organization.chart.namedPhotoRoles.contentieux' | i18n"
                      width="320"
                      height="380"
                    />
                  </div>
                  <p class="leadership-photo-role">{{ 'organization.chart.namedPhotoRoles.contentieux' | i18n }}</p>
                </article>
              </div>
            </div>
          </div>
        </section>
      }

      <!-- Senior Magistrates Label -->
      <!-- <section class="senior-label-section">
        <div class="container">
          <div class="senior-label">{{ 'organization.seniorLabel' | i18n }}</div>
        </div>
      </section> -->

      @if (!embedded) {
        <!-- Members Filter Section -->
        <section class="members-filter-section">
          <div class="container">
            <div class="members-filter">
              <div class="filter-group">
                <label for="member-search">{{ 'organization.filters.searchLabel' | i18n }}</label>
                <input
                  id="member-search"
                  type="search"
                  [placeholder]="'organization.filters.searchPlaceholder' | i18n"
                  [value]="searchTerm()"
                  (input)="onSearch($event)"
                />
              </div>
              <div class="filter-group">
                <label for="member-role">{{ 'organization.filters.roleLabel' | i18n }}</label>
                <select id="member-role" [value]="roleFilter()" (change)="onRoleFilterChange($event)">
                  <option value="all">{{ 'organization.filters.all' | i18n }}</option>
                  <option value="president">{{ 'organization.filters.presidents' | i18n }}</option>
                  <option value="advisor">{{ 'organization.filters.advisors' | i18n }}</option>
                </select>
              </div>
              <div class="filter-summary" aria-live="polite">
                {{
                  'organization.filters.summary'
                    | i18n
                      : {
                          presidents: filteredPresidents().length,
                          advisors: filteredAdvisors().length,
                        }
                }}
              </div>
            </div>
          </div>
        </section>

        <!-- First Presidents Section -->
        <section class="members-section first-presidents-section">
          <div class="container">
            <div class="section-head-wrap">
              <div class="org-header-line anim-line"></div>
              <h2 class="section-title anim-up">{{ 'organization.firstPresidents.title' | i18n }}</h2>
            </div>
            <div class="members-grid first-presidents-grid">
              @for (president of firstPresidents; track president.slot; let i = $index) {
                <div class="leadership-photo-card first-president-slot">
                  <div class="leadership-photo-frame first-president-photo-slot">
                    @if (president.image) {
                      <img
                        [ngSrc]="president.image"
                        [alt]="president.name || ('organization.firstPresidents.placeholderName' | i18n : { index: president.slot })"
                        width="300"
                        height="350"
                      />
                    } @else {
                      <div class="photo-slot">
                        <span class="photo-slot-label">{{ 'organization.firstPresidents.photoLabel' | i18n : { index: i + 1 } }}</span>
                      </div>
                    }
                  </div>
                  <div class="member-info">
                    <h3>
                      @if (president.name) {
                        {{ president.name }}
                      } @else {
                        {{ 'organization.firstPresidents.placeholderName' | i18n : { index: president.slot } }}
                      }
                    </h3>
                    <p class="member-title">{{ president.subtitleKey | i18n : { index: president.slot } }}</p>
                  </div>
                </div>
              }
            </div>
          </div>
        </section>

        <!-- The Presidents Section -->
        <section class="members-section presidents-section">
          <div class="container">
            <div class="section-head-wrap">
              <div class="org-header-line anim-line"></div>
              <h2 class="section-title anim-up">{{ 'organization.presidents.title' | i18n }}</h2>
            </div>
            <div class="members-grid">
              @if (isLoading()) {
                @for (item of [1, 2, 3, 4, 5, 6, 7, 8]; track item) {
                  <app-skeleton-loader type="profile-card"></app-skeleton-loader>
                }
              } @else {
                @if (filteredPresidents().length === 0) {
                  <div class="no-results">{{ 'organization.presidents.empty' | i18n }}</div>
                } @else {
                  @for (president of filteredPresidents(); track president.email; let i = $index) {
                    <div class="member-card glass-card">
                      <div
                        class="member-image img-zoom"
                        [class.full-height-photo]="president.slug === 'nsensele-wa-nsensele-brigitte'"
                      >
                        <img
                          [ngSrc]="president.image"
                          [alt]="president.name"
                          width="300"
                          height="350"
                        />
                        <div class="img-sheen"></div>
                      </div>
                      <div class="member-info">
                        <h3>{{ president.name }}</h3>
                        <p class="member-title">{{ president.titleKey | i18n }}</p>
                      </div>
                    </div>
                  }
                }
              }
            </div>
          </div>
        </section>

        <!-- The Advisors Section -->
        <section class="members-section advisors-section">
          <div class="container">
            <div class="section-head-wrap">
              <div class="org-header-line anim-line"></div>
              <h2 class="section-title anim-up">{{ 'organization.advisors.title' | i18n }}</h2>
            </div>
            <div class="members-grid">
              @if (filteredAdvisors().length === 0) {
                <div class="no-results">{{ 'organization.advisors.empty' | i18n }}</div>
              } @else {
                @for (advisor of filteredAdvisors(); track advisor.email) {
                  <article class="member-card">
                    <div class="member-photo">
                      <img [ngSrc]="advisor.image" [alt]="advisor.name" width="260" height="300" />
                    </div>
                    <div class="member-info">
                      <h3>{{ advisor.name }}</h3>
                      <p class="member-title">{{ advisor.titleKey | i18n }}</p>
                    </div>
                  </article>
                }
              }
            </div>
          </div>
        </section>
      }

      <!-- Services Detail Section -->
      <section class="services-section">
        <div class="container">
          <h2 class="section-heading">{{ 'organization.services.title' | i18n }}</h2>
          <p class="section-subheading">{{ 'organization.services.subtitle' | i18n }}</p>

          <div class="services-content">
            <!-- Left Column - Service Links -->
            <div class="service-links">
              <div
                class="service-item reveal-on-scroll"
                [class.active]="selectedService() === 'divisions'"
                (click)="selectService('divisions')"
              >
                <span class="service-icon">📋</span>
                <div class="service-text">
                  <h3>{{ 'organization.services.divisions.title' | i18n }}</h3>
                  <ol>
                    <li>{{ 'organization.services.divisions.rooms' | i18n }}</li>
                    <li>{{ 'organization.services.divisions.council' | i18n }}</li>
                    <li>{{ 'organization.services.divisions.registers' | i18n }}</li>
                  </ol>
                </div>
              </div>

              <div
                class="service-item reveal-on-scroll"
                [class.active]="selectedService() === 'rooms'"
                (click)="selectService('rooms')"
              >
                <span class="service-icon">🏛️</span>
                <div class="service-text">
                  <h3>{{ 'organization.services.rooms.title' | i18n }}</h3>
                  <p>{{ 'organization.services.rooms.body' | i18n }}</p>
                </div>
              </div>

              <div
                class="service-item reveal-on-scroll"
                [class.active]="selectedService() === 'council'"
                (click)="selectService('council')"
              >
                <span class="service-icon">⚖️</span>
                <div class="service-text">
                  <h3>{{ 'organization.services.council.title' | i18n }}</h3>
                  <p>{{ 'organization.services.council.body' | i18n }}</p>
                </div>
              </div>

              <div
                class="service-item reveal-on-scroll"
                [class.active]="selectedService() === 'registers'"
                (click)="selectService('registers')"
              >
                <span class="service-icon">📚</span>
                <div class="service-text">
                  <h3>{{ 'organization.services.registers.title' | i18n }}</h3>
                  <p>{{ 'organization.services.registers.body' | i18n }}</p>
                </div>
              </div>
            </div>

            <!-- Right Column - Detailed Text -->
            <div class="service-details">
              @if (selectedService() === 'divisions') {
                <div class="detail-box active reveal-on-scroll">
                  <span class="detail-icon">📋</span>
                  <div class="detail-content">
                    <h3>{{ 'organization.services.details.chambers.title' | i18n }}</h3>
                    <ol>
                      <li>{{ 'organization.services.details.chambers.item1' | i18n }}</li>
                      <li>{{ 'organization.services.details.chambers.item2' | i18n }}</li>
                      <li>{{ 'organization.services.details.chambers.item3' | i18n }}</li>
                      <li>{{ 'organization.services.details.chambers.item4' | i18n }}</li>
                    </ol>
                    <p>{{ 'organization.services.details.chambers.body1' | i18n }}</p>
                    <p>{{ 'organization.services.details.chambers.body2' | i18n }}</p>
                  </div>
                </div>
              }

              @if (selectedService() === 'rooms') {
                <div class="detail-box active reveal-on-scroll">
                  <span class="detail-icon">🏛️</span>
                  <div class="detail-content">
                    <h3>{{ 'organization.services.details.rooms.title' | i18n }}</h3>
                    <p>{{ 'organization.services.details.rooms.body1' | i18n }}</p>
                    <p>{{ 'organization.services.details.rooms.body2' | i18n }}</p>
                    <p>{{ 'organization.services.details.rooms.body3' | i18n }}</p>
                    <p>{{ 'organization.services.details.rooms.body4' | i18n }}</p>
                  </div>
                </div>
              }

              @if (selectedService() === 'council') {
                <div class="detail-box active reveal-on-scroll">
                  <span class="detail-icon">⚖️</span>
                  <div class="detail-content">
                    <h3>{{ 'organization.services.details.council.title' | i18n }}</h3>
                    <p>{{ 'organization.services.details.council.body1' | i18n }}</p>
                    <p>{{ 'organization.services.details.council.body2' | i18n }}</p>
                    <p>{{ 'organization.services.details.council.body3' | i18n }}</p>
                    <p>{{ 'organization.services.details.council.body4' | i18n }}</p>
                  </div>
                </div>
              }

              @if (selectedService() === 'registers') {
                <div class="detail-box active reveal-on-scroll">
                  <span class="detail-icon">📚</span>
                  <div class="detail-content">
                    <h3>{{ 'organization.services.details.registers.title' | i18n }}</h3>
                    <p>{{ 'organization.services.details.registers.body1' | i18n }}</p>
                    <p>{{ 'organization.services.details.registers.body2' | i18n }}</p>
                    <p>{{ 'organization.services.details.registers.body3' | i18n }}</p>
                    <p>{{ 'organization.services.details.registers.body4' | i18n }}</p>
                    <p>{{ 'organization.services.details.registers.body5' | i18n }}</p>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      </section>
      @if (!embedded) {
        <app-footer></app-footer>
      }
    </div>
  `,
  styles: [
    `
      .page-container {
        min-height: 100vh;
        background: #0a1929;
        overflow-x: hidden;
      }
      .hero-content-left {
        font-size: 3.5rem;
        font-weight: 700 !important;
        line-height: 1.2;
        margin: 0;
        letter-spacing: 2px;
        color: #ffffff !important;
        text-shadow: 0 2px 20px rgba(0, 0, 0, 0.3);
        max-width: 100%;
        word-wrap: break-word;
      }
      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 20px;
      }

      /* Hero Section */
      .hero-section {
        position: relative;
        min-height: 400px;
        background:
          linear-gradient(135deg, rgba(10, 25, 41, 0.95) 0%, rgba(26, 41, 66, 0.9) 100%),
          url('https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&h=600&fit=crop&auto=format&q=60')
            center/cover;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 80px 20px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
      }
      .hero-section .container {
        width: 100%;
      }

      .hero-title {
        font-size: 3.5rem;
        font-weight: 300;
        color: white;
        text-align: center;
        line-height: 1.3;
        letter-spacing: 3px;
        margin: 0;
        text-shadow: 2px 4px 8px rgba(0, 0, 0, 0.4);
      }

      /* First President Section */
      .first-president-section {
        background: #ffffff;
        padding: 0;
        border: none !important;
        box-shadow: none !important;
        outline: none !important;
      }

      .first-president-section .container {
        border: none !important;
        box-shadow: none !important;
        outline: none !important;
      }

      .president-card-large {
        display: grid;
        grid-template-columns: 350px 1fr;
        gap: 0;
        align-items: stretch;
        background: #ffffff;
        overflow: hidden;
        border: none !important;
        box-shadow: none !important;
        outline: none !important;
        border-radius: 0 !important;
      }

      .president-image-large,
      .president-info-large {
        border: none !important;
        box-shadow: none !important;
        outline: none !important;
        border-radius: 0 !important;
      }

      .president-image-large {
        width: 100%;
        height: 100%;
        min-height: 450px;
        overflow: hidden;
        position: relative;
      }

      .president-image-large::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(to right, transparent 0%, rgba(255, 255, 255, 0.1) 100%);
        pointer-events: none;
      }

      .president-image-large img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        margin-top: 0;
        transition: transform 0.6s ease;
        border: none !important;
        box-shadow: none !important;
        outline: none !important;
        border-radius: 0 !important;
      }

      .president-card-large:hover .president-image-large img {
        transform: scale(1.05);
      }

      .president-info-large {
        padding: 60px 70px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-height: 450px;
        background: #ffffff;
      }

      .president-title-underlined {
        font-size: 2.8rem;
        font-weight: 600;
        color: #1a1a1a;
        margin: 0 0 30px 0;
        letter-spacing: 1.5px;
        padding-bottom: 20px;
        border-bottom: 3px solid #1f9bd9;
        display: inline-block;
        position: relative;
        max-width: 100%;
        word-wrap: break-word;
      }

      .president-title-underlined::after {
        content: '';
        position: absolute;
        bottom: -3px;
        left: 0;
        width: 60%;
        height: 3px;
        background: linear-gradient(to right, #1f9bd9, transparent);
      }

      .president-description {
        font-size: 1rem;
        line-height: 1.9;
        color: #4b5563;
        margin: 0;
        text-align: left;
      }

      .president-description strong {
        color: #1a1a1a;
        font-weight: 600;
      }

      /* About Section */
      .about-section {
        position: relative;
        background:
          radial-gradient(circle at 12% 18%, rgba(31, 155, 217, 0.12), transparent 45%),
          radial-gradient(circle at 88% 12%, rgba(26, 41, 66, 0.12), transparent 48%),
          linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%);
        padding: 70px 0 60px;
        border-bottom: 1px solid rgba(26, 41, 66, 0.08);
        overflow: hidden;
      }

      .about-section::before,
      .about-section::after {
        content: '';
        position: absolute;
        width: 240px;
        height: 240px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(31, 155, 217, 0.16), transparent 70%);
        pointer-events: none;
      }

      .about-section::before {
        top: -80px;
        left: -60px;
      }

      .about-section::after {
        bottom: -110px;
        right: -40px;
        background: radial-gradient(circle, rgba(26, 41, 66, 0.14), transparent 70%);
      }

      .about-section .container {
        position: relative;
        z-index: 1;
      }

      .about-section .section-title {
        font-weight: 600;
      }

      .about-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 20px;
      }

      .about-card {
        display: flex;
        flex-direction: column;
        background: #ffffff;
        border: 1px solid rgba(26, 41, 66, 0.1);
        border-radius: var(--radius-md);
        box-shadow: 0 8px 20px rgba(26, 41, 66, 0.1);
        color: #1a1a1a;
        text-decoration: none;
        overflow: hidden;
        transition:
          transform 0.25s ease,
          box-shadow 0.25s ease,
          border-color 0.25s ease;
        transform: none !important;
      }

      .about-card:hover {
        transform: translateY(-2px) !important;
        box-shadow: 0 12px 26px rgba(26, 41, 66, 0.14);
        border-color: rgba(26, 41, 66, 0.18);
      }

      .about-section .mag-btn::before {
        display: none;
      }

      .about-card-image {
        height: 180px;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #e2e8f0;
        background-size: cover;
        background-repeat: no-repeat;
        background-position: center;
        position: relative;
        /* Apply one shared grade so source images feel visually consistent */
        filter: grayscale(10%) saturate(84%) contrast(96%) brightness(96%);
      }

      .about-card:nth-child(5) .about-card-image {
        filter: none;
        background-position: center 35%;
      }

      .about-card-image::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.05), rgba(15, 23, 42, 0.18));
        pointer-events: none;
      }

      .about-card-body {
        padding: 20px 22px 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        min-height: 74px;
      }

      .about-card-body h3 {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 700;
        letter-spacing: 1px;
        color: #1a2942;
        line-height: 1.4;
      }

      /* Senior Label Section */
      .senior-label-section {
        background: #f5f7fa;
        padding: 50px 0 0 0;
        border-top: 1px solid rgba(31, 155, 217, 0.2);
      }

      .senior-label {
        font-size: 0.8rem;
        font-weight: 700;
        color: var(--accent-text);
        letter-spacing: 3px;
        margin-bottom: 0;
        padding-bottom: 20px;
      }

      /* Members Section (Presidents & Advisors) */
      .members-section {
        background: #f5f7fa;
        padding: 30px 0 70px 0;
      }

      .members-filter-section {
        background: #f5f7fa;
        padding: 0 0 30px 0;
        border-bottom: 2px solid rgba(31, 155, 217, 0.15);
      }

      .members-filter {
        display: grid;
        grid-template-columns: 1.2fr 0.8fr 1fr;
        gap: 25px;
        align-items: end;
        background: white;
        padding: 30px;
        border-radius: var(--radius-md);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      }

      .filter-group {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .filter-group label {
        font-size: 0.8rem;
        font-weight: 700;
        color: #374151;
        letter-spacing: 1px;
      }

      /* Organization Chart */
      .org-chart-section {
        padding: 70px 0 60px;
        background: linear-gradient(180deg, #f8f9fb 0%, #eef3f8 100%);
        border-bottom: 1px solid rgba(26, 41, 66, 0.08);
        box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.03);
      }

      .org-chart-section.org-chart-names {
        background: linear-gradient(180deg, #ffffff 0%, #f8f9fb 100%);
      }

      .org-chart-header {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 15px;
        margin-bottom: 20px;
      }

      .org-chart-section .section-title {
        color: #1a1a1a;
        font-weight: 400;
      }

      .org-chart-line {
        width: 60px;
        height: 3px;
        background: linear-gradient(to right, #1f9bd9, #d4af8e);
        box-shadow: 0 2px 8px rgba(31, 155, 217, 0.3);
      }

      .org-chart-subtitle {
        font-size: 1rem;
        color: #6b7280;
        margin: 0 auto 35px;
        max-width: 700px;
        line-height: 1.8;
        text-align: center;
        font-style: italic;
      }

      .org-chart {
        display: flex;
        flex-direction: column;
        gap: 20px;
        align-items: center;
      }

      .org-chart-tier {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 16px 20px;
      }

      .org-node {
        background: #ffffff;
        border: 1px solid rgba(26, 41, 66, 0.12);
        padding: 14px 26px;
        border-radius: var(--radius-md);
        font-weight: 600;
        color: #1a1a1a;
        letter-spacing: 1.3px;
        font-size: 0.75rem;
        box-shadow: 0 8px 20px rgba(26, 41, 66, 0.1);
        transition: all 0.3s ease;
      }

      .org-node:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 28px rgba(26, 41, 66, 0.15);
      }

      .org-node.primary {
        background: linear-gradient(135deg, #1ea2dd 0%, #82bcdc 100%);
        color: #ffffff;
        border-color: #1ea2dd;
        box-shadow: 0 12px 30px rgba(22, 36, 59, 0.25);
      }

      .org-node.muted {
        background: linear-gradient(135deg, #d7eefd 0%, #d7eefd 100%);
        border-color: #d7eefd;
        color: #000000;
      }

      .org-chart-connector {
        height: 20px;
        width: 2px;
        background: linear-gradient(to bottom, rgba(26, 41, 66, 0.3), rgba(26, 41, 66, 0.1));
        margin: 0 auto;
      }

      .org-chart-names .org-chart {
        gap: 18px;
      }

      .org-chart-names .org-chart-tier {
        gap: 14px 16px;
      }

      .org-chart-names .org-node {
        padding: 12px 18px;
        font-size: 0.7rem;
        letter-spacing: 1.1px;
        max-width: 230px;
        text-align: center;
        line-height: 1.3;
        word-break: break-word;
      }

      .org-chart-names .org-node.primary {
        font-size: 0.72rem;
      }

      .leadership-photo-layout {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 24px;
      }

      .leadership-photo-row {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        justify-items: center;
        gap: 12px;
        max-width: 210px;
      }

      .leadership-photo-card {
        background: #ffffff;
        border: 1px solid rgba(26, 41, 66, 0.12);
        border-radius: var(--radius-md);
        box-shadow: 0 10px 28px rgba(26, 41, 66, 0.12);
        padding: 12px;
      }

      .leadership-photo-card.top {
        max-width: 90px;
        width: 100%;
      }

      .leadership-photo-frame {
        border-radius: var(--radius-md);
        overflow: hidden;
        background: transparent;
        aspect-ratio: 4 / 5;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .leadership-photo-frame img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
      }

      .leadership-photo-role {
        margin: 10px 0 4px;
        text-align: center;
        font-size: 0.82rem;
        font-weight: 700;
        letter-spacing: 1px;
        color: #1a2942;
        line-height: 1.45;
      }

      .filter-group input,
      .filter-group select {
        background: #fafbfc;
        color: #1a1a1a;
        border: 2px solid rgba(26, 41, 66, 0.15);
        padding: 14px 16px;
        font-size: 0.95rem;
        outline: none;
        border-radius: var(--radius-sm);
        transition: all 0.3s ease;
      }

      .filter-group input:focus,
      .filter-group select:focus {
        border-color: #1f9bd9;
        box-shadow: 0 0 0 4px rgba(31, 155, 217, 0.15);
        background: #ffffff;
      }

      .filter-summary {
        font-size: 0.9rem;
        color: #6b7280;
        padding-bottom: 12px;
        font-weight: 500;
      }

      .advisors-section {
        padding-top: 50px;
      }

      .section-title {
        font-size: 2.8rem;
        font-weight: 400;
        color: #1a1a1a;
        text-align: left;
        margin: 0 0 50px 0;
        letter-spacing: 2.5px;
        position: relative;
        padding-bottom: 20px;
        max-width: 100%;
        word-wrap: break-word;
      }

      .section-title::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        width: 80px;
        height: 3px;
        background: linear-gradient(to right, #1f9bd9, transparent);
      }

      .members-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 20px;
      }

      .no-results {
        grid-column: 1 / -1;
        background: linear-gradient(135deg, #82bcdc 0%, #1ea2dd 100%);
        padding: 30px;
        color: rgba(255, 255, 255, 0.85);
        font-size: 1rem;
        border-left: 4px solid #1f9bd9;
        border-radius: var(--radius-sm);
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
      }

      .member-card {
        background: #ffffff;
        border-radius: var(--radius-md);
        overflow: hidden;
        transition: all 0.4s ease;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        border: 1px solid rgba(31, 155, 217, 0.15);
        min-width: 0;
      }

      .member-card:hover {
        transform: translateY(-8px);
        box-shadow: 0 12px 35px rgba(0, 0, 0, 0.18);
        border-color: rgba(31, 155, 217, 0.4);
      }

      .member-image {
        width: 100%;
        height: 300px;
        overflow: hidden;
        background: linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%);
        position: relative;
      }

      .member-image::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 50%;
        background: linear-gradient(to top, rgba(26, 41, 66, 0.4), transparent);
        opacity: 0;
        transition: opacity 0.4s ease;
      }

      .member-card:hover .member-image::after {
        opacity: 1;
      }

      .member-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.6s ease;
      }

      .member-image.full-height-photo img {
        object-fit: contain;
        object-position: center top;
      }

      .member-card:hover .member-image img {
        transform: scale(1.08);
      }

      .member-card:hover .member-image.full-height-photo img {
        transform: none;
      }

      .first-presidents-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        max-width: 240px;
        margin: 0 auto;
      }

      .first-president-slot {
        background: #ffffff;
        border: 1px solid rgba(26, 41, 66, 0.12);
        border-radius: var(--radius-md);
        box-shadow: 0 10px 28px rgba(26, 41, 66, 0.12);
        padding: 8px;
      }

      .first-president-slot:hover {
        transform: none;
        box-shadow: 0 10px 28px rgba(26, 41, 66, 0.12);
        border-color: rgba(26, 41, 66, 0.12);
      }

      .first-president-photo-slot {
        display: flex;
        align-items: center;
        justify-content: center;
        height: auto;
        border: none;
        border-radius: var(--radius-md);
        background: transparent;
        aspect-ratio: 5 / 6;
      }

      .first-president-photo-slot img {
        object-fit: contain;
        object-position: center top;
        transition: none;
      }

      .first-president-slot:hover .first-president-photo-slot img {
        transform: none;
      }

      .first-president-photo-slot::after {
        display: none;
      }

      .photo-slot-label {
        font-size: 0.95rem;
        font-weight: 700;
        letter-spacing: 0.6px;
        color: var(--accent-text);
      }

      .first-president-slot .member-info {
        padding: 10px 4px 4px;
        background: transparent;
        border-top: 0;
        text-align: center;
      }

      .first-president-slot .member-info h3 {
        margin: 0 0 8px;
        text-transform: none;
      }

      .first-president-slot .member-title {
        margin: 0;
      }

      .presidents-section .member-card,
      .advisors-section .member-card {
        background: #ffffff;
        border: 1px solid rgba(26, 41, 66, 0.12);
        border-radius: var(--radius-md);
        box-shadow: 0 10px 28px rgba(26, 41, 66, 0.12);
        padding: 8px;
      }

      .presidents-section .member-card:hover,
      .advisors-section .member-card:hover {
        transform: none;
        box-shadow: 0 10px 28px rgba(26, 41, 66, 0.12);
        border-color: rgba(26, 41, 66, 0.12);
      }

      .presidents-section .member-image,
      .advisors-section .member-image {
        display: flex;
        align-items: center;
        justify-content: center;
        height: auto;
        border: none;
        border-radius: var(--radius-md);
        background: transparent;
        aspect-ratio: 4 / 5;
      }

      .presidents-section .member-image.img-zoom,
      .advisors-section .member-image.img-zoom {
        border-radius: var(--radius-md);
      }

      .presidents-section .member-image img,
      .advisors-section .member-image img {
        border-radius: var(--radius-md);
      }

      .presidents-section .member-image .img-sheen,
      .advisors-section .member-image .img-sheen {
        border-radius: var(--radius-md);
      }

      .presidents-section .member-image::after,
      .advisors-section .member-image::after {
        display: none;
      }

      .presidents-section .member-image img,
      .advisors-section .member-image img {
        object-fit: contain;
        object-position: center top;
        transition: none;
      }

      .presidents-section .member-card:hover .member-image img,
      .advisors-section .member-card:hover .member-image img {
        transform: none;
      }

      .presidents-section .member-info,
      .advisors-section .member-info {
        padding: 8px 4px 4px;
        background: transparent;
        border-top: 0;
        text-align: center;
      }

      .presidents-section .member-info h3,
      .advisors-section .member-info h3 {
        margin: 0 0 8px;
      }

      .presidents-section .member-title,
      .advisors-section .member-title {
        margin: 0;
      }

      .presidents-section .member-email,
      .presidents-section .learn-more,
      .advisors-section .member-email,
      .advisors-section .learn-more {
        display: none;
      }

      .member-info {
        padding: 28px 24px;
        background: #ffffff;
        border-top: 3px solid #1f9bd9;
      }

      .member-info h3 {
        font-size: 1rem;
        font-weight: 600;
        color: #1a1a1a;
        margin: 0 0 10px 0;
        line-height: 1.4;
        text-transform: none;
        letter-spacing: 0.8px;
        word-wrap: break-word;
        overflow-wrap: break-word;
      }

      .member-title {
        font-size: 0.85rem;
        color: #6b7280;
        margin: 0 0 6px 0;
        line-height: 1.5;
        font-weight: 500;
      }

      .member-email {
        font-size: 0.8rem;
        color: #9ca3af;
        margin: 0 0 18px 0;
        line-height: 1.4;
        word-break: break-word;
        overflow-wrap: break-word;
      }

      .learn-more {
        font-size: 0.78rem;
        color: var(--accent-text);
        text-decoration: none;
        font-weight: 700;
        letter-spacing: 1.5px;
        display: inline-flex;
        align-items: center;
        transition: all 0.3s ease;
        position: relative;
        padding: 8px 0;
        min-height: 44px;
        line-height: 1.4;
      }

      .learn-more::after {
        content: '→';
        margin-left: 8px;
        transition: margin-left 0.3s ease;
      }

      .learn-more:hover {
        color: var(--accent-text);
      }

      .learn-more:hover::after {
        margin-left: 12px;
      }

      .load-more-container {
        text-align: center;
        margin-top: 50px;
      }

      .load-more-btn {
        background: linear-gradient(135deg, #1f9bd9 0%, #1f9bd9 100%);
        border: none;
        color: white;
        padding: 14px 50px;
        font-size: 0.9rem;
        font-weight: 700;
        border-radius: var(--radius-sm);
        letter-spacing: 2px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(31, 155, 217, 0.3);
      }

      .load-more-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(31, 155, 217, 0.4);
        background: linear-gradient(135deg, #1f9bd9 0%, #82BCDC 100%);
      }

      /* Services Info Section */
      .services-info-section {
        --services-heading-font: 'Georgia', 'Times New Roman', serif;
        --services-body-font: 'Trebuchet MS', 'Segoe UI', sans-serif;
        background: #ffffff;
        padding: 80px 0 90px 0;
        position: relative;
        overflow: hidden;
      }

      .services-info-section::before {
        content: none;
      }

      .services-info-section .container {
        position: relative;
        z-index: 1;
      }

      .section-title-white {
        font-size: 2.7rem;
        font-weight: 600;
        color: #1a1a1a;
        text-align: center;
        margin: 0 0 40px 0;
        letter-spacing: 2px;
        max-width: 100%;
        word-wrap: break-word;
      }

      .services-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 28px;
      }

      .service-box {
        position: relative;
        background: linear-gradient(145deg, rgba(255, 255, 255, 0.96), rgba(252, 250, 246, 0.9));
        padding: 28px 26px 26px;
        text-align: left;
        border-radius: var(--radius-md);
        border: 1px solid rgba(26, 41, 66, 0.08);
        box-shadow: 0 18px 40px rgba(20, 28, 40, 0.12);
        transition:
          transform 0.25s ease,
          box-shadow 0.25s ease,
          border-color 0.25s ease;
        overflow: hidden;
      }

      .service-box::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: linear-gradient(90deg, #1f9bd9, #4e6a8a);
      }

      .service-box:hover {
        transform: translateY(-8px);
        border-color: rgba(78, 106, 138, 0.2);
        box-shadow: 0 22px 46px rgba(20, 28, 40, 0.18);
      }

      .service-box h3 {
        font-size: 1.15rem;
        font-weight: 600;
        color: #1a1a1a;
        margin: 0 0 10px 0;
        line-height: 1.4;
      }

      .service-box p {
        font-size: 0.9rem;
        line-height: 1.6;
        color: #4b5563;
        margin: 0 0 18px 0;
      }

      .service-link {
        font-size: 0.7rem;
        color: #1a1a1a;
        text-decoration: none;
        font-weight: 600;
        letter-spacing: 1.5px;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        transition:
          color 0.3s ease,
          transform 0.3s ease;
      }

      .service-link:hover {
        color: var(--accent-text);
        transform: translateX(3px);
      }

      /* Services Section */
      .services-section {
        --services-heading-font: 'Georgia', 'Times New Roman', serif;
        --services-body-font: 'Trebuchet MS', 'Segoe UI', sans-serif;
        background: #ffffff;
        padding: 90px 0 100px;
        position: relative;
        overflow: hidden;
      }

      .services-section::before {
        content: '';
        position: absolute;
        inset: 0;
        background: none;
        pointer-events: none;
      }

      .section-heading {
        font-size: 2.6rem;
        font-weight: 600;
        color: #1a1a1a;
        text-align: center;
        margin: 0 0 12px 0;
        letter-spacing: 2px;
        max-width: 100%;
        word-wrap: break-word;
      }

      .section-subheading {
        font-size: 0.95rem;
        color: #1a1a1a;
        text-align: center;
        margin: 0 0 60px 0;
        font-style: italic;
      }

      .services-content {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 36px;
        position: relative;
        z-index: 1;
      }

      /* Service Links */
      .service-links {
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .service-item {
        display: flex;
        gap: 20px;
        align-items: flex-start;
        padding: 26px 28px;
        min-width: 0;
        background: linear-gradient(135deg, #ffffff 0%, #e8f1f7 100%);
        border-radius: var(--radius-lg);
        border: 1px solid rgba(26, 41, 66, 0.08);
        box-shadow: 0 16px 32px rgba(20, 28, 40, 0.1);
        cursor: pointer;
        transition:
          transform 0.25s ease,
          box-shadow 0.25s ease,
          border-color 0.25s ease;
      }

      .service-item:hover {
        border-color: rgba(139, 115, 85, 0.35);
        transform: translateY(-6px);
        box-shadow: 0 20px 36px rgba(20, 28, 40, 0.14);
      }

      .service-item.active {
        border-color: #1f9bd9;
        /* background: linear-gradient(135deg, #fff8ef 0%, #D7EEFD 100%); */
        box-shadow: 0 22px 40px rgba(139, 115, 85, 0.22);
      }

      .service-icon {
        flex-shrink: 0;
        width: 42px;
        height: 42px;
        background: radial-gradient(circle at 30% 30%, #1f9bd9, #1f9bd9);
        color: white;
        border-radius: var(--radius-md);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.1rem;
        box-shadow: 0 10px 18px rgba(139, 115, 85, 0.35);
      }

      .service-item.active .service-icon {
        /* background: radial-gradient(circle at 30% 30%, #b59b7a, #6d5a43); */
      }

      .service-text h3 {
        font-size: 1.05rem;
        font-weight: 600;
        color: #1a1a1a;
        line-height: 1.5;
        margin: 0 0 12px 0;
      }

      .service-text p {
        font-size: 0.9rem;
        line-height: 1.6;
        color: #5b5f66;
        margin: 0;
      }

      .service-text ol {
        margin: 0;
        padding-left: 20px;
        color: #333;
      }

      .service-text li {
        font-size: 0.9rem;
        line-height: 1.8;
        margin-bottom: 8px;
      }

      /* Service Details */
      .service-details {
        display: flex;
        flex-direction: column;
        gap: 18px;
      }

      .detail-box {
        display: flex;
        gap: 20px;
        align-items: flex-start;
        padding: 28px 30px;
        min-width: 0;
        background: linear-gradient(140deg, #ffffff 0%, #f8f4ee 100%);
        border-radius: var(--radius-lg);
        border: 1px solid rgba(26, 41, 66, 0.08);
        box-shadow: 0 18px 36px rgba(20, 28, 40, 0.12);
      }

      .detail-icon {
        flex-shrink: 0;
        width: 42px;
        height: 42px;
        background: radial-gradient(circle at 30% 30%, #1f9bd9, #1f9bd9);
        color: white;
        border-radius: var(--radius-md);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.1rem;
        box-shadow: 0 10px 18px rgba(139, 115, 85, 0.35);
      }

      .detail-content h4 {
        font-size: 1rem;
        font-weight: 600;
        color: #1a1a1a;
        margin: 0 0 15px 0;
        line-height: 1.6;
      }

      .detail-content ol {
        margin: 0 0 20px 0;
        padding-left: 20px;
        color: #333;
      }

      .detail-content li {
        font-size: 0.9rem;
        line-height: 1.8;
        margin-bottom: 10px;
      }

      .detail-content p {
        font-size: 0.9rem;
        line-height: 1.8;
        color: #333;
        margin: 0 0 15px 0;
        text-align: justify;
      }
      .service-text,
      .detail-content {
        min-width: 0;
        overflow-wrap: break-word;
      }

      .reveal-on-scroll {
        opacity: 0;
        transform: translateY(16px);
        transition:
          opacity 0.7s ease,
          transform 0.7s ease;
        transition-delay: var(--reveal-delay, 0ms);
        will-change: opacity, transform;
      }

      .reveal-on-scroll.is-visible {
        opacity: 1;
        transform: translateY(0);
      }

      .services-grid .service-box:nth-child(1) {
        --reveal-delay: 0ms;
      }

      .services-grid .service-box:nth-child(2) {
        --reveal-delay: 90ms;
      }

      .services-grid .service-box:nth-child(3) {
        --reveal-delay: 180ms;
      }

      .service-links .service-item:nth-child(1) {
        --reveal-delay: 40ms;
      }

      .service-links .service-item:nth-child(2) {
        --reveal-delay: 120ms;
      }

      .service-links .service-item:nth-child(3) {
        --reveal-delay: 200ms;
      }

      .service-links .service-item:nth-child(4) {
        --reveal-delay: 280ms;
      }

      .service-details .detail-box {
        --reveal-delay: 140ms;
      }

      @media (prefers-reduced-motion: reduce) {
        .reveal-on-scroll {
          opacity: 1;
          transform: none;
          transition: none;
        }
      }

      /* ==================== RESPONSIVE MEDIA QUERIES ==================== */

      /* Large Desktop (1440px and above) */
      @media (min-width: 1440px) {
        .container {
          max-width: 1400px;
        }

        .hero-title,
        .hero-content-left {
          font-size: 4rem;
        }

        .section-title,
        .section-title-white,
        .section-heading {
          font-size: 3.2rem;
        }
      }

      /* Desktop and Laptop (1024px - 1439px) */
      @media (max-width: 1439px) {
        .container {
          max-width: 1100px;
        }
      }

      /* Medium Desktop / Small Laptop (1024px - 1280px) */
      @media (max-width: 1280px) {
        .president-card-large {
          grid-template-columns: 320px 1fr;
        }

        .president-info-large {
          padding: 50px 60px;
        }

        .members-grid {
          grid-template-columns: repeat(3, 1fr);
        }

        .services-grid {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      /* Tablet Landscape (900px - 1024px) */
      @media (max-width: 1024px) {
        .hero-section {
          min-height: 350px;
          padding: 60px 20px;
        }

        .hero-title,
        .hero-content-left {
          font-size: 3rem;
        }

        .president-card-large {
          grid-template-columns: 280px 1fr;
        }

        .president-info-large {
          padding: 40px 50px;
          min-height: 400px;
        }

        .president-title-underlined {
          font-size: 2.4rem;
        }

        .section-title,
        .section-title-white,
        .section-heading {
          font-size: 2.4rem;
        }

        .members-filter {
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          padding: 25px;
        }

        .filter-summary {
          grid-column: 1 / -1;
          padding-bottom: 0;
          padding-top: 10px;
        }

        .members-grid {
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .services-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 25px;
        }

        .services-content {
          gap: 30px;
        }

        .leadership-photo-row {
          max-width: 760px;
          gap: 18px;
        }

        .about-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .service-item,
        .detail-box {
          padding: 24px;
        }
      }

      /* Tablet Portrait (768px - 900px) */
      @media (max-width: 900px) {
        .hero-title,
        .hero-content-left {
          font-size: 2.5rem;
          letter-spacing: 2px;
        }

        .president-card-large {
          grid-template-columns: 1fr;
        }

        .president-image-large {
          min-height: 400px;
        }

        .president-info-large {
          padding: 50px 40px;
          min-height: auto;
        }

        .president-title-underlined {
          font-size: 2.2rem;
        }

        .members-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .services-grid {
          grid-template-columns: 1fr;
          gap: 30px;
        }

        .services-content {
          grid-template-columns: 1fr;
        }

        .service-links {
          order: 0;
        }

        .service-details {
          order: 1;
        }

        .services-section {
          padding: 70px 0;
        }

        .leadership-photo-row {
          grid-template-columns: 1fr;
          max-width: 430px;
        }
      }

      /* Mobile Landscape / Small Tablet (600px - 768px) */
      @media (max-width: 768px) {
        .container {
          padding: 0 15px;
        }

        .section-title {
          text-align: left;
        }

        .section-title-white,
        .section-heading {
          text-align: center;
        }

        .hero-section {
          min-height: 280px;
          padding: 50px 15px;
        }

        .hero-title,
        .hero-content-left {
          font-size: 2rem;
        }

        .president-image-large {
          min-height: 350px;
        }

        .president-info-large {
          padding: 35px 30px;
        }

        .president-title-underlined {
          font-size: 1.9rem;
        }

        .president-description {
          font-size: 0.95rem;
        }

        .senior-label-section {
          padding: 40px 0 0 0;
        }

        .members-filter-section {
          padding: 0 0 25px 0;
        }

        .members-filter {
          grid-template-columns: 1fr;
          gap: 15px;
          padding: 20px;
        }

        .filter-summary {
          grid-column: 1;
          font-size: 0.85rem;
        }

        .section-title,
        .section-title-white,
        .section-heading {
          font-size: 2rem;
          margin-bottom: 35px;
        }

        .members-section {
          padding: 25px 0 60px 0;
        }

        .advisors-section {
          padding-top: 40px;
        }

        .members-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 15px;
        }

        .member-image {
          height: 240px;
        }

        .member-info {
          padding: 22px 18px;
        }

        .member-info h3 {
          font-size: 0.9rem;
        }

        .member-title {
          font-size: 0.8rem;
        }

        .member-email {
          font-size: 0.75rem;
        }

        .services-info-section {
          padding: 60px 0 70px 0;
        }

        .service-item,
        .detail-box {
          padding: 20px;
          gap: 15px;
        }

        .service-icon,
        .detail-icon {
          width: 36px;
          height: 36px;
          font-size: 1rem;
        }

        .service-text h3,
        .detail-content h4 {
          font-size: 0.98rem;
        }

        .service-text p,
        .service-text li,
        .detail-content p,
        .detail-content li {
          font-size: 0.88rem;
        }
      }

      /* Org chart mobile adjustments */
      @media (max-width: 768px) {
        .org-chart-section {
          padding: 50px 0 40px;
        }
        .org-chart-header,
        .section-head-wrap {
          flex-direction: column;
          align-items: flex-start;
          gap: 12px;
        }
        .org-chart-subtitle {
          font-size: 0.95rem;
          margin-bottom: 28px;
        }
        .org-chart-tier {
          gap: 12px 14px;
        }
        .org-node {
          padding: 12px 18px;
          font-size: 0.7rem;
          letter-spacing: 1px;
        }
        .org-chart-names .org-node {
          padding: 10px 14px;
          font-size: 0.65rem;
          max-width: 100%;
        }

        .leadership-photo-layout {
          gap: 16px;
        }

        .leadership-photo-frame img {
          height: 100%;
        }

        .leadership-photo-role {
          font-size: 0.75rem;
        }
      }

      @media (max-width: 600px) {
        .org-chart-section {
          padding: 40px 0 35px;
        }
        .org-chart-tier {
          gap: 10px 12px;
        }
        .org-node {
          padding: 10px 14px;
          font-size: 0.65rem;
        }
        .org-chart-names .org-node {
          padding: 8px 12px;
          font-size: 0.6rem;
        }
      }

      @media (max-width: 480px) {
        .org-chart-section {
          padding: 35px 0 30px;
        }
        .org-chart-header {
          margin-bottom: 15px;
        }
        .org-chart-subtitle {
          font-size: 0.9rem;
          margin-bottom: 22px;
        }
        .org-chart-tier {
          gap: 8px 10px;
        }
        .org-node {
          padding: 8px 12px;
          font-size: 0.6rem;
          letter-spacing: 0.8px;
        }
        .org-chart-names .org-node {
          padding: 6px 10px;
          font-size: 0.55rem;
        }
      }

      /* Mobile Portrait (480px - 600px) */
      @media (max-width: 600px) {
        .hero-section {
          min-height: 240px;
          padding: 40px 15px;
        }

        .hero-title,
        .hero-content-left {
          font-size: 1.7rem;
        }

        .president-image-large {
          min-height: 320px;
        }

        .president-info-large {
          padding: 30px 25px;
        }

        .president-title-underlined {
          font-size: 1.7rem;
        }

        .section-title,
        .section-title-white,
        .section-heading {
          font-size: 1.8rem;
        }

        .members-grid {
          grid-template-columns: 1fr;
        }

        .about-section {
          padding: 45px 0 30px;
        }

        .about-grid {
          grid-template-columns: 1fr;
        }

        .about-card-image {
          height: 130px;
        }

        .member-image {
          height: 280px;
        }

        .load-more-btn {
          padding: 12px 35px;
          font-size: 0.85rem;
        }

        .services-grid {
          gap: 25px;
        }
      }

      /* Small Mobile (320px - 480px) */
      @media (max-width: 480px) {
        .container {
          padding: 0 12px;
        }

        .hero-section {
          min-height: 220px;
          padding: 35px 12px;
        }

        .hero-title,
        .hero-content-left {
          font-size: 1.5rem;
          letter-spacing: 1px;
        }

        .president-image-large {
          min-height: 280px;
        }

        .president-info-large {
          padding: 25px 20px;
        }

        .president-title-underlined {
          font-size: 1.5rem;
          margin-bottom: 20px;
          padding-bottom: 15px;
        }

        .president-description {
          font-size: 0.88rem;
          line-height: 1.7;
        }

        .senior-label {
          font-size: 0.75rem;
        }

        .filter-group label {
          font-size: 0.75rem;
        }

        .filter-group input,
        .filter-group select {
          padding: 12px 14px;
          font-size: 0.88rem;
        }

        .section-title,
        .section-title-white,
        .section-heading {
          font-size: 1.6rem;
          margin-bottom: 30px;
        }

        .section-subheading {
          font-size: 0.88rem;
          margin-bottom: 35px;
        }

        .member-image {
          height: 260px;
        }

        .member-info {
          padding: 20px 15px;
        }

        .member-info h3 {
          font-size: 0.85rem;
        }

        .member-title {
          font-size: 0.75rem;
        }

        .member-email {
          font-size: 0.7rem;
          margin-bottom: 15px;
        }

        .learn-more {
          font-size: 0.75rem;
        }

        .load-more-container {
          margin-top: 35px;
        }

        .load-more-btn {
          padding: 11px 30px;
          font-size: 0.8rem;
        }

        .services-info-section {
          padding: 50px 0 60px 0;
        }

        .service-box h3 {
          font-size: 1.05rem;
        }

        .service-box p {
          font-size: 0.88rem;
        }

        .service-link {
          font-size: 0.72rem;
        }

        .services-section {
          padding: 60px 0;
        }

        .service-item,
        .detail-box {
          padding: 18px 15px;
          gap: 12px;
        }

        .service-icon,
        .detail-icon {
          width: 34px;
          height: 34px;
          font-size: 0.98rem;
        }

        .service-text h3,
        .detail-content h4 {
          font-size: 0.92rem;
          margin-bottom: 12px;
        }

        .service-text p,
        .service-text li,
        .detail-content p,
        .detail-content li {
          font-size: 0.82rem;
          line-height: 1.7;
        }
      }

      /* Extra Small Mobile (below 375px) */
      @media (max-width: 375px) {
        .hero-title,
        .hero-content-left {
          font-size: 1.3rem;
        }

        .president-title-underlined {
          font-size: 1.3rem;
        }

        .section-title,
        .section-title-white,
        .section-heading {
          font-size: 1.4rem;
        }

        .member-image {
          height: 240px;
        }
      }

      /* Landscape Orientation for Mobile Devices */
      @media (max-height: 500px) and (orientation: landscape) {
        .hero-section {
          min-height: 200px;
          padding: 30px 15px;
        }

        .hero-title,
        .hero-content-left {
          font-size: 1.6rem;
        }

        .president-image-large {
          min-height: 280px;
        }
      }

      /* Home-style: loader, cursor, tilt, mag, ripple */
      @keyframes fillBar {
        0% {
          width: 0;
        }
        60% {
          width: 70%;
        }
        100% {
          width: 100%;
        }
      }
      @keyframes labelPulse {
        0%,
        100% {
          opacity: 0.4;
        }
        50% {
          opacity: 1;
        }
      }
      @keyframes rOrbit1 {
        from {
          transform: rotateX(65deg) rotateZ(0);
        }
        to {
          transform: rotateX(65deg) rotateZ(360deg);
        }
      }
      @keyframes rOrbit2 {
        from {
          transform: rotateX(65deg) rotateZ(120deg);
        }
        to {
          transform: rotateX(65deg) rotateZ(480deg);
        }
      }
      @keyframes rOrbit3 {
        from {
          transform: rotateX(65deg) rotateZ(240deg);
        }
        to {
          transform: rotateX(65deg) rotateZ(600deg);
        }
      }
      @keyframes float {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(-8px);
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
      @keyframes rippleAnim {
        to {
          transform: scale(1);
          opacity: 0;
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
      .loader {
        position: fixed;
        inset: 0;
        background: linear-gradient(135deg, #080e1a, #82bcdc);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 32px;
        z-index: 9999;
        transition:
          opacity 0.7s ease,
          visibility 0.7s ease,
          transform 0.7s ease;
      }
      .loader.out {
        opacity: 0;
        visibility: hidden;
        transform: scale(1.06);
        pointer-events: none;
      }
      .loader-sphere {
        width: 120px;
        height: 120px;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .sphere-ring {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        border: 1px solid rgba(31, 155, 217, 0.35);
      }
      .loader .r1 {
        inset: 10px;
        animation: rOrbit1 2.5s linear infinite;
      }
      .loader .r2 {
        inset: 0;
        animation: rOrbit2 3.5s linear infinite;
      }
      .loader .r3 {
        inset: -12px;
        animation: rOrbit3 5s linear infinite;
      }
      .sphere-core {
        width: 52px;
        height: 52px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(31, 155, 217, 0.25), rgba(31, 155, 217, 0.05));
        border: 1px solid rgba(31, 155, 217, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--accent-text);
        box-shadow: 0 0 30px rgba(31, 155, 217, 0.3);
        animation: float 3s ease-in-out infinite;
      }
      .sphere-core svg {
        width: 30px;
        height: 30px;
      }
      .loader-track {
        width: 220px;
        height: 3px;
        background: rgba(255, 255, 255, 0.08);
        border-radius: 99px;
        overflow: hidden;
      }
      .loader-fill {
        height: 100%;
        background: linear-gradient(90deg, #1f9bd9, #e0b98a);
        border-radius: 99px;
        animation: fillBar 2s ease-in-out infinite;
      }
      .loader-label {
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 2px;
        color: var(--accent-text);
        animation: labelPulse 2s ease-in-out infinite;
      }
      .org-header-line,
      /* .section-head-wrap .org-header-line {
        width: 60px;
        height: 3px;
        background: linear-gradient(90deg, #1f9bd9, #d4a06a);
      } */
      .section-head-wrap {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 24px;
        flex-wrap: wrap;
      }
      .org-chart-header {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .anim-line {
        animation: lineExpand 0.8s ease-out both;
      }
      .anim-up {
        animation: upFade 0.7s cubic-bezier(0.23, 1, 0.32, 1) both;
        opacity: 0;
      }
      .a-d1 {
        animation-delay: 0.15s;
      }
      .tilt-card {
        transform-style: preserve-3d;
        position: relative;
        overflow: hidden;
        transition:
          transform 0.5s cubic-bezier(0.23, 1, 0.32, 1),
          box-shadow 0.5s ease;
        opacity: 0;
        animation: cardIn 0.7s cubic-bezier(0.23, 1, 0.32, 1) calc(var(--i, 0) * 0.1s) forwards;
      }
      .tilt-shine {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        pointer-events: none;
        z-index: 10;
        background: linear-gradient(
          105deg,
          transparent 45%,
          rgba(255, 255, 255, 0.18) 50%,
          transparent 55%
        );
        transform: translateX(-120%) skewX(-20deg);
      }
      .img-zoom {
        overflow: hidden;
        position: relative;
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
      .mag-btn {
        position: relative;
        overflow: hidden;
        transition: transform 0.25s ease;
      }
      .mag-btn::before {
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
      .mag-btn:hover::before {
        animation: shimmerSweep 0.6s ease forwards;
      }

      /* ── Dark Mode ── */
      :host-context([data-theme="dark"]) .org-page { background: #1a2332; }
      :host-context([data-theme="dark"]) .page-container { background: #1a2332; }
      :host-context([data-theme="dark"]) .first-president-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .president-card-large { background: #243447; }
      :host-context([data-theme="dark"]) .president-info-large { background: #243447; }
      :host-context([data-theme="dark"]) .president-title-underlined { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .president-description { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .president-description strong { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .section-tag span { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .section-title { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .section-title-white { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .section-heading { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .section-subheading { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .section-description { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .president-info { background: #243447; }
      :host-context([data-theme="dark"]) .president-name { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .president-title-text { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .president-bio { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .about-section { background: radial-gradient(circle at 12% 18%, rgba(88,166,255,0.06), transparent 45%), radial-gradient(circle at 88% 12%, rgba(139,148,158,0.06), transparent 48%), linear-gradient(180deg, #1a2332 0%, #243447 100%); border-bottom-color: #2d4156; }
      :host-context([data-theme="dark"]) .about-card { background: #243447; border-color: #2d4156; box-shadow: 0 8px 20px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .about-card:hover { border-color: rgba(88,166,255,0.3); box-shadow: 0 12px 26px rgba(0,0,0,0.5); }
      :host-context([data-theme="dark"]) .about-card-body h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .about-card-image { background-color: #2a3d52; }
      :host-context([data-theme="dark"]) .senior-label-section { background: #1a2332; border-top-color: rgba(88,166,255,0.2); }
      :host-context([data-theme="dark"]) .members-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .members-filter-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .members-filter { background: #243447; box-shadow: 0 4px 20px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .filter-group label { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .filter-group input,
      :host-context([data-theme="dark"]) .filter-group select { background: #1a2332; color: #e4eaf0; border-color: #2d4156; }
      :host-context([data-theme="dark"]) .filter-group input:focus,
      :host-context([data-theme="dark"]) .filter-group select:focus { background: #243447; border-color: #4fc3f7; }
      :host-context([data-theme="dark"]) .filter-summary { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .org-chart-section { background: linear-gradient(180deg, #1a2332 0%, #243447 100%); border-bottom-color: #2d4156; }
      :host-context([data-theme="dark"]) .org-chart-section.org-chart-names { background: linear-gradient(180deg, #1a2332 0%, #243447 100%); }
      :host-context([data-theme="dark"]) .org-chart-section .section-title { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .org-node { background: #2a3d52; border-color: #2d4156; color: #e4eaf0; box-shadow: 0 8px 20px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .org-node.muted { background: linear-gradient(135deg, rgba(31,155,217,0.15) 0%, rgba(31,155,217,0.1) 100%); border-color: rgba(31,155,217,0.3); color: #e4eaf0; }
      :host-context([data-theme="dark"]) .org-chart-subtitle { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .org-chart-connector { background: linear-gradient(to bottom, rgba(139,148,158,0.3), rgba(139,148,158,0.1)); }
      :host-context([data-theme="dark"]) .leadership-photo-card { background: #243447; border-color: #2d4156; box-shadow: 0 10px 28px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .leadership-photo-role { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .leadership-photo-name { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .leadership-photo-detail { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .chart-card { background: #243447; border-color: rgba(240,246,252,0.1); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .chart-card .chart-name { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .chart-card .chart-role { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .member-card { background: #243447; border-color: #2d4156; box-shadow: 0 4px 20px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .member-card:hover { box-shadow: 0 12px 35px rgba(0,0,0,0.5); border-color: rgba(88,166,255,0.4); }
      :host-context([data-theme="dark"]) .member-image { background: linear-gradient(135deg, #2a3d52 0%, #2d4156 100%); }
      :host-context([data-theme="dark"]) .member-info { background: #243447; border-top-color: #4fc3f7; }
      :host-context([data-theme="dark"]) .member-info h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .member-title { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .member-email { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .first-president-slot { background: #243447; border-color: #2d4156; box-shadow: 0 10px 28px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .presidents-section .member-card,
      :host-context([data-theme="dark"]) .advisors-section .member-card { background: #243447; border-color: #2d4156; box-shadow: 0 10px 28px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .services-info-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .service-box { background: linear-gradient(145deg, #243447, #2a3d52); border-color: #2d4156; box-shadow: 0 18px 40px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .service-box:hover { border-color: rgba(88,166,255,0.3); box-shadow: 0 22px 46px rgba(0,0,0,0.5); }
      :host-context([data-theme="dark"]) .service-box h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .service-box p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .service-link { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .services-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .service-item { background: linear-gradient(135deg, #243447 0%, #2a3d52 100%); border-color: #2d4156; box-shadow: 0 16px 32px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .service-item:hover { border-color: rgba(88,166,255,0.35); box-shadow: 0 20px 36px rgba(0,0,0,0.5); }
      :host-context([data-theme="dark"]) .service-item.active { border-color: #4fc3f7; }
      :host-context([data-theme="dark"]) .service-text h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .service-text p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .service-text ol { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .detail-box { background: linear-gradient(140deg, #243447 0%, #2a3d52 100%); border-color: #2d4156; box-shadow: 0 18px 36px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .detail-content h4 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .detail-content p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .detail-content ol { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .jurisdiction-section { background: #243447; }
      :host-context([data-theme="dark"]) .jurisdiction-card { background: #2a3d52; border-color: rgba(240,246,252,0.1); }
      :host-context([data-theme="dark"]) .jurisdiction-card h4 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .jurisdiction-card p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .greffe-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .greffe-card { background: #243447; border-color: rgba(240,246,252,0.1); }
      :host-context([data-theme="dark"]) .greffe-card h4 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .greffe-card p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .rubric-card { background: #243447; border-color: rgba(240,246,252,0.1); }
      :host-context([data-theme="dark"]) .rubric-card h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .rubric-card p,
      :host-context([data-theme="dark"]) .rubric-card li { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .highcharts-container .highcharts-background { fill: transparent; }
    `,
  ],
})
export class OrganizationComponent implements OnInit, AfterViewInit {
  @Input() embedded = false;

  readonly firstPresidents = [
    {
      slot: 1,
      name: 'Félix VUNDUAWE te PEMAKO',
      subtitleKey: 'organization.firstPresidents.honoraryTitle',
      image:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772552204/F%C3%A9lix_VUNDUAWE_te_PEMAKO..jpg_1_usgopn.jpg',
    },
    {
      slot: 2,
      name: 'Marthe ODIO NONDE',
      subtitleKey: 'organization.firstPresidents.honoraryTitleSecond',
      image:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772554526/Marthe_ODIO_NONDE.jpg_1_pzymzp.jpg',
    },
    {
      slot: 3,
      name: 'Brigitte NSENSELE wa NSENSELE',
      subtitleKey: 'organization.firstPresidents.honoraryTitleThird',
      image:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772555485/Brigitte_NSENSELE_wa_NSENSELE_OK.jpg_ndsjzg.jpg',
    },
  ];

  readonly aboutCards: {
    titleKey: string;
    section: string;
    imageUrl: string;
    route?: string[];
    imageFit?: 'cover' | 'contain';
    imageSize?: string;
    imageBackground?: string;
  }[] = [
    {
      titleKey: 'organization.about.cards.historique',
      section: 'historique',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1775667096/Historique_ztecci.jpg',
    },
    {
      titleKey: 'organization.about.cards.fondements',
      section: 'fondements',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1775666645/Fondement_juridique_yeskeu.jpg',
    },
    {
      titleKey: 'organization.about.cards.missions',
      section: 'missions',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1775665794/Mission_ntk5m4.jpg',
    },
    {
      titleKey: 'organization.about.cards.competences',
      section: 'competences',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1775666183/Competences_uxjyl2.jpg',
    },
    {
      titleKey: 'organization.about.cards.organisations',
      section: 'organisations',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1776970595/eb5b762212931306d5babb699fb8500f4217fb2425c3e277293dd1d3c407b317_xnlsvu.png',
      imageSize: '100%',
    },
    {
      titleKey: 'organization.about.cards.procedures',
      section: 'procedures',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1780918035/WhatsApp_Image_2026-06-06_at_22.38.35_lkggsw.jpg',
    },
    {
      titleKey: 'organization.about.cards.presidence',
      section: 'premiere-presidente',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1775726305/Presidence_du_conseil_detat_oddnb9.jpg',
      imageFit: 'contain',
      imageSize: '45%',
      imageBackground: '#ffffff',
    },
  ];

  @ViewChild('orgChartContainer', { static: true })
  orgChartContainer!: ElementRef<HTMLDivElement>;

  private readonly destroyRef = inject(DestroyRef);
  private readonly memberService = inject(MemberService);
  private readonly i18n = inject(I18nService);
  private chartInstance?: Chart;
  private highchartsRoot?: HighchartsStatic;
  private resizeObserver?: ResizeObserver;
  private scrollObserver?: IntersectionObserver;
  private readonly handleVisibilityChange = () => {
    if (!document.hidden) {
      this.chartInstance?.reflow();
    }
  };

  readonly presidents = this.memberService.presidents;
  readonly advisors = this.memberService.advisors;

  readonly isLoading = signal(true);
  readonly selectedService = signal<string>('divisions');
  readonly searchTerm = signal('');
  readonly roleFilter = signal<RoleFilter>('all');
  readonly normalizedSearchTerm = computed(() => this.searchTerm().trim().toLowerCase());

  ngOnInit() {
    setTimeout(() => this.isLoading.set(false), 1500);
  }

  ngAfterViewInit() {
    this.initScrollReveal();
    this.destroyRef.onDestroy(() => {
      this.scrollObserver?.disconnect();
      this.scrollObserver = undefined;
    });

    this.initHighchartsModules().then((Highcharts) => {
      if (!Highcharts) {
        return;
      }

      this.renderOrganizationChart(Highcharts);
      this.setupChartObservers(this.orgChartContainer);
      this.destroyRef.onDestroy(() => {
        this.chartInstance?.destroy();
        this.chartInstance = undefined;
        document.removeEventListener('visibilitychange', this.handleVisibilityChange);
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
      });
    });
  }

  private setupChartObservers(container: ElementRef<HTMLDivElement>) {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.chartInstance?.reflow());
      this.resizeObserver.observe(container.nativeElement);
    }

    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private initScrollReveal() {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal-on-scroll'));
    if (elements.length === 0) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      this.revealAll(elements);
      return;
    }

    if (!this.scrollObserver) {
      this.scrollObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              return;
            }

            const target = entry.target as HTMLElement;
            target.classList.add('is-visible');
            observer.unobserve(target);
          });
        },
        { threshold: 0.15, rootMargin: '0px 0px -10% 0px' },
      );
    }

    elements.forEach((element) => {
      if (!element.classList.contains('is-visible')) {
        this.scrollObserver?.observe(element);
      }
    });
  }

  private revealAll(elements: HTMLElement[]) {
    elements.forEach((element) => element.classList.add('is-visible'));
  }

  tilt(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
    const dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
    const tx = -dy * 14;
    const ty = dx * 14;
    el.style.transform = `perspective(900px) rotateX(${tx}deg) rotateY(${ty}deg) translateZ(14px)`;
    el.style.boxShadow = `${-ty * 1.5}px ${tx * 1.5}px 50px rgba(0,0,0,.18)`;
    const shine = el.querySelector<HTMLElement>('.tilt-shine');
    if (shine) {
      shine.style.transform = `translateX(${dx * 60}%) translateY(${dy * 40}%) skewX(-20deg)`;
      shine.style.opacity = '.7';
    }
  }

  tiltReset(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    el.style.transform = '';
    el.style.boxShadow = '';
    const shine = el.querySelector<HTMLElement>('.tilt-shine');
    if (shine) {
      shine.style.transform = 'translateX(-120%) skewX(-20deg)';
      shine.style.opacity = '0';
    }
  }

  mag(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width / 2) * 0.4;
    const dy = (e.clientY - r.top - r.height / 2) * 0.4;
    el.style.transform = `translate(${dx}px,${dy}px)`;
  }

  magOut(e: MouseEvent) {
    (e.currentTarget as HTMLElement).style.transform = '';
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

  private async initHighchartsModules(): Promise<HighchartsStatic | null> {
    if (this.highchartsRoot) {
      return this.highchartsRoot;
    }

    const [highchartsModule, sankeyModule, organizationModule] = await Promise.all([
      import('highcharts'),
      import('highcharts/modules/sankey'),
      import('highcharts/modules/organization'),
    ]);

    const Highcharts: HighchartsStatic =
      (highchartsModule as unknown as { default?: HighchartsStatic }).default ??
      (highchartsModule as unknown as HighchartsStatic);

    const applyModule = (module: unknown) => {
      const moduleFn =
        typeof module === 'function'
          ? (module as (h: HighchartsStatic) => void)
          : typeof (module as { default?: unknown }).default === 'function'
            ? (module as { default: (h: HighchartsStatic) => void }).default
            : null;

      if (moduleFn) {
        moduleFn(Highcharts);
      }
    };

    applyModule(sankeyModule);
    applyModule(organizationModule);
    this.highchartsRoot = Highcharts;
    return Highcharts;
  }

  private renderOrganizationChart(Highcharts: HighchartsStatic) {
    const t = (key: string) => this.i18n.translate(key);

    const nodeFormat = '<div class="org-node-label">{point.name}</div>';

    const presidentNodes = this.memberService.presidents.map((member) => ({
      id: `president-${member.slug}`,
      name: member.name,
      color: '#4e6a8a',
    }));

    const advisorNodes = this.memberService.advisors.map((member) => ({
      id: `advisor-${member.slug}`,
      name: member.name,
      color: '#1F9BD9',
    }));

    const presidentLinks = presidentNodes.map(
      (node) => ['firstPresident', node.id] as [string, string],
    );

    const advisorLinks = advisorNodes.map((node, index) => {
      const presidentNode = presidentNodes[index % Math.max(presidentNodes.length, 1)];
      const parentId = presidentNode ? presidentNode.id : 'firstPresident';
      return [parentId, node.id] as [string, string];
    });

    const organizationSeries = {
      type: 'organization',
      keys: ['from', 'to'],
      data: [...presidentLinks, ...advisorLinks],
      nodeWidth: 220,
      nodePadding: 18,
      color: '#82BCDC',
      borderColor: '#82BCDC',
      dataLabels: {
        useHTML: true,
        align: 'center',
        verticalAlign: 'middle',
        color: '#1a1a1a',
        nodeFormat,
        style: {
          textOutline: 'none',
          fontWeight: '600',
          fontSize: '11px',
          textAlign: 'center',
        },
      },
      linkColor: 'rgba(26, 41, 66, 0.2)',
      nodes: [
        {
          id: 'firstPresident',
          name: t('organization.chart.nodes.firstPresident'),
          color: '#82BCDC',
          dataLabels: {
            useHTML: true,
            align: 'center',
            verticalAlign: 'middle',
            color: '#ffffff',
            nodeFormat,
            style: {
              textOutline: 'none',
              fontWeight: '600',
              fontSize: '11px',
              textAlign: 'center',
            },
          },
        },
        ...presidentNodes,
        ...advisorNodes,
      ],
    } as unknown as SeriesOptionsType;

    const options: Options = {
      chart: {
        type: 'organization',
        backgroundColor: 'transparent',
        height: 640,
        spacing: [10, 10, 10, 10],
      },
      title: { text: undefined },
      credits: { enabled: false },
      tooltip: { enabled: false },
      accessibility: {
        enabled: true,
        description: t('organization.chart.aria'),
      },
      series: [organizationSeries],
    };

    this.chartInstance = Highcharts.chart(this.orgChartContainer.nativeElement, options);
  }

  selectService(service: string) {
    this.selectedService.set(service);
    setTimeout(() => this.initScrollReveal(), 0);
  }

  onSearch(event: Event) {
    const value = (event.target as HTMLInputElement | null)?.value ?? '';
    this.searchTerm.set(value);
  }

  onRoleFilterChange(event: Event) {
    const value = (event.target as HTMLSelectElement | null)?.value ?? 'all';
    if (this.isRoleFilter(value)) {
      this.roleFilter.set(value);
    }
  }

  private isRoleFilter(value: string): value is RoleFilter {
    return value === 'all' || value === 'president' || value === 'advisor';
  }

  private filterMembers(members: Member[], role: MemberRole): Member[] {
    const roleFilter = this.roleFilter();
    if (roleFilter !== 'all' && roleFilter !== role) {
      return [];
    }

    const term = this.normalizedSearchTerm();
    if (!term) {
      return members;
    }

    return members.filter((member) => this.matchesSearch(member, term));
  }

  private matchesSearch(member: Member, term: string): boolean {
    return (
      member.name.toLowerCase().includes(term) ||
      member.title.toLowerCase().includes(term) ||
      member.email.toLowerCase().includes(term)
    );
  }

  readonly filteredPresidents = computed(() =>
    this.filterMembers(this.memberService.presidents, 'president'),
  );
  readonly filteredAdvisors = computed(() =>
    this.filterMembers(this.memberService.advisors, 'advisor'),
  );
}
