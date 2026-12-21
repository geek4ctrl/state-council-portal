import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  ViewChild,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { SkeletonLoaderComponent } from '../../components/skeleton-loader/skeleton-loader.component';
import { IconComponent } from '../../components/icon/icon.component';
import { SeoService } from '../../services/seo.service';
import { I18nPipe } from '../../i18n/i18n.pipe';
import { I18nService } from '../../i18n/i18n.service';
import Highcharts from 'highcharts';
import { FooterComponent } from '../../components/footer/footer.component';

export interface VideoItem {
  id: string;
  title: string;
  youtubeId: string;
}

@Component({
  selector: 'app-news',
  imports: [CommonModule, SkeletonLoaderComponent, IconComponent, I18nPipe, FooterComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-wrap page-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-left">
              <h1>{{ 'news.hero.title' | i18n }}</h1>
            </div>
            <div class="vertical-divider"></div>
            <div class="hero-right">
              <p>{{ 'news.hero.body' | i18n }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- News Feed Section -->
      <section class="news-section">
        <div class="container">
          <div class="section-header">
            <div class="header-decoration-left anim-line-c"></div>
            <h2 class="anim-up">{{ 'news.section.title' | i18n }}</h2>
            <div class="header-decoration-right anim-line-c"></div>
          </div>
          <p class="section-subtitle anim-up a-d1">{{ 'news.section.subtitle' | i18n }}</p>

          <!-- Tabs -->
          <div class="news-tabs" role="tablist" [attr.aria-label]="'news.tabs.label' | i18n">
            <button
              type="button"
              class="news-tab"
              role="tab"
              [class.active]="activeTab() === 'articles'"
              [attr.aria-selected]="activeTab() === 'articles'"
              (click)="activeTab.set('articles')"
            >
              {{ 'news.tabs.articles' | i18n }}
            </button>
            <button
              type="button"
              class="news-tab"
              role="tab"
              [class.active]="activeTab() === 'videos'"
              [attr.aria-selected]="activeTab() === 'videos'"
              (click)="activeTab.set('videos')"
            >
              {{ 'news.tabs.videos' | i18n }}
            </button>
          </div>

          @if (activeTab() === 'articles') {
            <div class="news-grid">
              @if (isLoading()) {
                @for (item of [1, 2, 3, 4, 5, 6]; track item) {
                  <app-skeleton-loader type="news-card"></app-skeleton-loader>
                }
              } @else if (articles().length === 0) {
                <div class="news-empty" role="status" aria-live="polite">
                  <h3>{{ 'news.empty.title' | i18n }}</h3>
                  <p>{{ 'news.empty.body' | i18n }}</p>
                </div>
              } @else {
                @for (article of getCurrentPageArticles(); track article.id; let i = $index) {
                  <article
                    class="news-card glass-card"
                    [style.--i]="i"
                  >
                    <div class="news-image img-zoom">
                      <img [src]="article.image" [alt]="article.title" loading="lazy" />
                      <div class="img-sheen"></div>
                    </div>
                    <div class="news-content">
                      <div class="news-meta">
                        <span class="news-date">{{ article.date }}</span>
                        <span class="news-divider">|</span>
                        <span class="news-category">{{ article.category }}</span>
                        <span class="news-divider">|</span>
                        <span class="news-readtime">{{ 'news.detail.readTime' | i18n : { count: article.readingTime } }}</span>
                      </div>
                      <h3 class="news-title">{{ article.title }}</h3>
                      <p class="news-excerpt">{{ article.excerpt }}</p>
                      <a
                        class="read-more mag-btn"
                        [routerLink]="['/news', article.id]"
                      >
                        <span>{{ 'news.actions.readMore' | i18n }}</span>
                        <app-icon name="arrow-right" [size]="16"></app-icon>
                      </a>
                    </div>
                  </article>
                }
              }
            </div>

            <!-- Pagination -->
            <nav
              class="pagination"
              [attr.aria-label]="'news.pagination.label' | i18n"
              role="navigation"
            >
              <button
                class="pagination-btn prev-btn mag-btn"
                [disabled]="currentPage() === 1"
                (click)="goToPreviousPage()"
                [attr.aria-label]="'news.pagination.previous' | i18n"
              >
                <app-icon
                  name="chevron-down"
                  [size]="20"
                  [customClass]="'rotate-90'"
                  [attr.aria-hidden]="true"
                ></app-icon>
                <span class="prev-btn-text">{{ 'news.pagination.previous' | i18n }}</span>
              </button>
              @for (page of pageNumbers(); track page) {
                <button
                  class="pagination-number mag-btn"
                  [class.active]="currentPage() === page"
                  (click)="goToPage(page)"
                  [attr.aria-current]="currentPage() === page ? 'page' : null"
                  [attr.aria-label]="'news.pagination.pageLabel' | i18n: { page }"
                >
                  {{ page }}
                </button>
              }
              <button
                class="pagination-btn next-btn mag-btn"
                [disabled]="currentPage() === totalPages()"
                (click)="goToNextPage()"
                [attr.aria-label]="'news.pagination.next' | i18n"
              >
                <span class="next-text">{{ 'news.pagination.next' | i18n }}</span>
                <app-icon name="chevron-right" [size]="16" [attr.aria-hidden]="true"></app-icon>
              </button>
            </nav>

            <div class="insights-section" style="padding-top: 2rem;">
              <div class="insights-header">
                <div class="insights-line anim-line"></div>
                <h3 class="anim-up">{{ 'news.insights.title' | i18n }}</h3>
              </div>
              <p class="insights-subtitle anim-up a-d1">{{ 'news.insights.subtitle' | i18n }}</p>

              <div class="insights-grid">
                <div
                  class="insight-card glass-card"
                  style="--i:0"
                >
                  <div class="insight-card-header">
                    <h4>{{ 'news.insights.topics.title' | i18n }}</h4>
                    <span class="insight-note anim-label-pulse">{{
                      'news.insights.topics.note' | i18n
                    }}</span>
                  </div>
                  <div
                    #newsCategoryChart
                    class="insight-chart"
                    role="img"
                    [attr.aria-label]="'news.insights.topics.aria' | i18n"
                  ></div>
                </div>

                <div
                  class="insight-card glass-card"
                  style="--i:1"
                >
                  <div class="insight-card-header">
                    <h4>{{ 'news.insights.cadence.title' | i18n }}</h4>
                    <span class="insight-note anim-label-pulse">{{
                      'news.insights.cadence.note' | i18n
                    }}</span>
                  </div>
                  <div
                    #newsCadenceChart
                    class="insight-chart"
                    role="img"
                    [attr.aria-label]="'news.insights.cadence.aria' | i18n"
                  ></div>
                </div>
              </div>
            </div>
          }

          @if (activeTab() === 'videos') {
            <div class="videos-grid">
              @for (video of videos(); track video.id; let i = $index) {
                <article class="video-card glass-card" [style.--i]="i">
                  <div class="video-embed">
                    <iframe
                      [src]="getEmbedUrl(video.youtubeId)"
                      [title]="video.title"
                      frameborder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowfullscreen
                      loading="lazy"
                    ></iframe>
                  </div>
                  <div class="video-content">
                    <h3 class="video-title">{{ video.title }}</h3>
                  </div>
                </article>
              } @empty {
                <div class="empty-state">
                  <div class="empty-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
                      <line x1="7" y1="2" x2="7" y2="22"/>
                      <line x1="17" y1="2" x2="17" y2="22"/>
                      <line x1="2" y1="12" x2="22" y2="12"/>
                      <line x1="2" y1="7" x2="7" y2="7"/>
                      <line x1="2" y1="17" x2="7" y2="17"/>
                      <line x1="17" y1="17" x2="22" y2="17"/>
                      <line x1="17" y1="7" x2="22" y2="7"/>
                    </svg>
                  </div>
                  <h3>{{ 'news.empty.videos.title' | i18n }}</h3>
                  <p>{{ 'news.empty.videos.body' | i18n }}</p>
                </div>
              }
            </div>
          }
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

      .page-container {
        background: white;
        min-height: 100vh;
        margin: 0;
        padding: 0;
      }

      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 20px;
      }

      .hero-section {
        background:
          linear-gradient(135deg, rgba(26, 41, 66, 0.92), rgba(44, 62, 80, 0.88)),
          url('https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1920&h=600&fit=crop&auto=format&q=60')
            center/cover;
        background-color: #2c3e50;
        color: white;
        padding: 120px 0;
        position: relative;
      }

      .hero-grid {
        display: grid;
        grid-template-columns: 1fr 2px 2fr;
        gap: 60px;
        align-items: center;
      }

      .hero-left h1 {
        margin: 0;
        font-size: clamp(1.8rem, 4vw, 2.9rem);
        font-weight: 700;
        letter-spacing: 2px;
        color: #ffffff;
        text-align: left;
      }

      .vertical-divider {
        width: 2px;
        height: 140px;
        background-color: rgba(255, 255, 255, 0.7);
        display: block;
        align-self: center;
      }

      .hero-right p {
        font-size: 1.05rem;
        line-height: 1.8;
        margin: 0;
        opacity: 0.95;
        color: #ffffff;
        font-weight: 300;
        text-align: left;
      }

      .news-section {
        padding: 80px 0 100px;
        background: white;
      }

      .section-header {
        text-align: center;
        margin-bottom: 15px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 30px;
      }

      .header-decoration-left,
      .header-decoration-right {
        flex: 0 0 80px;
        height: 1px;
        background: linear-gradient(90deg, transparent, #1f9bd9, transparent);
      }

      .section-header h2 {
        font-size: 2.5rem;
        font-weight: 700;
        color: #1a1a1a;
        margin: 0;
        letter-spacing: 3px;
        white-space: nowrap;
      }

      .section-subtitle {
        font-size: 0.85rem;
        color: #1a1a1a;
        letter-spacing: 3px;
        margin: 0 0 60px 0;
        text-align: center;
        font-weight: 400;
      }

      .insights-section {
        margin-bottom: 50px;
      }

      .insights-header {
        display: flex;
        align-items: center;
        gap: 18px;
        margin-bottom: 10px;
      }

      .insights-line {
        width: 50px;
        height: 2px;
        background: #1f9bd9;
      }

      .insights-header h3 {
        font-size: 1.6rem;
        font-weight: 700;
        margin: 0;
        color: #1a1a1a;
        letter-spacing: 1px;
        text-align: left;
      }

      .insights-subtitle {
        font-size: 0.85rem;
        color: #1a1a1a;
        margin: 0 0 24px;
        letter-spacing: 1px;
        text-align: left;
      }

      .insights-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 26px;
      }

      .insight-card {
        background: #ffffff;
        border: 1px solid rgba(26, 41, 66, 0.08);
        box-shadow: 0 12px 26px rgba(26, 41, 66, 0.12);
        padding: 22px 22px 16px;
        border-radius: 6px !important;
      }

      .insight-card-header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
      }

      .insight-card-header h4 {
        font-size: 1.05rem;
        font-weight: 600;
        margin: 0;
        color: #1a1a1a;
        text-align: left;
      }

      .insight-note {
        font-size: 0.75rem;
        letter-spacing: 1px;
        color: #1a1a1a;
        font-weight: 600;
        white-space: nowrap;
      }

      .insight-chart {
        width: 100%;
        height: clamp(180px, 45vw, 260px);
        overflow: hidden;
      }

      /* Tabs */
      .news-tabs {
        display: flex;
        justify-content: center;
        gap: 12px;
        margin-bottom: 40px;
        border-bottom: 2px solid rgba(26, 41, 66, 0.1);
        padding-bottom: 0;
      }

      .news-tab {
        position: relative;
        background: transparent;
        border: none;
        padding: 14px 28px;
        font-size: 1rem;
        font-weight: 600;
        color: #6b7280;
        cursor: pointer;
        transition: color 0.25s ease;
      }

      .news-tab::after {
        content: '';
        position: absolute;
        bottom: -2px;
        left: 0;
        width: 100%;
        height: 3px;
        background: #1f9bd9;
        transform: scaleX(0);
        transition: transform 0.25s ease;
      }

      .news-tab:hover {
        color: #1a2942;
      }

      .news-tab.active {
        color: #1f9bd9;
      }

      .news-tab.active::after {
        transform: scaleX(1);
      }

      /* Videos grid */
      .videos-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 30px;
      }

      .video-card {
        background: #ffffff;
        border: 1px solid rgba(26, 41, 66, 0.08);
        box-shadow: 0 12px 26px rgba(26, 41, 66, 0.12);
        border-radius: 6px;
        overflow: hidden;
        transition: transform 0.25s ease, box-shadow 0.25s ease;
      }

      .video-card:hover {
        transform: translateY(-6px);
        box-shadow: 0 20px 40px rgba(26, 41, 66, 0.16);
      }

      .video-embed {
        position: relative;
        width: 100%;
        padding-bottom: 56.25%;
        background: #1a2942;
      }

      .video-embed iframe {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border: 0;
      }

      .video-content {
        padding: 18px 20px;
      }

      .video-title {
        font-size: 1rem;
        font-weight: 600;
        color: #1a1a1a;
        margin: 0;
        line-height: 1.4;
      }

      .empty-state {
        grid-column: 1 / -1;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 64px 24px;
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.7);
        border: 1px dashed rgba(31, 155, 217, 0.3);
      }

      .empty-icon {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        background: linear-gradient(135deg, #e8f4fd, #d0eaf9);
        color: #1f9bd9;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 20px;
      }

      .empty-icon svg {
        width: 32px;
        height: 32px;
      }

      .empty-state h3 {
        margin: 0 0 8px;
        color: #1a2942;
        font-size: 1.2rem;
        font-weight: 700;
      }

      .empty-state p {
        margin: 0;
        color: #64748b;
        font-size: 0.95rem;
        line-height: 1.6;
        max-width: 400px;
      }

      @media (max-width: 991px) {
        .videos-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }

      @media (max-width: 767px) {
        .news-tabs {
          gap: 8px;
        }

        .news-tab {
          padding: 12px 18px;
          font-size: 0.9rem;
        }

        .videos-grid {
          grid-template-columns: 1fr;
          gap: 24px;
        }
      }

      .news-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 30px;
        margin-bottom: 50px;
      }

      .news-empty {
        grid-column: 1 / -1;
        text-align: center;
        padding: 48px 24px;
        border: 1px solid rgba(26, 41, 66, 0.12);
        border-radius: 6px;
        background: #ffffff;
        box-shadow: 0 12px 26px rgba(26, 41, 66, 0.12);
      }

      .news-empty h3 {
        margin: 0 0 10px 0;
        font-size: 1.1rem;
        font-weight: 600;
        color: #1a1a1a;
        letter-spacing: 0.5px;
      }

      .news-empty p {
        margin: 0;
        font-size: 0.9rem;
        color: #666;
        line-height: 1.6;
      }

      .news-card {
        background: white;
        border-radius: 6px !important;
        overflow: hidden;
        transition:
          transform 0.3s ease,
          box-shadow 0.3s ease;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        display: flex;
        flex-direction: column;
      }

      .news-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
      }

      .news-image {
        width: 100%;
        height: 250px;
        overflow: hidden;
        background: #f0f0f0;
        border: none !important;
      }

      .news-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s ease;
        border: none !important;
      }

      .news-card:hover .news-image img {
        transform: scale(1.05);
      }

      .news-content {
        padding: 25px;
        flex: 1;
        display: flex;
        flex-direction: column;
        text-align: left;
      }

      .news-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.8rem;
        color: #999;
        margin-bottom: 15px;
        text-align: left;
      }

      .news-date {
        color: #666;
        font-weight: 500;
      }

      .news-divider {
        color: #ddd;
      }

      .news-readtime {
        color: #888;
        font-weight: 500;
      }

      .news-category {
        color: #666;
        font-weight: 500;
      }

      .news-title {
        font-size: 1.05rem;
        font-weight: 600;
        color: #1a1a1a;
        margin: 0 0 15px 0;
        line-height: 1.5;
        min-height: 50px;
        text-align: left;
      }

      .news-excerpt {
        font-size: 0.9rem;
        color: #666;
        line-height: 1.7;
        margin: 0 0 15px 0;
        flex: 1;
        text-align: left;
      }

      .read-more {
        color: #1f9bd9 !important;
        font-size: 0.85rem;
        font-weight: 600;
        text-decoration: underline !important;
        text-decoration-thickness: 2px !important;
        text-underline-offset: 4px !important;
        transition: color 0.3s ease;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: auto;
        border: none !important;
        background: transparent !important;
        padding: 0 !important;
        align-self: flex-start;
      }

      .read-more:hover {
        color: #1f9bd9 !important;
      }

      .pagination {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
      }

      .pagination-btn,
      .pagination-number {
        background: transparent;
        border: 1px solid #1f9bd9 !important;
        border-radius: 6px !important;
        color: #1f9bd9;
        padding: 10px 15px;
        cursor: pointer;
        transition: all 0.3s ease;
        font-size: 0.9rem;
        font-weight: 500;
      }

      .pagination-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-width: 150px;
      }

      .pagination-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .pagination-number {
        min-width: 45px;
        text-align: center;
      }

      .pagination-number.active {
        background: #1f9bd9;
        color: white;
        border-color: #1f9bd9 !important;
      }

      .pagination-number:hover:not(.active) {
        border-color: #1f9bd9 !important;
        color: #1f9bd9;
      }

      .pagination-btn:hover:not(:disabled) {
        border-color: #1f9bd9 !important;
        color: #1f9bd9;
      }

      .pagination-btn.next-btn,
      .pagination-btn.prev-btn {
        padding: 10px 20px;
        font-weight: 600;
        text-transform: capitalize;
      }

      .next-text {
        font-size: 0.9rem;
      }

      .prev-btn-text {
        display: inline;
      }

      @media (max-width: 1199px) {
        .container {
          padding: 0 30px;
        }
        .hero-grid {
          gap: 50px;
          grid-template-columns: 1fr 2px 2fr;
        }
        .vertical-divider {
          height: 120px;
        }
        .section-header h2 {
          font-size: 2.2rem;
        }
        .news-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 25px;
        }
        .insights-grid {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 1023px) {
        .hero-section {
          padding: 100px 0;
        }
        .hero-grid {
          gap: 40px;
          grid-template-columns: 1fr 2px 2fr;
        }
        .vertical-divider {
          height: 110px;
        }
        .hero-right p {
          font-size: 1rem;
        }
        .news-section {
          padding: 70px 0 90px;
        }
        .section-header h2 {
          font-size: 2rem;
        }
        .header-decoration-left,
        .header-decoration-right {
          flex: 0 0 60px;
        }
        .news-image {
          height: 220px;
        }
        .insight-chart {
          height: clamp(180px, 48vw, 230px);
        }
        .footer-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 40px;
        }
      }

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
        .hero-left h1 {
          text-align: center;
        }
        .vertical-divider {
          width: 120px;
          height: 2px;
          margin: 0 auto;
        }
        .hero-right p {
          font-size: 0.95rem;
          line-height: 1.7;
          text-align: center;
        }
        .news-section {
          padding: 60px 0 80px;
        }
        .section-header {
          flex-direction: column;
          gap: 15px;
        }
        .section-header h2 {
          font-size: 1.8rem;
          letter-spacing: 2px;
        }
        .header-decoration-left,
        .header-decoration-right {
          width: 80px;
          flex: 0 0 auto;
        }
        .section-subtitle {
          font-size: 0.8rem;
          margin-bottom: 40px;
        }
        .insights-header h3 {
          font-size: 1.4rem;
        }
        .insight-card {
          padding: 20px 18px 14px;
        }
        .insight-chart {
          height: clamp(180px, 55vw, 220px);
        }
        .news-grid {
          grid-template-columns: 1fr;
          gap: 24px;
          margin-bottom: 40px;
        }
        .news-image {
          height: 200px;
        }
        .news-content {
          padding: 20px;
        }
        .news-title {
          min-height: auto;
          font-size: 1rem;
        }
        .news-excerpt {
          font-size: 0.85rem;
        }
        .read-more {
          align-self: flex-start !important;
          text-align: left !important;
        }
        .pagination {
          gap: 8px;
          flex-wrap: nowrap;
        }
        .pagination-btn {
          min-width: 40px;
          padding: 10px;
          width: 40px;
          height: 40px;
          background: transparent !important;
          border: none !important;
        }
        .pagination-btn app-icon {
          display: flex;
        }
        .prev-btn-text {
          display: none;
        }
        .pagination-number {
          padding: 10px;
          font-size: 0.85rem;
          min-width: 40px;
          width: 40px;
          height: 40px;
          background: transparent !important;
          border: none !important;
        }
        .pagination-number.active {
          background: transparent !important;
          color: #1f9bd9;
          font-weight: 700;
          border: none !important;
        }
        .next-text {
          display: none;
        }
        .footer-logo-wrapper {
          width: 100px;
          height: 100px;
          top: -35px;
        }
        .footer-main {
          padding-bottom: 30px !important;
        }
        .footer-grid {
          grid-template-columns: 1fr;
          gap: 35px;
        }
        .footer-bottom {
          padding: 20px 0 0 0 !important;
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

      @media (max-width: 575px) {
        .container {
          padding: 0 15px;
        }
        .hero-section {
          padding: 60px 0;
        }
        .vertical-divider {
          width: 100px;
          height: 2px;
        }
        .hero-right p {
          font-size: 0.9rem;
        }
        .news-section {
          padding: 50px 0 70px;
        }
        .section-header h2 {
          font-size: 1.5rem;
          letter-spacing: 1.5px;
        }
        .header-decoration-left,
        .header-decoration-right {
          width: 60px;
        }
        .section-subtitle {
          font-size: 0.75rem;
          letter-spacing: 2px;
          margin-bottom: 35px;
        }
        .insights-header h3 {
          font-size: 1.3rem;
        }
        .insight-card-header {
          flex-direction: column;
          align-items: flex-start;
        }
        .insight-note {
          white-space: normal;
        }
        .insight-chart {
          height: clamp(170px, 60vw, 200px);
        }
        .news-grid {
          gap: 20px;
          margin-bottom: 35px;
        }
        .news-image {
          height: 180px;
        }
        .news-content {
          padding: 18px;
        }
        .news-meta {
          font-size: 0.75rem;
        }
        .news-title {
          font-size: 0.95rem;
          margin-bottom: 12px;
        }
        .news-excerpt {
          font-size: 0.8rem;
          margin-bottom: 12px;
        }
        .read-more {
          font-size: 0.8rem;
        }
        .pagination {
          gap: 6px;
          flex-wrap: nowrap;
        }
        .pagination-btn {
          min-width: 38px;
          padding: 9px;
          width: 38px;
          height: 38px;
          background: transparent !important;
          border: none !important;
        }
        .pagination-btn app-icon {
          display: flex;
        }
        .prev-btn-text {
          display: none;
        }
        .pagination-number {
          padding: 9px;
          font-size: 0.8rem;
          min-width: 38px;
          width: 38px;
          height: 38px;
          background: transparent !important;
          border: none !important;
        }
        .pagination-number.active {
          background: transparent !important;
          color: #1f9bd9;
          font-weight: 700;
          border: none !important;
        }
        .next-text {
          display: none;
        }
        .footer-logo-wrapper {
          width: 90px;
          height: 90px;
          top: -30px;
        }
        .footer-main {
          padding: 50px 0 25px !important;
        }
        .footer-grid {
          gap: 30px;
          padding-top: 30px;
        }
        .footer-column h3 {
          font-size: 1rem;
        }
        .footer-column p,
        .footer-column ul li a {
          font-size: 0.85rem;
        }
        .footer-bottom {
          padding: 20px 0 0 0 !important;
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

      @media (max-width: 374px) {
        .hero-left h1 {
          font-size: 2rem;
          letter-spacing: 2px;
        }
        .vertical-divider {
          width: 80px;
          height: 2px;
        }
        .section-header h2 {
          font-size: 1.3rem;
        }
        .header-decoration-left,
        .header-decoration-right {
          width: 50px;
        }
        .news-image {
          height: 160px;
        }
        .pagination-btn,
        .pagination-number {
          padding: 6px 8px;
          font-size: 0.75rem;
        }
        .pagination-number {
          min-width: 35px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .news-card,
        .social-icon,
        .pagination-btn,
        .pagination-number {
          transition: none;
        }
        .news-card:hover,
        .news-card:hover .news-image img {
          transform: none;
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
          letter-spacing: 2px;
        }
        50% {
          opacity: 1;
          letter-spacing: 5px;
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
      @keyframes lineCExpand {
        from {
          width: 0;
          opacity: 0;
        }
        to {
          width: 80px;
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
      .anim-line {
        animation: lineExpand 0.8s ease-out both;
      }
      .header-decoration-left.anim-line-c,
      .header-decoration-right.anim-line-c {
        animation: lineCExpand 0.8s ease-out both;
      }
      .anim-up {
        animation: upFade 0.7s cubic-bezier(0.23, 1, 0.32, 1) both;
        opacity: 0;
      }
      .a-d1 {
        animation-delay: 0.15s;
      }
      .anim-label-pulse {
        animation: labelPulse 3s ease-in-out infinite;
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
      :host-context([data-theme="dark"]) .page-container { background: #1a2332; }
      :host-context([data-theme="dark"]) .news-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .section-header h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .section-subtitle { color: #8899aa; }
      :host-context([data-theme="dark"]) .insights-header h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .insights-subtitle { color: #8899aa; }
      :host-context([data-theme="dark"]) .insight-card { background: #243447; border-color: rgba(240,246,252,0.1); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .insight-card-header h4 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .insight-note { color: #8899aa; }
      :host-context([data-theme="dark"]) .news-card { background: #243447; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .news-card:hover { box-shadow: 0 8px 20px rgba(0,0,0,0.5); }
      :host-context([data-theme="dark"]) .news-image { background: #2a3d52; }
      :host-context([data-theme="dark"]) .news-title { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .news-excerpt { color: #8899aa; }
      :host-context([data-theme="dark"]) .news-meta { color: #6e7681; }
      :host-context([data-theme="dark"]) .news-date { color: #8899aa; }
      :host-context([data-theme="dark"]) .news-divider { color: #2d4156; }
      :host-context([data-theme="dark"]) .news-readtime { color: #6e7681; }
      :host-context([data-theme="dark"]) .news-category { color: #8899aa; }
      :host-context([data-theme="dark"]) .news-empty { background: #243447; border-color: rgba(240,246,252,0.1); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .news-empty h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .news-empty p { color: #8899aa; }
      :host-context([data-theme="dark"]) .read-more { color: #4fc3f7 !important; }
      :host-context([data-theme="dark"]) .read-more:hover { color: #81d4fa !important; }
      :host-context([data-theme="dark"]) .pagination-btn,
      :host-context([data-theme="dark"]) .pagination-number { border-color: #4fc3f7 !important; color: #4fc3f7; }
      :host-context([data-theme="dark"]) .pagination-number.active { background: #4fc3f7; color: #1a2332; }
      :host-context([data-theme="dark"]) .header-decoration-left,
      :host-context([data-theme="dark"]) .header-decoration-right { background: linear-gradient(90deg, transparent, #4fc3f7, transparent); }
      :host-context([data-theme="dark"]) .news-tab { color: #8899aa; }
      :host-context([data-theme="dark"]) .news-tab:hover { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .news-tab.active { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .news-tabs { border-bottom-color: rgba(240,246,252,0.1); }
      :host-context([data-theme="dark"]) .video-card { background: #243447; border-color: rgba(240,246,252,0.1); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .video-card:hover { box-shadow: 0 12px 32px rgba(0,0,0,0.5); }
      :host-context([data-theme="dark"]) .video-title { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .video-embed { background: #1a2332; }
      :host-context([data-theme="dark"]) .empty-state { background: rgba(36, 52, 71, 0.6); border-color: rgba(79, 195, 247, 0.25); }
      :host-context([data-theme="dark"]) .empty-icon { background: linear-gradient(135deg, rgba(79,195,247,0.15), rgba(79,195,247,0.08)); color: #4fc3f7; }
      :host-context([data-theme="dark"]) .empty-state h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .empty-state p { color: #94a3b8; }
    `,
  ],
})
export class NewsComponent implements OnInit, AfterViewInit {
  private seoService = inject(SeoService);
  private readonly http = inject(HttpClient);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly i18n = inject(I18nService);
  private readonly destroyRef = inject(DestroyRef);
  private chartInstances: Highcharts.Chart[] = [];
  private resizeObserver?: ResizeObserver;
  private themeObserver?: MutationObserver;
  private readonly apiUrl = 'https://patient-wonder-production.up.railway.app/api/posts';
  private readonly fallbackImage =
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&h=600&fit=crop&auto=format&q=60';
  private readonly handleVisibilityChange = () => {
    if (!document.hidden) {
      this.reflowCharts();
    }
  };

  private isDarkMode(): boolean {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  @ViewChild('newsCategoryChart', { static: true })
  newsCategoryChart!: ElementRef<HTMLDivElement>;

  @ViewChild('newsCadenceChart', { static: true })
  newsCadenceChart!: ElementRef<HTMLDivElement>;

  currentPage = signal(1);
  isLoading = signal(true);
  itemsPerPage = 6;
  activeTab = signal<'articles' | 'videos'>('articles');
  protected readonly articles = signal<NewsArticle[]>([]);
  readonly videos = signal<VideoItem[]>([
    {
      id: '1',
      title: `DIRECT FELIX TSHISEKEDI : AUDIENCE SOLENNELLE ET PUBLIQUE RENTRE JUDICIAIRE DE CONSEIL D'ETAT`,
      youtubeId: 'RZY6D190dHs',
    },
    {
      id: '2',
      title: 'Audience solennelle de rentrée judiciaire',
      youtubeId: '2BAZe4GfsZ4',
    },
    {
      id: '3',
      title: `QUE DIT LA LOI : Rôle et missions du conseil d'État`,
      youtubeId: 'U0WjTeuDeSY',
    },
  ]);
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.articles().length / this.itemsPerPage)),
  );
  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, index) => index + 1),
  );

  ngOnInit() {
    this.seoService.updateMetadata({
      title: 'Actualités',
      description:
        "Suivez les dernières actualités, événements et communications officielles du Conseil d'État de la République Démocratique du Congo.",
      keywords: "actualités, nouvelles, Conseil d'État RDC, événements, communications officielles",
      ogUrl: '/news',
    });

    setTimeout(() => this.isLoading.set(false), 1500);
    this.loadNews();
  }

  ngAfterViewInit() {
    this.renderNewsCharts();
    this.setupChartObservers([this.newsCategoryChart, this.newsCadenceChart]);

    this.themeObserver = new MutationObserver(() => {
      this.chartInstances.forEach((c) => c.destroy());
      this.chartInstances = [];
      this.renderNewsCharts();
    });
    this.themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    this.destroyRef.onDestroy(() => {
      this.chartInstances.forEach((chart) => chart.destroy());
      this.chartInstances = [];
      this.themeObserver?.disconnect();
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
      this.resizeObserver?.disconnect();
      this.resizeObserver = undefined;
    });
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

  private setupChartObservers(containers: ElementRef<HTMLDivElement>[]) {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.reflowCharts());
      containers.forEach((container) => this.resizeObserver?.observe(container.nativeElement));
    }

    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  private reflowCharts() {
    this.chartInstances.forEach((chart) => chart.reflow());
  }

  private renderNewsCharts() {
    const dark = this.isDarkMode();
    const axisLabelStyle = {
      color: dark ? '#a0b0c0' : '#007FFF',
      fontSize: '11px',
    };
    const gridLineColor = dark ? 'rgba(255,255,255,0.08)' : 'rgba(26, 41, 66, 0.08)';
    const lineColor = dark ? 'rgba(255,255,255,0.12)' : 'rgba(26, 41, 66, 0.12)';
    const legendColor = dark ? '#e4eaf0' : '#1a1a1a';

    const months = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];

    const categoryTrendOptions: Highcharts.Options = {
      chart: {
        type: 'column',
        backgroundColor: 'transparent',
        height: 250,
        spacing: [10, 10, 0, 10],
      },
      title: { text: undefined },
      credits: { enabled: false },
      legend: {
        align: 'center',
        verticalAlign: 'bottom',
        itemStyle: { color: legendColor, fontWeight: '600' },
      },
      xAxis: {
        categories: months,
        labels: { style: axisLabelStyle },
        lineColor,
        tickColor: lineColor,
      },
      yAxis: {
        title: { text: undefined },
        labels: { style: axisLabelStyle },
        gridLineColor,
      },
      tooltip: {
        shared: true,
        backgroundColor: dark ? '#243447' : '#1a1a1a',
        style: { color: '#ffffff' },
        borderColor: dark ? '#2d4156' : '#1a1a1a',
      },
      plotOptions: {
        column: {
          stacking: 'normal',
          borderRadius: 3,
        },
      },
      series: [
        {
          type: 'column',
          name: 'Administration',
          data: [8, 10, 12, 9, 11, 13],
          color: dark ? 'rgba(79, 195, 247, 0.75)' : 'rgba(26, 41, 66, 0.75)',
        },
        {
          type: 'column',
          name: 'Reforms',
          data: [4, 5, 6, 7, 6, 8],
          color: 'rgba(0, 127, 255, 0.7)',
        },
        {
          type: 'column',
          name: 'Events',
          data: [3, 4, 5, 4, 5, 6],
          color: dark ? 'rgba(160, 176, 192, 0.75)' : 'rgba(90, 113, 132, 0.75)',
        },
      ],
    };

    const cadenceOptions: Highcharts.Options = {
      chart: {
        type: 'line',
        backgroundColor: 'transparent',
        height: 250,
        spacing: [10, 10, 0, 10],
      },
      title: { text: undefined },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: {
        categories: months,
        labels: { style: axisLabelStyle },
        lineColor,
        tickColor: lineColor,
      },
      yAxis: {
        title: { text: undefined },
        labels: { style: axisLabelStyle },
        gridLineColor,
      },
      tooltip: {
        backgroundColor: dark ? '#243447' : '#1a1a1a',
        style: { color: '#ffffff' },
        borderColor: dark ? '#2d4156' : '#1a1a1a',
      },
      series: [
        {
          type: 'line',
          name: 'Publications',
          data: [15, 18, 22, 19, 24, 27],
          color: '#007FFF',
          marker: { radius: 4 },
        },
      ],
    };

    this.chartInstances = [
      Highcharts.chart(this.newsCategoryChart.nativeElement, categoryTrendOptions),
      Highcharts.chart(this.newsCadenceChart.nativeElement, cadenceOptions),
    ];
  }

  getCurrentPageArticles() {
    const startIndex = (this.currentPage() - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.articles().slice(startIndex, endIndex);
  }

  getEmbedUrl(youtubeId: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${youtubeId}`,
    );
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  goToPreviousPage() {
    if (this.currentPage() > 1) {
      this.goToPage(this.currentPage() - 1);
    }
  }

  goToNextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.goToPage(this.currentPage() + 1);
    }
  }

  private loadNews() {
    this.isLoading.set(true);
    this.http.get<PostsResponse>(this.apiUrl).subscribe({
      next: (response) => {
        const posts = (response?.posts ?? [])
          .sort((a, b) => this.getTimestamp(b.date) - this.getTimestamp(a.date))
          .map((post) => this.mapPostToArticle(post));

        this.articles.set(posts);
        if (this.currentPage() > this.totalPages()) {
          this.currentPage.set(1);
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.articles.set([]);
        this.isLoading.set(false);
      },
    });
  }

  private mapPostToArticle(post: ApiPost): NewsArticle {
    const title = post.title?.trim() || 'Untitled';
    const content = post.content?.trim() || '';
    const excerpt = post.excerpt?.trim() || content;
    const category = post.category?.trim() || 'General';
    const image = post.image_url?.trim() || this.fallbackImage;
    return {
      id: post.id,
      title,
      excerpt,
      category,
      image,
      date: this.formatDate(post.date),
      link: post.external_link?.trim() || undefined,
      content,
      readingTime: this.calculateReadingTime(content),
    };
  }

  private calculateReadingTime(content: string): number {
    const text = content.replace(/<[^>]*>/g, ' ').trim();
    const words = text.split(/\s+/).filter((w) => w.length > 0).length;
    return Math.max(1, Math.ceil(words / 200));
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
  content?: string | null;
  excerpt?: string | null;
  category?: string | null;
  image_url?: string | null;
  date?: string | null;
  external_link?: string | null;
  status?: string | null;
};

type PostsResponse = {
  posts?: ApiPost[];
};

type NewsArticle = {
  id: number;
  title: string;
  excerpt: string;
  category: string;
  image: string;
  date: string;
  link?: string;
  content: string;
  readingTime: number;
};
