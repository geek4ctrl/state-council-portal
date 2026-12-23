import { Component, OnInit, computed, effect, inject, signal } from '@angular/core';
import { Location, NgOptimizedImage } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { I18nPipe } from '../../i18n/i18n.pipe';
import { FooterComponent } from '../../components/footer/footer.component';
import { HistoryTimelineComponent } from '../../components/history-timeline/history-timeline.component';
import { StageLineComponent, type Stage } from '../../components/stage-line/stage-line.component';
import { MemberService, type Member } from '../../services/members.service';
import { SeoService } from '../../services/seo.service';
import { I18nService } from '../../i18n/i18n.service';

const SECTION_MAP = {
  missions: {
    titleKey: 'about.rubrics.mission',
    bodyKey: 'about.legal.detail.paragraph1',
  },
  organisations: {
    titleKey: 'about.rubrics.organization',
    bodyKey: 'about.legal.detail.paragraph3',
  },
  fondements: {
    titleKey: 'about.rubrics.legalBasis',
    bodyKey: 'about.intro.body',
  },
  competences: {
    titleKey: 'about.rubrics.competences',
    bodyKey: 'about.legal.detail.paragraph5',
  },
  procedures: {
    titleKey: 'about.rubrics.procedureBeforeCouncil',
    bodyKey: 'about.legal.detail.paragraph6',
  },
  historique: {
    titleKey: 'history.title',
    bodyKey: 'history.body',
  },
  organigramme: {
    titleKey: 'organization.chart.title',
    bodyKey: 'organization.chart.subtitle',
  },
  'premiere-presidente': {
    titleKey: 'organization.firstPresident.title',
    bodyKey: 'organization.firstPresident.body',
  },
  'section-consultative': {
    titleKey: 'organization.chart.nodes.consultativeSection',
    bodyKey: 'organization.consultativeSectionBody',
  },
  'section-contentieux': {
    titleKey: 'organization.chart.nodes.litigationSection',
    bodyKey: 'organization.litigationSectionBody',
  },
  'greffe-secretariat-general': {
    titleKey: 'organization.chart.nodes.registry',
    bodyKey: 'organization.chart.subtitle',
  },
} as const;

type SectionKey = keyof typeof SECTION_MAP;
type GreffeSection = 'presidents' | 'judges';
type GreffeFirstPresident = {
  name: string;
  years: string;
  image: string;
};

type OrganisationTile = {
  titleKey: string;
  section: string;
  imageUrl?: string;
  videoUrl?: string;
  posterUrl?: string;
  route?: string[];
};

@Component({
  selector: 'app-presentation-section',
  standalone: true,
  imports: [I18nPipe, RouterLink, FooterComponent, NgOptimizedImage, HistoryTimelineComponent, StageLineComponent],
  template: `
    <div class="page-wrap section-page">
      @if (isOrganigramme()) {
        <section class="chart-hero presentation-hero">
          <div class="container">
            <button class="back-link" type="button" (click)="goBack()">
              {{ backLabelKey() | i18n }}
            </button>
            <div class="hero-split">
              <div class="hero-left">
                <h1 class="hero-title">{{ 'organization.chart.title' | i18n }}</h1>
              </div>
              <span class="hero-divider" aria-hidden="true"></span>
              <p class="hero-body-text">{{ 'organization.chart.subtitle' | i18n }}</p>
            </div>
          </div>
        </section>

        <section class="chart-body">
          <div class="container">
            <div class="chart-structure" aria-label="{{ 'organization.chart.title' | i18n }}">
              <div class="org-chart">
                <div class="org-chart-tier">
                  <div class="org-node primary">
                    {{ 'organization.chart.nodes.firstPresident' | i18n }}
                  </div>
                </div>

                <div class="org-chart-connector" aria-hidden="true"></div>

                <div class="org-chart-tier">
                  <div class="org-node muted">
                    {{ 'organization.chart.nodes.consultativeSection' | i18n }}
                  </div>
                  <div class="org-node muted">
                    {{ 'organization.chart.nodes.litigationSection' | i18n }}
                  </div>
                </div>
              </div>
            </div>

            <div class="chart-names" aria-label="{{ 'organization.chart.peopleTitle' | i18n }}">
              <h2>{{ 'organization.chart.peopleTitle' | i18n }}</h2>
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
                  <p class="leadership-photo-name">{{ 'organization.chart.peopleFirstPresidentName' | i18n }}</p>
                  <p class="leadership-photo-role">
                    {{ 'organization.chart.namedPhotoRoles.firstPresident' | i18n }}
                  </p>
                  <p class="leadership-photo-detail">{{ 'organization.orgPage.tiles.firstPresident' | i18n }}</p>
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
                    <p class="leadership-photo-name">{{ 'organization.chart.peopleConsultativePresidentName' | i18n }}</p>
                    <p class="leadership-photo-role">
                      {{ 'organization.chart.namedPhotoRoles.consultative' | i18n }}
                    </p>
                    <p class="leadership-photo-detail">{{ 'organization.orgPage.tiles.consultative' | i18n }}</p>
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
                    <p class="leadership-photo-name">{{ 'organization.chart.peopleLitigationPresidentName' | i18n }}</p>
                    <p class="leadership-photo-role">
                      {{ 'organization.chart.namedPhotoRoles.contentieux' | i18n }}
                    </p>
                    <p class="leadership-photo-detail">{{ 'organization.orgPage.tiles.contentieux' | i18n }}</p>
                  </article>
                </div>
              </div>
            </div>

            <div class="roles-descriptions">
              <div class="role-block">
                <h3>{{ 'organization.orgPage.roles.firstPresident.title' | i18n }}</h3>
                <p>{{ 'organization.orgPage.roles.firstPresident.body' | i18n }}</p>
              </div>
              <div class="role-block">
                <h3>{{ 'organization.orgPage.roles.sectionPresidents.title' | i18n }}</h3>
                <p>{{ 'organization.orgPage.roles.sectionPresidents.body' | i18n }}</p>
              </div>
              <div class="role-block">
                <h3>{{ 'organization.orgPage.roles.chamberPresidents.title' | i18n }}</h3>
                <p>{{ 'organization.orgPage.roles.chamberPresidents.body' | i18n }}</p>
              </div>
              <div class="role-block">
                <h3>{{ 'organization.orgPage.roles.advisors.title' | i18n }}</h3>
                <p>{{ 'organization.orgPage.roles.advisors.body' | i18n }}</p>
              </div>
              <div class="role-block">
                <h3>{{ 'organization.orgPage.roles.registry.title' | i18n }}</h3>
                <p>{{ 'organization.orgPage.roles.registry.body' | i18n }}</p>
              </div>
            </div>

          </div>
        </section>
      } @else if (isPremierePresidente()) {
        <section class="fp-hero presentation-hero">
          <div class="container">
            <button class="back-link" type="button" (click)="goBack()">
              {{ backLabelKey() | i18n }}
            </button>
            <div class="hero-split single">
              <div class="hero-left">
                <h1 class="hero-title">{{ 'organization.firstPresident.page.heroTitle' | i18n }}</h1>
              </div>
            </div>
          </div>
        </section>

        <section class="fp-intro">
          <div class="container">
            <div class="fp-intro-card">
              <div class="fp-intro-body">
                <p [innerHTML]="'organization.firstPresident.page.inauguration' | i18n"></p>
              </div>
            </div>
          </div>
        </section>

        <section class="fp-biography">
          <div class="container">
            <div class="fp-bio-layout">
              <div class="fp-bio-photo">
                <img
                  ngSrc="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772555485/Brigitte_NSENSELE_wa_NSENSELE_OK.jpg_ndsjzg.jpg"
                  alt="Brigitte Nsensele wa Nsensele"
                  width="280"
                  height="330"
                />
              </div>
              <div class="fp-bio-text">
                <h2>{{ 'organization.firstPresident.page.biographyTitle' | i18n }}</h2>
                <p>{{ 'organization.firstPresident.page.biography' | i18n }}</p>
              </div>
            </div>
          </div>
        </section>

        <section class="fp-career">
          <div class="container">
            <h2>{{ 'organization.firstPresident.page.careerTitle' | i18n }}</h2>
            <ul class="fp-career-list">
              <li>{{ 'organization.firstPresident.page.career.1' | i18n }}</li>
              <li>{{ 'organization.firstPresident.page.career.2' | i18n }}</li>
              <li>{{ 'organization.firstPresident.page.career.3' | i18n }}</li>
              <li>{{ 'organization.firstPresident.page.career.4' | i18n }}</li>
              <li>{{ 'organization.firstPresident.page.career.5' | i18n }}</li>
            </ul>
          </div>
        </section>

        <section class="fp-honorary">
          <div class="container">
            <h2>{{ 'organization.firstPresident.page.honoraryTitle' | i18n }}</h2>
            <div class="fp-honorary-list">
              <article class="fp-honorary-item">
                <a [routerLink]="['/organization/member', 'felix-vunduawe-te-pemako']" class="fp-honorary-link-card">
                  <div class="fp-honorary-info">
                    <h3 class="fp-honorary-link">
                      {{ 'organization.firstPresident.page.honorary.felix.name' | i18n }}
                    </h3>
                    <p class="fp-honorary-years">{{ 'organization.firstPresident.page.honorary.felix.years' | i18n }}</p>
                  </div>
                </a>
              </article>
              <article class="fp-honorary-item">
                <a [routerLink]="['/organization/member', 'marthe-odio-nonde']" class="fp-honorary-link-card">
                  <div class="fp-honorary-info">
                    <h3 class="fp-honorary-link">
                      {{ 'organization.firstPresident.page.honorary.marthe.name' | i18n }}
                    </h3>
                    <p class="fp-honorary-years">{{ 'organization.firstPresident.page.honorary.marthe.years' | i18n }}</p>
                  </div>
                </a>
              </article>
            </div>
          </div>
        </section>
      } @else if (isOrganisation()) {
        <section class="org-hero presentation-hero" style="background: linear-gradient(90deg, rgba(16,27,43,0.55) 0%, rgba(16,27,43,0.35) 55%, rgba(16,27,43,0.25) 100%), url('assets/hero-group-photo.webp') center/cover no-repeat; image-rendering: auto;">
          <div class="container">
            <h1 class="visually-hidden">{{ titleKey() | i18n }}</h1>
            <button class="back-link" type="button" (click)="goBack()">
              {{ backLabelKey() | i18n }}
            </button>
          </div>
        </section>

        <section class="org-hero-summary">
          <div class="container">
            <div class="org-detail-card">
              <p [innerHTML]="('about.legal.detail.paragraph3' | i18n).replace(/\\n/g, '<br>')"></p>
            </div>
          </div>
        </section>

        <section class="org-tiles">
          <div class="container">
            <div class="org-grid">
              @for (tile of organisationTiles; track tile.section) {
                <a
                  class="org-tile"
                  [class.has-image]="!!tile.imageUrl || !!tile.videoUrl"
                  [routerLink]="tile.route || ['/presentation', tile.section]"
                >
                  <div
                    class="org-tile-media"
                    [class.has-image]="!!tile.imageUrl || !!tile.videoUrl"
                    [style.backgroundImage]="tile.imageUrl ? 'url(' + tile.imageUrl + ')' : null"
                    aria-hidden="true"
                  >
                    @if (tile.videoUrl) {
                      <video
                        class="org-tile-video"
                        [src]="tile.videoUrl"
                        [poster]="tile.posterUrl || null"
                        autoplay
                        muted
                        loop
                        playsinline
                        preload="auto"
                      ></video>
                    }
                    <span>{{ 'organization.about.imageLabel' | i18n }}</span>
                  </div>
                  <h2>{{ tile.titleKey | i18n }}</h2>
                </a>
              }
            </div>
          </div>
        </section>
      } @else if (isGreffe()) {
        <section class="greffe-hero presentation-hero">
          <div class="container">
            <button class="back-link" type="button" (click)="goBack()">
              {{ backLabelKey() | i18n }}
            </button>
            <div class="hero-split">
              <div class="hero-left">
                <h1 class="hero-title">{{ 'organization.greffe.title' | i18n }}</h1>
              </div>
              <span class="hero-divider" aria-hidden="true"></span>
              <p class="hero-body-text" [innerHTML]="'organization.greffeSectionBody' | i18n"></p>
            </div>
          </div>
        </section>

        <section class="greffe-coming-soon">
          <div class="container">
            <div class="coming-soon-content">
              <div class="coming-soon-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
                  <circle cx="12" cy="12" r="10"></circle>
                  <g class="cs-tick">
                    <path class="cs-hand cs-minute" d="M12 12V6"></path>
                  </g>
                  <path class="cs-hand cs-hour" d="M12 12l4 2"></path>
                  <circle class="cs-pin" cx="12" cy="12" r="0.6"></circle>
                </svg>
              </div>
              <h2 class="coming-soon-title">{{ 'comingSoon.subtitle' | i18n }}</h2>
              <p class="coming-soon-description">{{ 'comingSoon.description' | i18n }}</p>
              <a routerLink="/" class="coming-soon-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
                {{ 'comingSoon.backHome' | i18n }}
              </a>
            </div>
          </div>
        </section>
      } @else {
        <section class="section-hero presentation-hero">
          <div class="container">
            <button class="back-link" type="button" (click)="goBack()">
              {{ backLabelKey() | i18n }}
            </button>
            <div class="hero-split" [class.single]="!showHeroBody()">
              <div class="hero-left">
                <h1 class="hero-title">{{ titleKey() | i18n }}</h1>
              </div>
              @if (showHeroBody()) {
                <span class="hero-divider" aria-hidden="true"></span>
                <p class="hero-body-text">{{ bodyKey() | i18n }}</p>
              }
            </div>
          </div>
        </section>

        <section class="section-body">
          <div class="container">
            @if (isMission()) {
              <div class="section-card">
                <p>{{ 'about.legal.detail.paragraph1' | i18n }}</p>
                <p>{{ 'about.legal.detail.paragraph2' | i18n }}</p>
              </div>
            } @else if (isFondements()) {
              <div class="section-card">
                <p>{{ 'about.intro.body' | i18n }}</p>
              </div>
            } @else if (isProcedures()) {
              <div class="section-card procedures-content">
                <h2 class="procedures-main-title">{{ 'proceduresPage.title' | i18n }}</h2>
                <p>{{ 'proceduresPage.intro' | i18n }}</p>

                <section class="procedures-part">
                <h3 class="procedures-section-title">{{ 'proceduresPage.s1.title' | i18n }}</h3>
                <app-stage-line [stages]="consultativeStages" labelKey="proceduresPage.s1.title" />

                <h4 class="procedures-sub-title" id="procedure-s1-filing">{{ 'proceduresPage.s1.filing.title' | i18n }}</h4>
                <p>{{ 'proceduresPage.s1.filing.p1' | i18n }}</p>
                <p>{{ 'proceduresPage.s1.filing.p2' | i18n }}</p>

                <h4 class="procedures-sub-title" id="procedure-s1-rapporteur">{{ 'proceduresPage.s1.rapporteur.title' | i18n }}</h4>
                <p>{{ 'proceduresPage.s1.rapporteur.p1' | i18n }}</p>
                <p>{{ 'proceduresPage.s1.rapporteur.p2' | i18n }}</p>
                <p>{{ 'proceduresPage.s1.rapporteur.p3' | i18n }}</p>
                <p>{{ 'proceduresPage.s1.rapporteur.p4' | i18n }}</p>

                <h4 class="procedures-sub-title" id="procedure-s1-examination">{{ 'proceduresPage.s1.examination.title' | i18n }}</h4>
                <p>{{ 'proceduresPage.s1.examination.p1' | i18n }}</p>
                <p>{{ 'proceduresPage.s1.examination.p2' | i18n }}</p>
                <ol class="procedures-list">
                  <li>{{ 'proceduresPage.s1.examination.list1' | i18n }}</li>
                  <li>{{ 'proceduresPage.s1.examination.list2' | i18n }}</li>
                  <li>{{ 'proceduresPage.s1.examination.list3' | i18n }}</li>
                  <li>{{ 'proceduresPage.s1.examination.list4' | i18n }}</li>
                </ol>

                <h4 class="procedures-sub-title" id="procedure-s1-opinion">{{ 'proceduresPage.s1.opinion.title' | i18n }}</h4>
                <p>{{ 'proceduresPage.s1.opinion.p1' | i18n }}</p>
                <p>{{ 'proceduresPage.s1.opinion.p2' | i18n }}</p>
                </section>

                <section class="procedures-part">
                <h3 class="procedures-section-title">{{ 'proceduresPage.s2.title' | i18n }}</h3>
                <app-stage-line [stages]="litigationStages" labelKey="proceduresPage.s2.title" />

                <h4 class="procedures-sub-title" id="procedure-s2-filing">{{ 'proceduresPage.s2.filing.title' | i18n }}</h4>
                <p>{{ 'proceduresPage.s2.filing.p1' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.filing.p2' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.filing.p3' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.filing.p4' | i18n }}</p>

                <h4 class="procedures-sub-title" id="procedure-s2-preliminary">{{ 'proceduresPage.s2.preliminary.title' | i18n }}</h4>
                <p>{{ 'proceduresPage.s2.preliminary.p1' | i18n }}</p>

                <h4 class="procedures-sub-title" id="procedure-s2-instruction">{{ 'proceduresPage.s2.instruction.title' | i18n }}</h4>
                <p>{{ 'proceduresPage.s2.instruction.p1' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.instruction.p2' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.instruction.p3' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.instruction.p4' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.instruction.p5' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.instruction.p6' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.instruction.p7' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.instruction.p8' | i18n }}</p>

                <h4 class="procedures-sub-title" id="procedure-s2-hearing">{{ 'proceduresPage.s2.hearing.title' | i18n }}</h4>
                <p>{{ 'proceduresPage.s2.hearing.p1' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.hearing.p2' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.hearing.p3' | i18n }}</p>
                <ol class="procedures-list">
                  <li>{{ 'proceduresPage.s2.hearing.list1' | i18n }}</li>
                  <li>{{ 'proceduresPage.s2.hearing.list2' | i18n }}</li>
                  <li>{{ 'proceduresPage.s2.hearing.list3' | i18n }}</li>
                  <li>{{ 'proceduresPage.s2.hearing.list4' | i18n }}</li>
                </ol>
                <p>{{ 'proceduresPage.s2.hearing.p4' | i18n }}</p>

                <h4 class="procedures-sub-title" id="procedure-s2-judgment">{{ 'proceduresPage.s2.judgment.title' | i18n }}</h4>
                <p>{{ 'proceduresPage.s2.judgment.p1' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.judgment.p2' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.judgment.p3' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.judgment.p4' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.judgment.p5' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.judgment.p6' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.judgment.p7' | i18n }}</p>
                <p>{{ 'proceduresPage.s2.judgment.p8' | i18n }}</p>
                </section>

                <div class="procedures-footnotes">
                  <p><sup>1</sup> {{ 'proceduresPage.footnotes.f1' | i18n }}</p>
                  <p><sup>2</sup> {{ 'proceduresPage.footnotes.f2' | i18n }}</p>
                  <p><sup>3</sup> {{ 'proceduresPage.footnotes.f3' | i18n }}</p>
                  <p><sup>4</sup> {{ 'proceduresPage.footnotes.f4' | i18n }}</p>
                  <p><sup>5</sup> {{ 'proceduresPage.footnotes.f5' | i18n }}</p>
                </div>
              </div>
            } @else if (isHistorique()) {
              <div class="section-card">
                <p [innerHTML]="bodyKey() | i18n"></p>
              </div>
              <app-history-timeline />
            } @else if (isConsultative()) {
              <div class="section-card">
                <p [innerHTML]="bodyKey() | i18n"></p>
                <div class="section-photo-bio">
                  <div class="section-photo-frame">
                    <img
                      ngSrc="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772556921/Eug%C3%A8ne_KIBWE_MUTER.jpg_bacl4e.jpg"
                      [alt]="'organization.chart.peopleConsultativePresidentName' | i18n"
                      width="200"
                      height="240"
                    />
                  </div>
                  <p [innerHTML]="'organization.consultativeSectionBio' | i18n"></p>
                </div>
              </div>
            } @else if (isContentieux()) {
              <div class="section-card">
                <p [innerHTML]="bodyKey() | i18n"></p>
                <div class="section-photo-bio">
                  <div class="section-photo-frame">
                    <img
                      ngSrc="https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772556705/PRES_MASANI_40x50.jpg_ast5mq.jpg"
                      [alt]="'organization.chart.peopleLitigationPresidentName' | i18n"
                      width="200"
                      height="240"
                    />
                  </div>
                  <p [innerHTML]="'organization.litigationSectionBio' | i18n"></p>
                </div>
              </div>
            } @else {
              <div class="section-card">
                <p [innerHTML]="bodyKey() | i18n"></p>
              </div>
            }
          </div>
        </section>
      }

      <app-footer></app-footer>
    </div>
  `,
  styles: [
    `
      .section-page {
        min-height: 100vh;
        background: #f8f9fb;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
          Ubuntu, Cantarell, 'Helvetica Neue', sans-serif;
      }

      .container {
        max-width: 1100px;
        margin: 0 auto;
        padding: 0 20px;
      }

      .presentation-hero {
        position: relative;
        color: #ffffff;
        padding: 90px 0 70px;
        background:
          var(--banner-overlay),
          url('https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_1920,q_auto,f_auto/v1772545211/BATIMENTS.jpg_gbz5ea.jpg') center/cover no-repeat;
        overflow: hidden;
      }

      .presentation-hero::after {
        content: '';
        position: absolute;
        inset: 0;
        background: radial-gradient(circle at 20% 20%, rgba(31, 155, 217, 0.2), transparent 55%);
        pointer-events: none;
      }

      .presentation-hero .container {
        position: relative;
        z-index: 1;
      }

      .presentation-hero .back-link {
        color: #f8fbff;
        background: rgba(255, 255, 255, 0.14);
        border-color: rgba(255, 255, 255, 0.45);
        box-shadow: 0 12px 26px rgba(15, 23, 42, 0.35);
      }

      .hero-split {
        display: grid;
        grid-template-columns: minmax(0, 1.1fr) 1px minmax(0, 1fr);
        gap: 34px;
        align-items: center;
      }

      .hero-left {
        text-align: center;
      }

      .hero-split.single {
        grid-template-columns: 1fr;
      }

      .hero-split.single .hero-divider {
        display: none;
      }

      .hero-divider {
        width: 1px;
        height: 110px;
        background: rgba(255, 255, 255, 0.6);
      }

      .hero-kicker {
        margin: 0 0 10px;
        font-size: 0.9rem;
        letter-spacing: 3px;
        color: rgba(148, 210, 240, 0.95);
        font-weight: 600;
      }

      .hero-title {
        margin: 0;
        font-size: clamp(2.2rem, 4.8vw, 3.1rem);
        letter-spacing: 2px;
        color: #ffffff;
      }

      .hero-body-text {
        margin: 0;
        font-size: 1rem;
        line-height: 1.7;
        color: rgba(255, 255, 255, 0.85);
      }

      .back-link {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: #1a2942;
        text-decoration: none;
        font-weight: 600;
        letter-spacing: 0.6px;
        margin-bottom: 20px;
        background: #f4f9ff;
        border: 1px solid rgba(31, 155, 217, 0.35);
        padding: 8px 16px;
        border-radius: 999px;
        box-shadow: 0 10px 22px rgba(31, 155, 217, 0.12);
        cursor: pointer;
        transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
      }

      .back-link:hover {
        border-color: rgba(31, 155, 217, 0.6);
        box-shadow: 0 14px 28px rgba(31, 155, 217, 0.18);
        transform: translateY(-1px);
      }

      .back-link:focus-visible {
        outline: 2px solid rgba(31, 155, 217, 0.6);
        outline-offset: 3px;
      }

      .section-title {
        font-size: 2.4rem;
        font-weight: 700;
        margin: 0 0 16px;
        letter-spacing: 1px;
      }

      .section-body {
        padding: 60px 0 80px;
      }

      .section-card {
        background: #ffffff;
        padding: 40px 45px;
        border-radius: var(--radius-md);
        box-shadow: 0 14px 30px rgba(26, 41, 66, 0.12);
      }

      /* Procedures content styles */
      .procedures-main-title {
        font-size: 1.6rem;
        font-weight: 700;
        color: #1a1a1a;
        margin: 0 0 16px;
      }

      .procedures-section-title {
        font-size: 1.3rem;
        font-weight: 700;
        color: #1a1a1a;
        margin: 36px 0 18px;
      }

      .procedures-sub-title {
        font-size: 1.05rem;
        font-weight: 700;
        color: #2c3e50;
        margin: 24px 0 10px;
      }
      /* Stage headings take focus when reached from the stage line. */
      .procedures-sub-title:focus {
        outline: none;
      }

      .procedures-list {
        margin: 10px 0 18px 20px;
        padding-left: 10px;
        color: #4b5563;
        line-height: 1.8;
      }

      .procedures-list li {
        margin-bottom: 6px;
      }

      .procedures-footnotes {
        margin-top: 40px;
        padding-top: 18px;
        border-top: 1px solid #e0e0e0;
      }

      .procedures-footnotes p {
        font-size: 0.82rem;
        color: #6b7280;
        margin: 0 0 5px;
      }

      .procedures-footnotes sup {
        color: #2c3e50;
        font-weight: 600;
      }

      .section-photo-bio {
        display: flex;
        gap: 32px;
        align-items: flex-start;
        margin-top: 48px;
      }

      .section-photo-frame {
        flex-shrink: 0;
      }

      .section-photo-frame img {
        border-radius: var(--radius-sm);
        border: 2px solid #e5e7eb;
        object-fit: cover;
      }

      @media (max-width: 768px) {
        .section-photo-bio {
          flex-direction: column;
          align-items: center;
        }
      }

      .section-card h2 {
        margin: 0 0 16px;
        font-size: 1.6rem;
        color: #1a1a1a;
      }

      .section-card p {
        margin: 0;
        color: #374151;
        line-height: 1.8;
        font-size: 0.98rem;
        text-align: left;
        white-space: pre-line;
      }

      .section-card ul {
        margin: 16px 0;
        padding-left: 22px;
      }

      .section-card li {
        margin-bottom: 14px;
        line-height: 1.7;
      }

      .section-card li:last-child {
        margin-bottom: 0;
      }


      .org-hero {
        padding: 92px 0 56px;
      }

      .org-hero .container {
        display: flex;
        flex-direction: column;
        min-height: 430px;
      }

      .org-hero .back-link {
        align-self: flex-start;
      }

      .org-hero .hero-split {
        margin-top: auto;
      }

      .org-hero .hero-title {
        text-shadow: 0 10px 28px rgba(6, 12, 24, 0.45);
        letter-spacing: 1.5px;
      }

      .org-hero-summary {
        background: transparent;
        margin-top: 8px;
        padding: 6px 0 22px;
        border-bottom: none;
      }

      .org-hero-summary .container {
        position: relative;
      }

      .org-hero-body {
        background: #f8f9fb;
        padding: 0 0 60px;
      }

      .org-hero-body .container {
        max-width: 1100px;
      }

      .org-hero-card {
        background: #ffffff;
        border-radius: var(--radius-lg);
        padding: 32px 34px;
        box-shadow: 0 16px 34px rgba(26, 41, 66, 0.12);
      }

      .chart-hero {
        padding: 90px 0 70px;
      }

      .chart-hero .back-link {
        width: fit-content;
      }

      .chart-body {
        background: #f8f9fb;
        padding: 20px 0 80px;
      }

      .chart-card {
        background: #ffffff;
        border-radius: var(--radius-md);
        padding: 26px 30px;
        box-shadow: 0 14px 30px rgba(26, 41, 66, 0.12);
        margin-top: -70px;
      }

      .chart-card h2 {
        margin: 0 0 8px;
        font-size: 1.35rem;
      }

      .chart-card p {
        margin: 0;
        color: #4b5563;
      }

      .chart-media {
        margin: 30px 0 24px;
        background: linear-gradient(135deg, rgba(31, 155, 217, 0.12), rgba(26, 41, 66, 0.08));
        border-radius: var(--radius-lg);
        min-height: 240px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        letter-spacing: 2px;
        color: #1a2942;
      }


      .chart-section-title {
        margin: 0 0 18px;
        font-size: 1.2rem;
        letter-spacing: 1.2px;
        color: #1a1a1a;
        text-align: center;
      }

      .chart-names h2 {
        margin: 0 0 12px;
        font-size: 1.2rem;
        letter-spacing: 1px;
        color: #1a1a1a;
        text-align: center;
      }

      .org-list {
        margin: 18px 0 0;
      }

      .org-list p {
        margin: 0 0 10px;
        font-size: 1rem;
        color: #1a1a1a;
      }

      .chart-structure {
        margin: 0 0 32px;
        background: #ffffff;
        border-radius: var(--radius-lg);
        padding: 28px 20px;
        box-shadow: 0 10px 26px rgba(26, 41, 66, 0.1);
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
      }

      .org-node.primary {
        background: linear-gradient(135deg, #1ea2dd 0%, #82bcdc 100%);
        color: #ffffff;
        border-color: #1ea2dd;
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

      .chart-names {
        margin-bottom: 28px;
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
        gap: 24px;
        max-width: 900px;
      }

      .leadership-photo-card {
        background: #ffffff;
        border: 1px solid rgba(26, 41, 66, 0.12);
        border-radius: var(--radius-md);
        box-shadow: 0 10px 28px rgba(26, 41, 66, 0.12);
        padding: 12px;
      }

      .leadership-photo-card.top {
        max-width: 430px;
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

      .leadership-photo-name {
        margin: 10px 0 2px;
        text-align: center;
        font-size: 0.85rem;
        font-weight: 700;
        color: #1a2942;
        line-height: 1.4;
      }

      .leadership-photo-role {
        margin: 2px 0 4px;
        text-align: center;
        font-size: 0.82rem;
        font-weight: 700;
        letter-spacing: 1px;
        color: #1a2942;
        line-height: 1.45;
      }

      .leadership-photo-detail {
        margin: 8px 0 0;
        text-align: center;
        font-size: 0.78rem;
        color: #555;
        line-height: 1.6;
      }

      .roles-descriptions {
        margin-top: 60px;
      }

      /* First President Page */
      .fp-intro {
        padding: 60px 0 40px;
        background: #fff;
      }

      .fp-intro-card {
        display: flex;
        gap: 40px;
        align-items: flex-start;
        background: #f8f9fb;
        border-radius: var(--radius-md);
        padding: 32px;
      }

      .fp-intro-photo {
        flex-shrink: 0;
        width: 220px;
        border-radius: var(--radius-md);
        overflow: hidden;
      }

      .fp-intro-photo img {
        width: 100%;
        height: auto;
        display: block;
        object-fit: cover;
      }

      .fp-intro-body {
        flex: 1;
      }

      .fp-intro-body h2 {
        font-size: 1.4rem;
        font-weight: 700;
        color: #1a2942;
        margin: 0 0 16px;
      }

      .fp-intro-body p {
        font-size: 0.95rem;
        color: #333;
        line-height: 1.8;
        margin: 0;
        text-align: justify;
      }

      .fp-biography {
        padding: 50px 0;
        background: #fff;
      }

      .fp-bio-layout {
        display: flex;
        gap: 40px;
        align-items: flex-start;
      }

      .fp-bio-text {
        flex: 1;
        margin-top: 18px;
      }

      .fp-bio-text h2 {
        font-size: 1.3rem;
        font-weight: 700;
        color: #1a2942;
        margin: 0 0 16px;
      }

      .fp-bio-text p {
        font-size: 0.95rem;
        color: #333;
        line-height: 1.8;
        text-align: justify;
        margin: 0;
      }

      .fp-bio-photo {
        flex-shrink: 0;
        width: 200px;
        border-radius: var(--radius-md);
        overflow: hidden;
      }

      .fp-bio-photo img {
        width: 100%;
        height: auto;
        display: block;
        object-fit: cover;
      }

      .fp-career {
        padding: 50px 0;
        background: #f8f9fb;
      }

      .fp-career h2 {
        font-size: 1.3rem;
        font-weight: 700;
        color: #1a2942;
        margin: 0 0 24px;
      }

      .fp-career-list {
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .fp-career-list li {
        position: relative;
        padding: 12px 0 12px 24px;
        font-size: 0.95rem;
        color: #333;
        line-height: 1.6;
        border-bottom: 1px solid #e5e5e5;
      }

      .fp-career-list li::before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #1a2942;
      }

      .fp-honorary {
        padding: 60px 0;
        background: #fff;
      }

      .fp-honorary h2 {
        font-size: 1.3rem;
        font-weight: 700;
        color: #1a2942;
        margin: 0 0 32px;
      }

      .fp-honorary-list {
        display: flex;
        flex-direction: column;
        gap: 28px;
      }

      .fp-honorary-item {
        display: block;
        background: #f8f9fb;
        border-radius: var(--radius-md);
        padding: 0;
        overflow: hidden;
        border: 1px solid transparent;
        transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
      }

      .fp-honorary-link-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        padding: 22px 24px;
        color: inherit;
        text-decoration: none;
        cursor: pointer;
      }

      .fp-honorary-item:hover,
      .fp-honorary-item:focus-within {
        transform: translateY(-2px);
        box-shadow: 0 12px 28px rgba(26, 41, 66, 0.1);
        border-color: rgba(31, 155, 217, 0.3);
      }

      .fp-honorary-info h3 {
        font-size: 1rem;
        font-weight: 700;
        color: #1a2942;
        margin: 0 0 8px;
      }

      .fp-honorary-link {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        color: inherit;
        text-decoration: underline;
        text-decoration-color: rgba(0, 95, 184, 0.25);
        text-underline-offset: 0.18em;
        transition: color 0.2s ease, text-decoration-color 0.2s ease, transform 0.2s ease;
      }

      .fp-honorary-link::after {
        content: '→';
        font-size: 0.95rem;
        color: #005fb8;
        transition: transform 0.2s ease;
      }

      .fp-honorary-item:hover .fp-honorary-link,
      .fp-honorary-link-card:focus-visible .fp-honorary-link {
        color: #005fb8;
        text-decoration-color: rgba(0, 95, 184, 0.55);
      }

      .fp-honorary-item:hover .fp-honorary-link::after,
      .fp-honorary-link-card:focus-visible .fp-honorary-link::after {
        transform: translateX(3px);
      }

      .fp-honorary-link-card:focus-visible {
        outline: 3px solid #1F9BD9;
        outline-offset: -3px;
        border-radius: var(--radius-md);
      }

      .fp-honorary-years {
        font-size: 0.95rem;
        color: var(--muted-text);
        margin: 0;
      }

      @media (max-width: 768px) {
        .fp-intro-card {
          flex-direction: column;
          align-items: center;
        }

        .fp-intro-photo {
          width: 180px;
        }

        .fp-bio-layout {
          flex-direction: column;
        }

        .fp-bio-text {
          margin-top: 0;
        }

        .fp-bio-photo {
          width: 160px;
          align-self: center;
        }

        .fp-honorary-item {
          text-align: left;
        }
      }

      .role-block {
        margin-bottom: 24px;
      }

      .role-block h3 {
        font-size: 1rem;
        font-weight: 700;
        color: #1a2942;
        margin: 0 0 6px;
      }

      .role-block p {
        font-size: 0.92rem;
        color: #333;
        line-height: 1.7;
        margin: 0;
        text-align: justify;
      }


      .org-hero-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 40px;
        align-items: stretch;
      }

      .org-hero-media {
        border-radius: var(--radius-md);
        min-height: 220px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        letter-spacing: 2px;
        color: #1a2942;
        overflow: hidden;
      }

      .org-hero-copy {
        min-height: 220px;
      }

      .org-hero-media img {
        width: 100%;
        height: 70%;
        object-fit: cover;
        display: block;
      }

      .org-hero-title {
        margin: 0 0 12px;
        font-size: 2.2rem;
        color: #1a1a1a;
        letter-spacing: 1px;
      }

      .org-hero-subtitle {
        margin: 0 0 16px;
        font-size: 1rem;
        font-weight: 700;
        letter-spacing: 2px;
        color: var(--accent-text);
      }

      .org-hero-body {
        margin: 0;
        color: #4b5563;
        line-height: 1.8;
      }

      .org-detail-card {
        margin-top: 10px;
        width: 100%;
        max-width: 1120px;
        background: linear-gradient(135deg, #ffffff 0%, #f8fbff 100%);
        border-radius: var(--radius-lg);
        padding: 40px 44px 40px;
        border: 1px solid rgba(31, 155, 217, 0.12);
        box-shadow:
          0 20px 50px rgba(15, 35, 70, 0.08),
          0 4px 12px rgba(31, 155, 217, 0.06),
          inset 0 1px 0 rgba(255, 255, 255, 0.8);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        position: relative;
        z-index: 2;
        overflow: hidden;
      }

      .org-detail-card::after {
        content: '';
        position: absolute;
        top: -60px;
        right: -60px;
        width: 200px;
        height: 200px;
        background: radial-gradient(circle, rgba(31, 155, 217, 0.1), transparent 70%);
        pointer-events: none;
      }

      .org-detail-card h2 {
        margin: 0 0 12px;
        font-size: 1.4rem;
        font-weight: 700;
        color: #f8fbff;
        letter-spacing: 0.4px;
        position: relative;
        z-index: 1;
      }

      .org-detail-card p {
        margin: 0 0 14px;
        color: #374151;
        line-height: 1.9;
        font-size: clamp(1rem, 1.2vw, 1.14rem);
        text-wrap: pretty;
        position: relative;
        z-index: 1;
      }

      .org-detail-card p strong {
        display: block;
        color: #0f172a;
        font-weight: 700;
        font-size: 1.25rem;
        margin: 28px 0 16px;
        padding-left: 16px;
        border-left: 3px solid #1F9BD9;
        letter-spacing: 0.2px;
      }

      .org-detail-card p br + br + strong,
      .org-detail-card p br + strong {
        margin-top: 24px;
      }

      .org-detail-card ul {
        margin: 12px 0;
        padding-left: 20px;
        color: #1f2937;
        position: relative;
        z-index: 1;
      }

      .org-detail-card li {
        margin-bottom: 8px;
        line-height: 1.72;
        font-size: 1.07rem;
        color: #1f2937;
      }

      .org-tiles {
        position: relative;
        background: radial-gradient(circle at 15% 20%, rgba(31, 155, 217, 0.12), transparent 45%),
          radial-gradient(circle at 85% 10%, rgba(250, 204, 84, 0.16), transparent 50%),
          linear-gradient(180deg, #f7f9fb 0%, #edf2f7 100%);
        padding: 24px 0 90px;
        overflow: hidden;
      }

      .org-tiles::before,
      .org-tiles::after {
        content: '';
        position: absolute;
        width: 260px;
        height: 260px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(31, 155, 217, 0.18), transparent 70%);
        pointer-events: none;
      }

      .org-tiles::before {
        top: -80px;
        left: -60px;
      }

      .org-tiles::after {
        bottom: -120px;
        right: -40px;
        background: radial-gradient(circle, rgba(26, 41, 66, 0.14), transparent 70%);
      }

      .greffe-hero {
        padding: 90px 0 50px;
      }

      .greffe-hero .hero-split {
        gap: 48px;
      }

      .greffe-hero .hero-title {
        line-height: 1.05;
      }

      .greffe-hero .back-link {
        color: #ffffff;
      }

      .greffe-title {
        margin: 12px 0 28px;
        font-size: 2rem;
        letter-spacing: 1px;
        color: #1a1a1a;
      }

      .greffe-bullets {
        list-style: none;
        padding: 0;
        margin: 0 0 24px;
      }

      .greffe-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 16px;
        margin: 0 0 24px;
      }

      .greffe-hero .greffe-tabs {
        gap: 12px;
        margin-top: 28px;
      }

      .greffe-tab {
        background: transparent;
        border: none;
        padding: 6px 2px;
        font-size: 1.05rem;
        color: #374151;
        cursor: pointer;
        text-align: left;
        position: relative;
        transition: color 0.2s ease, transform 0.2s ease;
      }

      .greffe-hero .greffe-tab {
        color: rgba(248, 251, 255, 0.82);
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.28);
        padding: 8px 16px;
        border-radius: 999px;
        letter-spacing: 0.4px;
      }

      .greffe-tab.active {
        color: #0f172a;
        font-weight: 700;
        transform: translateY(-1px);
      }

      .greffe-hero .greffe-tab.active {
        color: #ffffff;
        background: rgba(255, 255, 255, 0.28);
        border-color: rgba(255, 255, 255, 0.6);
        box-shadow: 0 10px 22px rgba(15, 23, 42, 0.28);
      }

      .greffe-tab.active::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: -8px;
        height: 3px;
        border-radius: 999px;
        background: linear-gradient(90deg, #1f9bd9, #1a2942);
        box-shadow: 0 6px 16px rgba(31, 155, 217, 0.35);
      }

      .greffe-hero .greffe-tab.active::after {
        opacity: 0;
      }

      .greffe-card {
        display: grid;
        grid-template-columns: minmax(220px, 1fr) 1.4fr;
        gap: 24px;
        background: #ffffff;
        border-radius: var(--radius-md);
        padding: 24px;
        box-shadow: 0 14px 30px rgba(26, 41, 66, 0.12);
      }

      .greffe-card-image {
        background: linear-gradient(135deg, rgba(31, 155, 217, 0.12), rgba(26, 41, 66, 0.08));
        border-radius: var(--radius-md);
        min-height: 160px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        letter-spacing: 2px;
        color: #1a2942;
      }

      .greffe-card-body h2 {
        margin: 0 0 10px;
        font-size: 1.2rem;
        letter-spacing: 1px;
      }

      .greffe-card-body p {
        margin: 0;
        color: #4b5563;
      }

      .greffe-list {
        background: #f8f9fb;
        padding: 30px 0 80px;
      }

      .greffe-coming-soon {
        background: #f8f9fb;
        padding: 60px 0 80px;
      }

      .greffe-coming-soon .coming-soon-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 40px 20px;
      }

      .greffe-coming-soon .coming-soon-icon {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        background: #3bb4e5;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 28px;
      }

      .greffe-coming-soon .coming-soon-icon svg {
        width: 56px;
        height: 56px;
        color: #fff;
      }

      /* On arrival the minute hand sweeps a full turn and the hour hand moves on
         into place; then the minute hand ticks round, one step a second. */
      .greffe-coming-soon .cs-hand,
      .greffe-coming-soon .cs-tick {
        transform-box: view-box;
        transform-origin: 12px 12px;
      }

      .greffe-coming-soon .cs-pin {
        fill: currentColor;
      }

      @media (prefers-reduced-motion: no-preference) {
        .greffe-coming-soon .cs-minute {
          animation: csSweep 1.6s cubic-bezier(0.45, 0, 0.2, 1) 0.2s both;
        }

        .greffe-coming-soon .cs-hour {
          animation: csHour 1.6s cubic-bezier(0.45, 0, 0.2, 1) 0.2s both;
        }

        .greffe-coming-soon .cs-tick {
          animation: csTick 60s steps(60, end) 1.8s infinite;
        }
      }

      @keyframes csSweep {
        from { rotate: -360deg; }
        to { rotate: 0deg; }
      }

      @keyframes csHour {
        from { rotate: -30deg; }
        to { rotate: 0deg; }
      }

      @keyframes csTick {
        from { rotate: 0deg; }
        to { rotate: 360deg; }
      }

      .greffe-coming-soon .coming-soon-title {
        font-size: 2rem;
        font-weight: 700;
        color: var(--accent-text);
        margin-bottom: 16px;
      }

      .greffe-coming-soon .coming-soon-description {
        font-size: 1.1rem;
        color: #6b7280;
        max-width: 560px;
        line-height: 1.7;
        margin-bottom: 32px;
      }

      .greffe-coming-soon .coming-soon-btn {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        background: #3bb4e5;
        color: #fff;
        padding: 14px 32px;
        border-radius: var(--radius-sm);
        font-size: 1.05rem;
        font-weight: 600;
        text-decoration: none;
        transition: background 0.2s ease, transform 0.2s ease;
      }

      .greffe-coming-soon .coming-soon-btn:hover {
        background: #2a9fd4;
        transform: translateY(-1px);
      }

      .greffe-coming-soon .coming-soon-btn svg {
        width: 20px;
        height: 20px;
      }

      .coming-soon {
        text-align: center;
        font-size: 1.3rem;
        font-weight: 600;
        color: #64748b;
        padding: 60px 20px;
      }

      .greffe-placeholder {
        background: #ffffff;
        border-radius: var(--radius-md);
        padding: 24px;
        color: #4b5563;
        box-shadow: 0 10px 24px rgba(26, 41, 66, 0.1);
      }

      .greffe-judges {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      .greffe-section-title {
        margin: 8px 0 8px;
        font-size: 1.1rem;
        letter-spacing: 1px;
        color: #1a1a1a;
      }

      .greffe-people {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }

      .greffe-item {
        display: grid;
        grid-template-columns: 120px 1fr;
        gap: 20px;
        align-items: center;
        background: #ffffff;
        padding: 18px 20px;
        border-radius: var(--radius-md);
        box-shadow: 0 10px 24px rgba(26, 41, 66, 0.1);
        margin-bottom: 16px;
      }

      .greffe-photo {
        width: 120px;
        height: 140px;
        border-radius: var(--radius-md);
        overflow: hidden;
        background: #f1f5f9;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .greffe-photo img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .greffe-text h3 {
        margin: 0 0 6px;
        font-size: 1.05rem;
        letter-spacing: 1px;
      }

      .greffe-text p {
        margin: 0;
        color: #4b5563;
      }

      .org-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 28px;
        position: relative;
        z-index: 1;
      }

      .org-tile {
        display: block;
        background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
        border-radius: var(--radius-md);
        border: 1px solid rgba(26, 41, 66, 0.12);
        box-shadow: 0 12px 30px rgba(26, 41, 66, 0.14);
        overflow: hidden;
        text-align: center;
        color: inherit;
        text-decoration: none;
        position: relative;
        transform: translateY(0);
        transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
        animation: tileFloat 0.7s ease both;
      }

      .org-tile.has-image {
        color: #f8fafc;
        min-height: 240px;
        display: flex;
        align-items: flex-end;
      }

      .org-tile::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: linear-gradient(120deg, rgba(31, 155, 217, 0.12), transparent 50%);
        opacity: 0;
        transition: opacity 0.3s ease;
        pointer-events: none;
      }

      .org-tile:hover {
        transform: translateY(-6px);
        box-shadow: 0 18px 36px rgba(26, 41, 66, 0.2);
        border-color: rgba(31, 155, 217, 0.35);
      }

      .org-tile:hover::after {
        opacity: 1;
      }

      .org-tile:focus-visible {
        outline: 2px solid rgba(31, 155, 217, 0.7);
        outline-offset: 3px;
      }

      .org-tile-media {
        height: 165px;
        background: linear-gradient(140deg, rgba(31, 155, 217, 0.18), rgba(26, 41, 66, 0.08)),
          repeating-linear-gradient(135deg, rgba(31, 155, 217, 0.08) 0 10px, transparent 10px 20px);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        letter-spacing: 3px;
        color: #1a2942;
        border-bottom: 1px solid rgba(26, 41, 66, 0.08);
        position: relative;
      }

      .org-tile-media span {
        position: relative;
        z-index: 1;
      }

      .org-tile-media.has-image {
        background-size: contain;
        background-position: center;
        background-repeat: no-repeat;
      }

      .org-tile:nth-child(1) .org-tile-media.has-image {
        background-size: 115%;
        background-position: center center;
      }

      .org-tile.has-image .org-tile-media {
        position: absolute;
        inset: 0;
        height: 100%;
        border-bottom: none;
      }

      .org-tile-media.has-image::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0.02), rgba(15, 23, 42, 0.25));
      }

      .org-tile-media.has-image span {
        opacity: 0;
      }

.org-tile-video {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
        transform: translateY(-10px) scale(1.45);
        transform-origin: center top;
        display: block;
        pointer-events: none;
      }

      .org-tile h2 {
        margin: 16px 20px 22px;
        font-size: 0.95rem;
        letter-spacing: 1.6px;
        color: #0f172a;
        line-height: 1.4;
      }

      .org-tile.has-image h3 {
        margin: 0;
        padding: 18px 20px 22px;
        position: relative;
        z-index: 1;
        color: #f8fafc;
        background: linear-gradient(180deg, rgba(15, 23, 42, 0) 0%, rgba(15, 23, 42, 0.72) 100%);
        width: 100%;
      }

      .org-tile:nth-child(1) {
        animation-delay: 0.05s;
      }

      .org-tile:nth-child(2) {
        animation-delay: 0.1s;
      }

      .org-tile:nth-child(3) {
        animation-delay: 0.15s;
      }

      .org-tile:nth-child(4) {
        animation-delay: 0.2s;
      }

      .org-tile:nth-child(5) {
        animation-delay: 0.25s;
      }

      .org-tile:nth-child(6) {
        animation-delay: 0.3s;
      }

      @keyframes tileFloat {
        from {
          opacity: 0;
          transform: translateY(12px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @media (max-width: 768px) {
        .org-hero {
          padding: 74px 0 40px;
        }

        .org-hero .container {
          min-height: 320px;
        }

        .hero-split {
          grid-template-columns: 1fr;
          gap: 18px;
        }

        .hero-divider {
          display: none;
        }

        .section-hero {
          padding: 60px 0 50px;
        }

        .section-title {
          font-size: 2rem;
        }

        .section-card {
          padding: 30px 26px;
        }

        .org-hero-grid {
          grid-template-columns: 1fr;
        }

        .org-hero-title {
          font-size: 1.8rem;
        }

        .org-detail-card {
          margin-top: 0;
          max-width: 100%;
          padding: 24px 20px;
          border-radius: var(--radius-md);
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }

        .org-detail-card p {
          font-size: 1rem;
          line-height: 1.78;
        }

        .org-grid {
          grid-template-columns: 1fr;
        }

        .greffe-card {
          grid-template-columns: 1fr;
        }

        .greffe-item {
          grid-template-columns: 1fr;
          text-align: left;
        }

        .greffe-people {
          grid-template-columns: 1fr;
        }

        .chart-title {
          font-size: 2rem;
        }

        .chart-card {
          margin-top: -50px;
        }

        .chart-structure {
          padding: 22px 16px;
        }

        .leadership-photo-row {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 480px) {
        .section-title {
          font-size: 1.7rem;
        }

        .section-card {
          padding: 26px 20px;
        }
      }

      /* ── Dark Mode ── */
      :host-context([data-theme="dark"]) .section-page { background: #1a2332; }
      :host-context([data-theme="dark"]) .back-link { color: #e4eaf0; background: #243447; border-color: #2d4156; box-shadow: 0 10px 22px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .back-link:hover { border-color: #4fc3f7; box-shadow: 0 14px 28px rgba(0,0,0,0.4); }

      /* Generic section body */
      :host-context([data-theme="dark"]) .section-card { background: #243447; box-shadow: 0 14px 30px rgba(0,0,0,0.35); }
      :host-context([data-theme="dark"]) .section-card h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .section-card p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .section-card li { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .procedures-section-title { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .procedures-sub-title { color: #81d4fa; }
      :host-context([data-theme="dark"]) .procedures-list { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .procedures-footnotes { border-top-color: #2d4156; }
      :host-context([data-theme="dark"]) .procedures-footnotes p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .procedures-footnotes sup { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .section-photo-frame img { border-color: #2d4156; }

      /* Org chart page */
      :host-context([data-theme="dark"]) .chart-body { background: #1a2332; }
      :host-context([data-theme="dark"]) .chart-card { background: #243447; box-shadow: 0 14px 30px rgba(0,0,0,0.35); }
      :host-context([data-theme="dark"]) .chart-card p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .chart-structure { background: #243447; box-shadow: 0 10px 26px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .org-node { background: #2a3d52; border-color: #2d4156; color: #e4eaf0; box-shadow: 0 8px 20px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .org-node.primary { background: linear-gradient(135deg, #1ea2dd 0%, #0d7ab8 100%); color: #fff; border-color: #1ea2dd; }
      :host-context([data-theme="dark"]) .org-node.muted { background: linear-gradient(135deg, rgba(31,155,217,0.15) 0%, rgba(31,155,217,0.1) 100%); border-color: rgba(31,155,217,0.3); color: #e4eaf0; }
      :host-context([data-theme="dark"]) .org-chart-connector { background: linear-gradient(to bottom, rgba(136,153,170,0.3), rgba(136,153,170,0.1)); }
      :host-context([data-theme="dark"]) .chart-section-title { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .chart-names h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .leadership-photo-card { background: #243447; border-color: #2d4156; box-shadow: 0 10px 28px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .leadership-photo-name { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .leadership-photo-role { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .leadership-photo-detail { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .role-block h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .role-block p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .roles-descriptions { border-top-color: #2d4156; }

      /* First President page */
      :host-context([data-theme="dark"]) .fp-intro { background: #1a2332; }
      :host-context([data-theme="dark"]) .fp-intro-card { background: #243447; }
      :host-context([data-theme="dark"]) .fp-intro-body h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .fp-intro-body p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .fp-biography { background: #1a2332; }
      :host-context([data-theme="dark"]) .fp-bio-text h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .fp-bio-text p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .fp-career { background: #243447; }
      :host-context([data-theme="dark"]) .fp-career h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .fp-career-list li { color: #9fb0c3; border-bottom-color: #2d4156; }
      :host-context([data-theme="dark"]) .fp-career-list li::before { background: #4fc3f7; }
      :host-context([data-theme="dark"]) .fp-honorary { background: #1a2332; }
      :host-context([data-theme="dark"]) .fp-honorary h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .fp-honorary-item { background: #243447; }
      :host-context([data-theme="dark"]) .fp-honorary-item:hover,
      :host-context([data-theme="dark"]) .fp-honorary-item:focus-within { box-shadow: 0 12px 28px rgba(0,0,0,0.4); border-color: rgba(79,195,247,0.3); }
      :host-context([data-theme="dark"]) .fp-honorary-info h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .fp-honorary-years { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .fp-honorary-link::after { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .fp-honorary-item:hover .fp-honorary-link { color: #4fc3f7; text-decoration-color: rgba(79,195,247,0.55); }

      /* Organisation tiles page */
      :host-context([data-theme="dark"]) .org-hero-summary { background: transparent; }
      :host-context([data-theme="dark"]) .org-detail-card { background: linear-gradient(135deg, #243447 0%, #2a3d52 100%); border-color: #2d4156; box-shadow: 0 20px 50px rgba(0,0,0,0.35); }
      :host-context([data-theme="dark"]) .org-detail-card p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .org-detail-card p strong { color: #e4eaf0; border-left-color: #4fc3f7; }
      :host-context([data-theme="dark"]) .org-detail-card li { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .org-detail-card ul { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .org-tiles { background: radial-gradient(circle at 15% 20%, rgba(79,195,247,0.06), transparent 45%), radial-gradient(circle at 85% 10%, rgba(250,204,84,0.06), transparent 50%), linear-gradient(180deg, #1a2332 0%, #243447 100%); }
      :host-context([data-theme="dark"]) .org-tile { background: linear-gradient(180deg, #243447 0%, #2a3d52 100%); border-color: #2d4156; box-shadow: 0 12px 30px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .org-tile:hover { box-shadow: 0 18px 36px rgba(0,0,0,0.45); border-color: rgba(79,195,247,0.35); }
      :host-context([data-theme="dark"]) .org-tile h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .org-tile-media { background: linear-gradient(140deg, rgba(79,195,247,0.1), rgba(136,153,170,0.05)); border-bottom-color: #2d4156; color: #9fb0c3; }
      :host-context([data-theme="dark"]) .org-tile-media.has-image { background-color: #1a2332; background-size: contain; background-position: center; background-repeat: no-repeat; }
      :host-context([data-theme="dark"]) .org-tile:nth-child(1) .org-tile-media.has-image { background-size: 115%; }
      :host-context([data-theme="dark"]) .org-tile-media.has-image::after { background: linear-gradient(180deg, transparent 60%, rgba(26,35,50,0.6) 100%); }

      /* Greffe page */
      :host-context([data-theme="dark"]) .greffe-list { background: #1a2332; }
      :host-context([data-theme="dark"]) .greffe-coming-soon { background: #1a2332; }
      :host-context([data-theme="dark"]) .greffe-coming-soon .coming-soon-description { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .greffe-section-title { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .greffe-placeholder { background: #243447; color: #9fb0c3; box-shadow: 0 10px 24px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .greffe-item { background: #243447; box-shadow: 0 10px 24px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .greffe-text p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .greffe-photo { background: #2a3d52; }
      :host-context([data-theme="dark"]) .greffe-card { background: #243447; box-shadow: 0 14px 30px rgba(0,0,0,0.35); }
      :host-context([data-theme="dark"]) .greffe-card-image { background: linear-gradient(135deg, rgba(79,195,247,0.08), rgba(136,153,170,0.05)); color: #9fb0c3; }
      :host-context([data-theme="dark"]) .greffe-card-body p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .greffe-tab { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .greffe-tab.active { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .coming-soon { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .org-list p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .chart-media { background: linear-gradient(135deg, rgba(79,195,247,0.08), rgba(136,153,170,0.05)); color: #9fb0c3; }
      :host-context([data-theme="dark"]) .org-hero-body { background: #1a2332; }
      :host-context([data-theme="dark"]) .org-hero-card { background: #243447; box-shadow: 0 16px 34px rgba(0,0,0,0.35); }
      :host-context([data-theme="dark"]) .org-hero-title { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .org-hero-body p { color: #9fb0c3; }
      /* ── Shared page banner (variables live in styles.css): same height, title size and left alignment on laptops ── */
      @media (min-width: 992px) {
        .presentation-hero:not(.org-hero) { height: auto; min-height: var(--banner-min-height); display: flex; align-items: center; }
        .presentation-hero .hero-title { font-size: var(--banner-title-size); text-align: left; }
        .presentation-hero:not(.org-hero) * { text-align: left; }
        .presentation-hero:not(.org-hero) > .container { width: 100%; }
      }
      /* ── Shared section titles and spacing (variables live in styles.css) ── */
      .section-body {
        padding-top: var(--section-space);
        padding-bottom: var(--section-space);
      }

      /* ── Shared card look (variables live in styles.css) ── */
      .about-card, .leadership-photo-card { border-radius: var(--card-radius) !important; border: var(--card-border); box-shadow: var(--card-shadow); }
      .section-card { border-radius: var(--panel-radius); border: var(--card-border); box-shadow: var(--card-shadow); padding: var(--panel-padding); }


    `,
  ],
})
export class PresentationSectionComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private location = inject(Location);
  private memberService = inject(MemberService);
  private seo = inject(SeoService);
  private i18n = inject(I18nService);
  private sectionKey = signal<SectionKey>('missions');
  private greffeSection = signal<GreffeSection>('presidents');

  readonly titleKey = computed(() => SECTION_MAP[this.sectionKey()].titleKey);
  readonly bodyKey = computed(() => SECTION_MAP[this.sectionKey()].bodyKey);

  /** Each section has its own title and description (the route leaves this to the page). */
  private readonly sectionSeo = effect(() => {
    this.i18n.activeLang();
    this.seo.updateMetadata({
      title: this.i18n.translate(this.titleKey()).replace(/<br\s*\/?>/gi, ' '),
      description: this.i18n.translate(this.bodyKey()),
    });
  });
  readonly isOrganigramme = computed(() => this.sectionKey() === 'organigramme');
  readonly isPremierePresidente = computed(() => this.sectionKey() === 'premiere-presidente');
  readonly isOrganisation = computed(() => this.sectionKey() === 'organisations');
  readonly isMission = computed(() => this.sectionKey() === 'missions');
  readonly isFondements = computed(() => this.sectionKey() === 'fondements');
  readonly isProcedures = computed(() => this.sectionKey() === 'procedures');
  readonly isHistorique = computed(() => this.sectionKey() === 'historique');
  protected readonly consultativeStages: Stage[] = ['filing', 'rapporteur', 'examination', 'opinion'].map((k) => ({
    labelKey: `proceduresPage.s1.${k}.title`,
    target: `procedure-s1-${k}`,
  }));
  protected readonly litigationStages: Stage[] = ['filing', 'preliminary', 'instruction', 'hearing', 'judgment'].map(
    (k) => ({ labelKey: `proceduresPage.s2.${k}.title`, target: `procedure-s2-${k}` }),
  );
  readonly isCompetences = computed(() => this.sectionKey() === 'competences');
  readonly isGreffe = computed(() => this.sectionKey() === 'greffe-secretariat-general');
  readonly isGreffePresidents = computed(() => this.greffeSection() === 'presidents');
  readonly isGreffeJudges = computed(() => this.greffeSection() === 'judges');
  readonly isConsultative = computed(() => this.sectionKey() === 'section-consultative');
  readonly isContentieux = computed(() => this.sectionKey() === 'section-contentieux');
  readonly showHeroBody = computed(
    () =>
      !this.isMission() &&
      !this.isFondements() &&
      !this.isProcedures() &&
      !this.isHistorique() &&
      !this.isCompetences() &&
      !this.isConsultative() &&
      !this.isContentieux()
  );
  readonly isOrganizationChild = computed(() => {
    const key = this.sectionKey();
    return key === 'organigramme' || key === 'premiere-presidente' || key === 'section-consultative' || key === 'section-contentieux' || key === 'greffe-secretariat-general';
  });
  readonly backLabelKey = computed(() =>
    this.isOrganizationChild() ? 'memberDetail.backToOrganization' : 'memberDetail.back'
  );
  readonly greffePresidents = computed(() =>
    this.memberService.members.filter((member) => member.role === 'president')
  );
  readonly greffeAdvisors = computed(() =>
    this.memberService.members.filter((member) => member.role === 'advisor')
  );
  readonly greffeFirstPresidents: GreffeFirstPresident[] = [
    {
      name: 'Brigitte Nsensele wa Nsensele',
      years: '2025 - à ce jour',
      image:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772555485/Brigitte_NSENSELE_wa_NSENSELE_OK.jpg_ndsjzg.jpg',
    },
    {
      name: 'Marthe Odio Nonde',
      years: '2022 - 2025',
      image:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772554526/Marthe_ODIO_NONDE.jpg_1_pzymzp.jpg',
    },
    {
      name: 'Felix Vunduawe te Pemako',
      years: '2018 - 2022',
      image:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772552204/F%C3%A9lix_VUNDUAWE_te_PEMAKO..jpg_1_usgopn.jpg',
    },
  ];
  readonly organisationTiles: OrganisationTile[] = [
    {
      titleKey: 'organization.orgPage.tiles.organigramme',
      section: 'organigramme',
      videoUrl:
        'https://res.cloudinary.com/dhqvb8wbn/video/upload/WhatsApp_Video_2026-09-25_at_15.42.20_zzamss.mp4',
      posterUrl:
        'https://res.cloudinary.com/dhqvb8wbn/video/upload/so_0,c_limit,w_1280,q_auto,f_auto/WhatsApp_Video_2026-09-25_at_15.42.20_zzamss.jpg',
    },
    {
      titleKey: 'organization.orgPage.tiles.firstPresident',
      section: 'premiere-presidente',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772555485/Brigitte_NSENSELE_wa_NSENSELE_OK.jpg_ndsjzg.jpg',
    },
    {
      titleKey: 'organization.orgPage.tiles.consultative',
      section: 'section-consultative',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772556921/Eug%C3%A8ne_KIBWE_MUTER.jpg_bacl4e.jpg',
    },
    {
      titleKey: 'organization.orgPage.tiles.contentieux',
      section: 'section-contentieux',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1772556705/PRES_MASANI_40x50.jpg_ast5mq.jpg',
    },
    {
      titleKey: 'organization.orgPage.tiles.registry',
      section: 'greffe-secretariat-general',
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1790799712/WhatsApp_Image_2026-09-25_at_15.42.20_h9vyqx.jpg',
    },
    {
      titleKey: 'organization.orgPage.tiles.juges',
      section: 'judges',
      route: ['/judges'],
      imageUrl:
        'https://res.cloudinary.com/dhqvb8wbn/image/upload/c_limit,w_900,q_auto,f_auto/v1775726305/Presidence_du_conseil_detat_oddnb9.jpg',
    },
  ];

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      const section = params.get('section') as SectionKey | null;
      if (section && SECTION_MAP[section]) {
        this.sectionKey.set(section);
        window.scrollTo(0, 0);
      } else {
        // Unknown section: show the "page not found" page instead of a default section
        this.router.navigate(['/404'], { replaceUrl: true });
      }
    });
  }

  goBack() {
    if (this.isOrganizationChild()) {
      this.router.navigate(['/presentation', 'organisations']);
    } else {
      this.router.navigate(['/presentation']);
    }
  }

  setGreffeSection(section: GreffeSection) {
    this.greffeSection.set(section);
  }
}
