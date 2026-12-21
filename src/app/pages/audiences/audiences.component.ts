import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { I18nPipe } from '../../i18n/i18n.pipe';
import { I18nService } from '../../i18n/i18n.service';
import Highcharts from 'highcharts';
import { RoleExcerpt, ROLE_EXCERPTS } from './role-excerpts.data';
import { FooterComponent } from '../../components/footer/footer.component';


@Component({
  selector: 'app-audiences',
  imports: [CommonModule, I18nPipe, FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-wrap page-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-overlay"></div>
        <div class="container">
          <div class="hero-grid">
            <div class="hero-title">
              <h1 class="hearings-roll-hero-title" [innerHTML]="'audiences.hero.title' | i18n"></h1>
            </div>
            <div class="vertical-line"></div>
            <div class="hero-description">
              <p>{{ 'audiences.hero.body' | i18n }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Content Section -->
      <section class="content-section">
        <div class="container">
          <!-- Recent Role Excerpts Section -->
          <div class="schedules-section">
            <div class="section-header">
              <div class="header-line"></div>
              <h2>{{ 'audiences.recent.title' | i18n }}</h2>
            </div>
            <p class="section-subtitle">{{ 'audiences.recent.subtitle' | i18n }}</p>

            <div class="excerpts-controls" *ngIf="roleExcerpts.length > 0">
              <div class="excerpts-search">
                <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="search"
                  [attr.placeholder]="'audiences.recent.searchPlaceholder' | i18n"
                  [value]="searchQuery()"
                  (input)="searchQuery.set($any($event.target).value)"
                  [attr.aria-label]="'audiences.recent.searchLabel' | i18n"
                />
                <button
                  *ngIf="searchQuery()"
                  type="button"
                  class="clear-search"
                  (click)="searchQuery.set('')"
                  [attr.aria-label]="'audiences.recent.clearSearch' | i18n"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <div class="excerpts-sort">
                <label for="excerpts-sort">{{ 'audiences.recent.sortLabel' | i18n }}</label>
                <select
                  id="excerpts-sort"
                  [value]="sortOrder()"
                  (change)="sortOrder.set($any($event.target).value)"
                  [attr.aria-label]="'audiences.recent.sortLabel' | i18n"
                >
                  <option value="newest">{{ 'audiences.recent.sort.newest' | i18n }}</option>
                  <option value="oldest">{{ 'audiences.recent.sort.oldest' | i18n }}</option>
                  <option value="az">{{ 'audiences.recent.sort.az' | i18n }}</option>
                  <option value="za">{{ 'audiences.recent.sort.za' | i18n }}</option>
                </select>
              </div>

              <div class="excerpts-page-size">
                <label for="excerpts-page-size">{{ 'audiences.recent.pageSizeLabel' | i18n }}</label>
                <select
                  id="excerpts-page-size"
                  [value]="pageSize()"
                  (change)="pageSize.set(+$any($event.target).value)"
                  [attr.aria-label]="'audiences.recent.pageSizeLabel' | i18n"
                >
                  <option *ngFor="let size of pageSizeOptions" [value]="size">{{ size }}</option>
                </select>
              </div>
            </div>

            <p class="excerpts-count" *ngIf="roleExcerpts.length > 0" aria-live="polite">
              {{ filteredRoleExcerpts().length }} {{ 'audiences.recent.results' | i18n }}
            </p>

            <div class="documents-grid" *ngIf="paginatedRoleExcerpts().length > 0; else noExcerpts">
              <article class="document-card" *ngFor="let excerpt of paginatedRoleExcerpts()">
                <div class="document-preview docx-preview">
                  <svg class="docx-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M38 8H16a4 4 0 0 0-4 4v40a4 4 0 0 0 4 4h32a4 4 0 0 0 4-4V24L38 8z" />
                    <polyline points="38 8 38 24 52 24" />
                    <line x1="20" y1="36" x2="44" y2="36" />
                    <line x1="20" y1="42" x2="44" y2="42" />
                    <line x1="20" y1="48" x2="34" y2="48" />
                  </svg>
                  <span class="document-label">{{ excerpt.label }}</span>
                </div>
                <div class="document-info">
                  @if (excerpt.date) {
                    <time class="label-date" [attr.datetime]="excerpt.date">{{ hearingDate(excerpt.date) }}</time>
                  }
                  <h3>{{ excerpt.title }}</h3>
                  @if (excerpt.toBePronounced) {
                    <span class="pronounce-tag">{{ 'audiences.recent.toBePronounced' | i18n }}</span>
                  }
                  <a
                    class="download-btn"
                    [href]="excerpt.href"
                    [download]="excerpt.fileName"
                  >
                    {{ 'publications.download' | i18n }}
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  </a>
                </div>
              </article>
            </div>

            <nav class="excerpts-pagination" *ngIf="totalPages() > 1" aria-label="Pagination des extraits">
              <button
                type="button"
                class="pagination-btn pagination-prev"
                [disabled]="currentPage() === 1"
                (click)="previousPage()"
                [attr.aria-label]="'publications.decisions.pagination.previous' | i18n"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                {{ 'publications.decisions.pagination.previous' | i18n }}
              </button>

              <div class="pagination-pages">
                <ng-container *ngFor="let item of pageItems(); let i = index; trackBy: trackByIndex">
                  <span *ngIf="item.type === 'ellipsis'" class="pagination-ellipsis" aria-hidden="true">...</span>
                  <button
                    *ngIf="item.type === 'page'"
                    type="button"
                    class="pagination-page"
                    [class.active]="currentPage() === item.value"
                    (click)="goToPage(item.value)"
                    [attr.aria-label]="'publications.decisions.pagination.page' | i18n: { page: item.value }"
                    [attr.aria-current]="currentPage() === item.value ? 'page' : null"
                  >
                    {{ item.value }}
                  </button>
                </ng-container>
              </div>

              <button
                type="button"
                class="pagination-btn pagination-next"
                [disabled]="currentPage() === totalPages()"
                (click)="nextPage()"
                [attr.aria-label]="'publications.decisions.pagination.next' | i18n"
              >
                {{ 'publications.decisions.pagination.next' | i18n }}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </nav>
            <ng-template #noExcerpts>
              <div class="no-excerpts-state">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
                <p>{{ 'audiences.recent.empty' | i18n }}</p>
              </div>
            </ng-template>
          </div>

          <!-- Monthly Hearing Metrics Section -->
          <div class="metrics-section">
            <div class="section-header">
              <div class="header-line"></div>
              <h2>{{ 'audiences.metrics.title' | i18n }}</h2>
            </div>
            <p class="section-subtitle">{{ 'audiences.metrics.subtitle' | i18n }}</p>

            <div class="metrics-grid">
              <div
                class="metrics-card glass-card tilt-card"
                style="--i:0"
                (mousemove)="tilt($event)"
                (mouseleave)="tiltReset($event)"
              >
                <div class="tilt-shine"></div>
                <div class="metrics-card-header">
                  <h3>{{ 'audiences.metrics.volume.title' | i18n }}</h3>
                  <span class="metrics-note anim-label-pulse">{{
                    'audiences.metrics.volume.note' | i18n
                  }}</span>
                </div>
                <div
                  #monthlyVolumeChart
                  class="metrics-chart"
                  role="img"
                  [attr.aria-label]="'audiences.metrics.volume.aria' | i18n"
                ></div>
              </div>

              <div
                class="metrics-card glass-card tilt-card"
                style="--i:1"
                (mousemove)="tilt($event)"
                (mouseleave)="tiltReset($event)"
              >
                <div class="tilt-shine"></div>
                <div class="metrics-card-header">
                  <h3>{{ 'audiences.metrics.outcomes.title' | i18n }}</h3>
                  <span class="metrics-note anim-label-pulse">{{
                    'audiences.metrics.outcomes.note' | i18n
                  }}</span>
                </div>
                <div
                  #outcomesChart
                  class="metrics-chart"
                  role="img"
                  [attr.aria-label]="'audiences.metrics.outcomes.aria' | i18n"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <app-footer></app-footer>
    </div>
  `,
  styles: [
    `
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
        position: relative;
        min-height: 400px;
        background-image: url('https://plus.unsplash.com/premium_photo-1706546717570-865a9430bb34?q=80&w=2370&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D');
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 80px 20px;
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

      .hero-section .container {
        position: relative;
        z-index: 2;
      }

      /* VERTICAL LINE HERO GRID - Desktop */
      .hero-grid {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        gap: 50px;
        align-items: center;
      }

      .hero-title {
        position: relative;
        text-align: left;
      }

      /* VERTICAL LINE SEPARATOR */
      .vertical-line {
        width: 2px;
        height: 180px;
        background: linear-gradient(
          to bottom,
          transparent 0%,
          rgba(255, 255, 255, 0.2) 10%,
          rgba(255, 255, 255, 0.5) 30%,
          rgba(255, 255, 255, 0.8) 50%,
          rgba(255, 255, 255, 0.5) 70%,
          rgba(255, 255, 255, 0.2) 90%,
          transparent 100%
        );
        position: relative;
        box-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
      }

      .vertical-line::before,
      .vertical-line::after {
        content: '';
        left: 50%;
        transform: translateX(-50%);
        width: 10px;
        height: 10px;
        background: rgba(255, 255, 255, 0.7);
        border-radius: 50%;
        box-shadow: 0 0 15px rgba(255, 255, 255, 0.5);
      }

      .hero-description {
        padding-left: 0;
        text-align: left;
      }

      .hero-title h1 {
        font-size: 3.6rem;
        font-weight: 700;
        line-height: 1.05;
        margin: 0;
        letter-spacing: 2px;
        color: #ffffff;
      }

      .hero-title h1.hearings-roll-hero-title {
        margin: 0;
        font-size: clamp(1.8rem, 4vw, 2.9rem);
        font-weight: 700;
        letter-spacing: 2px;
        color: #ffffff;
      }

      .hero-description p {
        font-size: 1.05rem;
        line-height: 1.9;
        opacity: 0.95;
        margin: 0;
        font-weight: 300;
        color: #ffffff;
      }

      /* Content Section */
      .content-section {
        padding: 100px 0 80px;
        background: #fafafa;
      }

      /* Understanding Audiences Section */
      .understanding-section {
        margin-bottom: 100px;
        background: transparent;
        padding: 0;
      }

      .understanding-section h2 {
        font-size: 2rem;
        color: #1a1a1a;
        margin-bottom: 25px;
        font-weight: 600;
        letter-spacing: 0.5px;
      }

      .understanding-section p {
        font-size: 1rem;
        line-height: 1.9;
        color: #666;
        text-align: left;
      }

      /* Metrics Section */
      .metrics-section {
        margin-bottom: 90px;
      }

      .metrics-section h2 {
        font-size: 2.5rem;
        color: #1a1a1a;
        margin: 0;
        font-weight: 700;
        letter-spacing: 1px;
      }

      .metrics-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 28px;
        margin-bottom: 70px;
      }

      .metrics-card {
        background: white;
        border: 1px solid rgba(26, 41, 66, 0.08);
        box-shadow: 0 12px 26px rgba(26, 41, 66, 0.12);
        padding: 22px 22px 16px;
      }

      .metrics-card-header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
      }

      .metrics-card-header h3 {
        font-size: 1.05rem;
        font-weight: 600;
        color: #1a1a1a;
        margin: 0;
      }

      .metrics-note {
        font-size: 0.75rem;
        letter-spacing: 1px;
        color: #1a1a1a;
        font-weight: 600;
        white-space: nowrap;
      }

      .metrics-chart {
        width: 100%;
        height: 260px;
      }

      /* Schedules Section */
      .schedules-section {
        margin-bottom: 80px;
      }

      .section-header {
        display: flex;
        align-items: center;
        gap: 30px;
        margin-bottom: 15px;
      }

      .header-line {
        flex: 0 0 60px;
        height: 2px;
        background: #1f9bd9;
      }

      .schedules-section h2 {
        font-size: 2.5rem;
        color: #1a1a1a;
        margin: 0;
        font-weight: 700;
        letter-spacing: 1px;
      }

      .section-subtitle {
        font-size: 0.8rem;
        color: #1a1a1a;
        margin: 0 0 60px 0;
        letter-spacing: 2.5px;
        font-weight: 400;
        text-align: left !important;
      }

      /* No Excerpts Empty State */
      .no-excerpts-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 20px;
        padding: 60px 20px;
        margin-bottom: 80px;
        background: #f8fafc;
        border-radius: var(--radius-md);
        border: 1px dashed rgba(26, 41, 66, 0.15);
      }

      .no-excerpts-state svg {
        width: 72px;
        height: 72px;
        color: #94a3b8;
      }

      .no-excerpts-state p {
        margin: 0;
        font-size: 1rem;
        color: #64748b;
        font-weight: 500;
        letter-spacing: 0.3px;
      }

      /* Excerpts Controls */
      .excerpts-controls {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        margin-bottom: 20px;
        flex-wrap: wrap;
      }

      .excerpts-search {
        position: relative;
        flex: 1;
        min-width: 260px;
        max-width: 480px;
      }

      .label-date {
        font-size: 0.8rem;
        font-weight: 600;
        color: #146a99;
        margin-bottom: -6px;
      }

      .pronounce-tag {
        display: inline-block;
        align-self: flex-start;
        padding: 3px 10px;
        border-radius: 999px;
        background: #fdebe9;
        color: #a8281e;
        font-size: 0.75rem;
        font-weight: 600;
      }

      .excerpts-search .search-icon {
        position: absolute;
        left: 16px;
        top: 50%;
        transform: translateY(-50%);
        width: 18px;
        height: 18px;
        color: #6b7280;
        pointer-events: none;
      }

      .excerpts-search input {
        width: 100%;
        padding: 12px 42px;
        border-radius: 999px;
        border: 1px solid rgba(26, 41, 66, 0.15);
        background: #ffffff;
        color: #1a1a1a;
        font-size: 0.9rem;
        outline: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      .excerpts-search input:focus {
        border-color: #1f9bd9;
        box-shadow: 0 0 0 3px rgba(31, 155, 217, 0.12);
      }

      .excerpts-search input::placeholder {
        color: var(--muted-text);
      }

      .clear-search {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        width: 28px;
        height: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: none;
        background: transparent;
        color: #6b7280;
        border-radius: 50%;
        cursor: pointer;
        transition: background 0.2s ease, color 0.2s ease;
        padding: 0;
      }

      .clear-search:hover {
        background: rgba(26, 41, 66, 0.08);
        color: #1a1a1a;
      }

      .clear-search svg {
        width: 14px;
        height: 14px;
      }

      .excerpts-sort {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .excerpts-sort label {
        font-size: 0.85rem;
        color: #4b5563;
        font-weight: 500;
      }

      .excerpts-sort select {
        padding: 10px 32px 10px 14px;
        border-radius: 999px;
        border: 1px solid rgba(26, 41, 66, 0.15);
        background: #ffffff;
        color: #1a1a1a;
        font-size: 0.85rem;
        font-weight: 500;
        cursor: pointer;
        outline: none;
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 12px center;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      .excerpts-sort select:focus {
        border-color: #1f9bd9;
        box-shadow: 0 0 0 3px rgba(31, 155, 217, 0.12);
      }

      .excerpts-page-size {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .excerpts-page-size label {
        font-size: 0.85rem;
        color: #4b5563;
        font-weight: 500;
      }

      .excerpts-page-size select {
        padding: 10px 32px 10px 14px;
        border-radius: 999px;
        border: 1px solid rgba(26, 41, 66, 0.15);
        background: #ffffff;
        color: #1a1a1a;
        font-size: 0.85rem;
        font-weight: 500;
        cursor: pointer;
        outline: none;
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 12px center;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      .excerpts-page-size select:focus {
        border-color: #1f9bd9;
        box-shadow: 0 0 0 3px rgba(31, 155, 217, 0.12);
      }

      .excerpts-count {
        margin: 0 0 20px;
        font-size: 0.85rem;
        color: #6b7280;
        font-weight: 500;
      }

      /* Documents Grid */
      .documents-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
        gap: 24px;
        margin-bottom: 40px;
      }

      /* Excerpts Pagination */
      .excerpts-pagination {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-top: 0;
        margin-bottom: 80px;
        padding: 8px;
        border-radius: 999px;
        background: #ffffff;
        border: 1px solid rgba(26, 41, 66, 0.08);
        box-shadow:
          0 1px 2px rgba(15, 23, 42, 0.04),
          0 8px 24px rgba(15, 23, 42, 0.08);
        position: relative;
        left: 50%;
        transform: translateX(-50%);
        max-width: 100%;
      }

      .pagination-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 10px 16px;
        border-radius: 999px;
        border: none;
        background: transparent;
        color: #4b5563;
        font-size: 0.85rem;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
        white-space: nowrap;
      }

      .pagination-btn:hover:not(:disabled) {
        background: #e8f4fd;
        color: #1a5fa8;
      }

      .pagination-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }

      .pagination-btn svg {
        width: 16px;
        height: 16px;
      }

      .pagination-pages {
        display: flex;
        align-items: center;
        gap: 4px;
        overflow-x: auto;
        scrollbar-width: none;
        -ms-overflow-style: none;
      }

      .pagination-pages::-webkit-scrollbar {
        display: none;
      }

      .pagination-page {
        min-width: 36px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        border: none;
        background: transparent;
        color: #4b5563;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.2s ease, color 0.2s ease, transform 0.15s ease;
      }

      .pagination-page:hover:not(.active) {
        background: #e8f4fd;
        color: #1a5fa8;
      }

      .pagination-page.active {
        background: linear-gradient(135deg, #1f9bd9, #1a5fa8);
        color: #ffffff;
        box-shadow: 0 4px 12px rgba(31, 155, 217, 0.35);
        transform: scale(1.05);
      }

      .pagination-ellipsis {
        width: 28px;
        height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--muted-text);
        font-size: 0.95rem;
        font-weight: 700;
        letter-spacing: 1px;
        user-select: none;
      }

      .document-card {
        display: flex;
        align-items: stretch;
        gap: 20px;
        padding: 22px 24px;
        border-radius: var(--radius-md);
        border: 1px solid rgba(255, 255, 255, 0.9);
        background: white;
        box-shadow:
          0 1px 2px rgba(15, 23, 42, 0.04),
          0 8px 24px rgba(15, 23, 42, 0.08);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }

      .document-card:hover {
        transform: translateY(-3px);
        box-shadow:
          0 1px 2px rgba(15, 23, 42, 0.04),
          0 12px 32px rgba(15, 23, 42, 0.12);
      }

      .document-preview {
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 64px;
        height: 72px;
        border-radius: var(--radius-md);
        background: linear-gradient(135deg, #e8f4fd, #d0eaf9);
        border: 1px solid rgba(31, 155, 217, 0.2);
        color: var(--accent-text);
        gap: 4px;
      }

      .docx-icon {
        width: 32px;
        height: 32px;
        color: var(--accent-text);
      }

      .document-label {
        font-size: 0.65rem;
        font-weight: 700;
        letter-spacing: 0.8px;
        text-transform: uppercase;
        color: #1a5fa8;
      }

      .document-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 12px;
        background: transparent;
        padding: 0;
      }

      /* Same layout in every card of a row: icon at the top, download button at the bottom */
      .document-card .document-preview { align-self: flex-start; }
      .document-info .download-btn { margin-top: auto; align-self: flex-start; }

      .document-info h3 {
        margin: 0;
        font-size: 0.92rem;
        font-weight: 600;
        color: #1a1a1a;
        line-height: 1.45;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
        min-height: auto;
      }

      .download-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 0.65rem 1.2rem;
        border-radius: 999px;
        background: linear-gradient(135deg, #1f9bd9, #1a5fa8);
        color: #ffffff;
        text-decoration: none;
        font-size: 0.85rem;
        font-weight: 700;
        letter-spacing: 0.5px;
        box-shadow: 0 6px 16px rgba(31, 155, 217, 0.3);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        white-space: nowrap;
        align-self: flex-start;
        width: auto;
        border: none;
      }

      .download-btn:hover {
        color: #ffffff;
        transform: translateY(-2px);
        box-shadow: 0 10px 24px rgba(31, 155, 217, 0.4);
      }

      .download-btn svg {
        width: 16px;
        height: 16px;
      }

      /* Assistance Section */
      .assistance-section {
        background: white;
        padding: 50px 60px;
        border-radius: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 50px;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
      }

      .assistance-content {
        flex: 1;
      }

      .assistance-content h2 {
        font-size: 1.8rem;
        color: #1a1a1a;
        margin-bottom: 15px;
        font-weight: 600;
        letter-spacing: 0.5px;
      }

      .assistance-content p {
        font-size: 1rem;
        color: #666;
        line-height: 1.7;
        margin: 0;
      }

      .contact-btn {
        background: #1a1a1a;
        color: white;
        border: none;
        padding: 16px 40px;
        font-size: 0.85rem;
        font-weight: 600;
        border-radius: 0;
        cursor: pointer;
        white-space: nowrap;
        transition: all 0.3s ease;
        letter-spacing: 1px;
        flex-shrink: 0;
      }

      .contact-btn:hover {
        background: #000;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      }

      /* Footer Section */
      .footer-section {
        background-color: transparent;
      }

      .footer-main {
        background-color: #2c3e50;
        color: #b0b0b0;
        padding: 60px 0 40px;
        position: relative;
      }

      .understanding-section p {
        text-align: left; /* Changed from 'justify' to 'left' */
      }

      .footer-logo-wrapper {
        position: absolute;
        top: -40px;
        left: 50%;
        transform: translateX(-50%);
        background-color: white;
        width: 120px;
        height: 120px;
        display: flex;
        align-items: center;
        justify-content: center;
        clip-path: polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%);
      }

      .footer-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 50px;
        padding-top: 40px;
      }

      .footer-column h3 {
        color: white;
        font-size: 1.1rem;
        font-weight: 600;
        margin-bottom: 20px;
      }

      .footer-column p {
        font-size: 0.9rem;
        line-height: 1.8;
        margin: 5px 0;
        color: #b0b0b0;
      }

      .footer-column ul {
        list-style: none;
        padding: 0;
      }

      .footer-column ul li {
        margin-bottom: 12px;
      }

      .footer-column ul li a {
        color: #b0b0b0;
        text-decoration: none;
        font-size: 0.9rem;
        transition: color 0.3s ease;
      }

      .footer-column ul li a:hover {
        color: var(--accent-text);
      }

      .footer-bottom {
        background-color: #eaf1fa;
        padding: 25px 0;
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
        background-color: #5a7184;
        border-radius: 50%;
        color: white;
        text-decoration: none;
        transition: all 0.3s ease;
      }

      .social-icon:hover {
        background-color: #1f9bd9;
      }

      .social-icon svg {
        width: 16px;
        height: 16px;
      }

      .copyright {
        font-size: 0.85rem;
        color: #555;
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

        .hero-title h1 {
          font-size: 3.5rem;
        }

        .hero-grid {
          gap: 40px;
        }

        .vertical-line {
          height: 160px;
        }

        .schedules-section h2 {
          font-size: 2.2rem;
        }

        .documents-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }

        .metrics-grid {
          grid-template-columns: 1fr;
        }

        .metrics-chart {
          height: 240px;
        }

        .document-preview {
          height: auto;
        }
      }

      /* Tablets (768px - 1023px) - CHANGE TO HORIZONTAL LINE */
      @media (max-width: 1023px) {
        .hero-section {
          padding: 100px 0;
        }

        /* SWITCH TO SINGLE COLUMN + HORIZONTAL LINE */
        .hero-grid {
          grid-template-columns: 1fr;
          gap: 30px;
          text-align: center;
        }

        .hero-title {
          text-align: center;
        }

        .hero-description {
          text-align: center;
        }

        /* HORIZONTAL LINE FOR TABLET/MOBILE */
        .vertical-line {
          width: 150px;
          height: 2px;
          margin: 0 auto;
          background: linear-gradient(
            to right,
            transparent 0%,
            rgba(255, 255, 255, 0.2) 10%,
            rgba(255, 255, 255, 0.5) 30%,
            rgba(255, 255, 255, 0.8) 50%,
            rgba(255, 255, 255, 0.5) 70%,
            rgba(255, 255, 255, 0.2) 90%,
            transparent 100%
          );
        }

        .vertical-line::before {
          top: 50%;
          left: -5px;
          transform: translate(0, -50%);
        }

        .vertical-line::after {
          top: 50%;
          left: auto;
          right: -5px;
          transform: translate(0, -50%);
        }

        .hero-title h1:not(.hearings-roll-hero-title) {
          font-size: 3.2rem;
          letter-spacing: 1.5px;
        }

        .hero-description p {
          font-size: 1rem;
        }

        .content-section {
          padding: 80px 0 60px;
        }

        .understanding-section {
          margin-bottom: 80px;
        }

        .metrics-section {
          margin-bottom: 70px;
        }

        .metrics-section h2 {
          font-size: 2rem;
        }

        .understanding-section h2 {
          font-size: 1.8rem;
        }

        .understanding-section p {
          font-size: 0.95rem;
        }

        .schedules-section {
          margin-bottom: 60px;
        }

        .schedules-section h2 {
          font-size: 2rem;
        }

        .documents-grid {
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 60px;
        }

        .metrics-grid {
          gap: 22px;
          margin-bottom: 60px;
        }

        .document-preview {
          height: auto;
        }

        .assistance-section {
          padding: 45px 50px;
          gap: 40px;
        }

        .assistance-content h2 {
          font-size: 1.6rem;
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

        .hero-section {
          padding: 80px 0;
        }

        .hero-grid {
          gap: 25px;
        }

        .hero-title h1:not(.hearings-roll-hero-title) {
          font-size: 2.5rem;
          letter-spacing: 2px;
        }

        .vertical-line {
          width: 100px;
        }

        .hero-description p {
          font-size: 0.95rem;
          line-height: 1.7;
        }

        .content-section {
          padding: 60px 0 50px;
        }

        .understanding-section {
          margin-bottom: 60px;
        }

        .metrics-section {
          margin-bottom: 60px;
        }

        .metrics-section h2 {
          font-size: 1.8rem;
        }

        .understanding-section h2 {
          font-size: 1.6rem;
          margin-bottom: 20px;
        }

        .understanding-section p {
          font-size: 0.9rem;
          text-align: left;
        }

        .schedules-section {
          margin-bottom: 50px;
        }

        .section-header {
          gap: 20px;
          flex-wrap: wrap;
        }

        .schedules-section h2 {
          font-size: 1.8rem;
        }

        .header-line {
          flex: 0 0 50px;
        }

        .section-subtitle {
          font-size: 0.75rem;
          margin-bottom: 40px;
          text-align: left;
          color: #1a1a1a !important;
        }

        .excerpts-controls {
          flex-direction: column;
          align-items: stretch;
          gap: 16px;
        }

        .excerpts-search {
          max-width: 100%;
        }

        .excerpts-sort {
          justify-content: space-between;
        }

        .excerpts-page-size {
          justify-content: space-between;
        }

        .documents-grid {
          grid-template-columns: 1fr;
          gap: 16px;
          margin-bottom: 30px;
        }

        .excerpts-pagination {
          gap: 4px;
          padding: 6px;
          margin-bottom: 50px;
        }

        .pagination-btn {
          padding: 8px 12px;
          font-size: 0.8rem;
        }

        .pagination-page {
          min-width: 32px;
          height: 32px;
          font-size: 0.85rem;
        }

        .pagination-ellipsis {
          width: 24px;
          height: 32px;
        }

        .metrics-card {
          padding: 20px 18px 14px;
        }

        .metrics-chart {
          height: 220px;
        }

        .document-card {
          padding: 18px 20px;
        }

        .document-preview {
          height: auto;
        }

        .document-info h3 {
          font-size: 0.88rem;
        }

        .download-btn {
          padding: 0.55rem 1rem;
          font-size: 0.8rem;
        }

        .assistance-section {
          flex-direction: column;
          padding: 40px 30px;
          gap: 30px;
          text-align: center;
        }

        .assistance-content h2 {
          font-size: 1.5rem;
        }

        .assistance-content p {
          font-size: 0.95rem;
        }

        .contact-btn {
          width: 100%;
          padding: 14px 30px;
        }

        .footer-logo-wrapper {
          width: 100px;
          height: 100px;
          top: -35px;
        }

        .footer-grid {
          grid-template-columns: 1fr;
          gap: 35px;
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

        .hero-section {
          padding: 60px 0;
        }

        .hero-title h1:not(.hearings-roll-hero-title) {
          font-size: 2rem;
          letter-spacing: 1.5px;
        }

        .vertical-line {
          width: 80px;
        }

        .hero-description p {
          font-size: 0.9rem;
        }

        .content-section {
          padding: 50px 0 40px;
        }

        .understanding-section {
          margin-bottom: 50px;
        }

        .metrics-section {
          margin-bottom: 50px;
        }

        .metrics-section h2 {
          font-size: 1.5rem;
        }

        .understanding-section h2 {
          font-size: 1.4rem;
          margin-bottom: 18px;
        }

        .understanding-section p {
          font-size: 0.85rem;
          line-height: 1.8;
        }

        .schedules-section {
          margin-bottom: 40px;
        }

        .section-header {
          gap: 15px;
        }

        .schedules-section h2 {
          font-size: 1.5rem;
        }

        .header-line {
          flex: 0 0 40px;
        }

        .section-subtitle {
          font-size: 0.7rem;
          letter-spacing: 2px;
          margin-bottom: 35px;
          color: #1a1a1a !important;
        }

        .documents-grid {
          gap: 14px;
          margin-bottom: 40px;
        }

        .metrics-card-header {
          flex-direction: column;
          align-items: flex-start;
        }

        .metrics-note {
          white-space: normal;
        }

        .metrics-chart {
          height: 200px;
        }

        .document-card {
          padding: 16px 18px;
          gap: 16px;
        }

        .document-preview {
          height: auto;
          width: 56px;
        }

        .docx-icon {
          width: 28px;
          height: 28px;
        }

        .document-info h3 {
          font-size: 0.85rem;
        }

        .download-btn {
          padding: 0.5rem 0.9rem;
          font-size: 0.75rem;
        }

        .download-btn svg {
          width: 16px;
          height: 16px;
        }

        .assistance-section {
          padding: 35px 25px;
          gap: 25px;
        }

        .assistance-content h2 {
          font-size: 1.3rem;
        }

        .assistance-content p {
          font-size: 0.9rem;
        }

        .contact-btn {
          padding: 12px 25px;
          font-size: 0.8rem;
        }

        .footer-logo-wrapper {
          width: 90px;
          height: 90px;
          top: -30px;
        }

        .footer-main {
          padding: 50px 0 30px;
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
        .hero-title h1 {
          font-size: 1.8rem;
        }

        .understanding-section h2 {
          font-size: 1.3rem;
        }

        .metrics-section h2 {
          font-size: 1.3rem;
        }

        .schedules-section h2 {
          font-size: 1.3rem;
        }

        .header-line {
          flex: 0 0 30px;
        }

        .document-card {
          padding: 14px 16px;
          gap: 14px;
        }

        .document-preview {
          height: auto;
          width: 52px;
        }

        .docx-icon {
          width: 26px;
          height: 26px;
        }

        .document-info h3 {
          font-size: 0.82rem;
        }

        .download-btn {
          padding: 0.45rem 0.8rem;
          font-size: 0.7rem;
        }

        .assistance-section {
          padding: 30px 20px;
        }

        .assistance-content h2 {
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
          padding: 60px 0;
        }

        .content-section {
          padding: 40px 0 35px;
        }
      }

      /* Reduce Motion for Accessibility */
      @media (prefers-reduced-motion: reduce) {
        .document-card,
        .contact-btn,
        .social-icon,
        .download-btn {
          transition: none;
        }

        .document-card:hover,
        .contact-btn:hover {
          transform: none;
        }

        .document-card:hover .document-preview img {
          transform: none;
        }
      }

      /* Home-style: loader, cursor, tilt, labelPulse, mag, ripple */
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

      /* Dark mode overrides */
      :host-context([data-theme="dark"]) .page-container { background: #1a2332; }
      :host-context([data-theme="dark"]) .content-section { background: #1a2332; }
      :host-context([data-theme="dark"]) .schedules-section h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .section-subtitle { color: #9fb0c3 !important; }
      :host-context([data-theme="dark"]) .no-excerpts-state { background: #243447; border-color: #2d4156; }
      :host-context([data-theme="dark"]) .no-excerpts-state svg { color: #93a4b6; }
      :host-context([data-theme="dark"]) .no-excerpts-state p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .metrics-section h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .metrics-card { background: #243447; border-color: rgba(79,195,247,0.12); box-shadow: 0 12px 26px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .metrics-card-header h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .metrics-note { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .understanding-section h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .understanding-section p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .document-card { background: #243447; box-shadow: 0 2px 8px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .document-card:hover { box-shadow: 0 12px 28px rgba(0,0,0,0.5); }
      :host-context([data-theme="dark"]) .document-preview { background: linear-gradient(135deg, rgba(79,195,247,0.12), rgba(79,195,247,0.06)); border-color: rgba(79,195,247,0.25); color: #4fc3f7; }
      :host-context([data-theme="dark"]) .docx-icon { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .document-label { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .document-info { background: transparent; }
      :host-context([data-theme="dark"]) .label-date { color: #6cb4ff; }
      :host-context([data-theme="dark"]) .pronounce-tag { background: rgba(214, 55, 43, 0.2); color: #f39a92; }
      :host-context([data-theme="dark"]) .document-info h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .download-btn { background: linear-gradient(135deg, #1f9bd9, #1a5fa8); color: #ffffff; border-color: transparent; }
      :host-context([data-theme="dark"]) .download-btn:hover { color: #ffffff; background: linear-gradient(135deg, #4fc3f7, #1f9bd9); }
      :host-context([data-theme="dark"]) .excerpts-search input { background: #243447; border-color: rgba(240,246,252,0.15); color: #e4eaf0; }
      :host-context([data-theme="dark"]) .excerpts-search input::placeholder { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .excerpts-search .search-icon { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .clear-search { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .clear-search:hover { background: rgba(240,246,252,0.08); color: #e4eaf0; }
      :host-context([data-theme="dark"]) .excerpts-sort label { color: #b0c4d4; }
      :host-context([data-theme="dark"]) .excerpts-sort select { background-color: #243447; border-color: rgba(240,246,252,0.15); color: #e4eaf0; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238899aa' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E"); }
      :host-context([data-theme="dark"]) .excerpts-page-size label { color: #b0c4d4; }
      :host-context([data-theme="dark"]) .excerpts-page-size select { background-color: #243447; border-color: rgba(240,246,252,0.15); color: #e4eaf0; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238899aa' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E"); }
      :host-context([data-theme="dark"]) .excerpts-pagination { background: #243447; border-color: rgba(240,246,252,0.1); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .pagination-btn { background: transparent; color: #b0c4d4; }
      :host-context([data-theme="dark"]) .pagination-btn:hover:not(:disabled) { background: rgba(79,195,247,0.12); color: #4fc3f7; }
      :host-context([data-theme="dark"]) .pagination-page { background: transparent; color: #b0c4d4; }
      :host-context([data-theme="dark"]) .pagination-page:hover:not(.active) { background: rgba(79,195,247,0.12); color: #4fc3f7; }
      :host-context([data-theme="dark"]) .pagination-page.active { background: linear-gradient(135deg, #1f9bd9, #4fc3f7); color: #ffffff; box-shadow: 0 4px 12px rgba(31, 155, 217, 0.35); }
      :host-context([data-theme="dark"]) .pagination-ellipsis { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .excerpts-count { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .assistance-section { background: #243447; box-shadow: 0 2px 12px rgba(0,0,0,0.3); }
      :host-context([data-theme="dark"]) .assistance-content h2 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .assistance-content p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .contact-btn { background: #e4eaf0; color: #1a2332; }
      :host-context([data-theme="dark"]) .contact-btn:hover { background: #fff; }
      /* ── Shared button look (variables live in styles.css) ── */
      .download-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        min-height: var(--btn-height); padding: 0 28px; border-radius: var(--btn-radius);
        font-size: var(--btn-font-size); font-weight: var(--btn-font-weight);
        letter-spacing: normal; text-transform: none; text-decoration: none; line-height: 1.2;
        background: var(--btn-primary-bg); background-image: none; color: var(--btn-primary-text);
        border: 1.5px solid var(--btn-primary-bg); box-shadow: none;
      }
      .download-btn:hover {
        background: var(--btn-primary-bg-hover); border-color: var(--btn-primary-bg-hover);
        color: var(--btn-primary-text); box-shadow: 0 8px 20px rgba(15, 90, 133, 0.25);
      }
      :host-context([data-theme="dark"]) .download-btn { background: var(--btn-primary-bg); color: var(--btn-primary-text); border-color: var(--btn-primary-bg); }
      :host-context([data-theme="dark"]) .download-btn:hover { background: var(--btn-primary-bg-hover); border-color: var(--btn-primary-bg-hover); color: var(--btn-primary-text); }
      .download-btn { min-height: var(--btn-height-sm); padding: 0 18px; font-size: 0.875rem; }
      /* ── Shared page banner (variables live in styles.css): same height, title size and left alignment on laptops ── */
      @media (min-width: 992px) {
        .hero-section { height: auto; min-height: var(--banner-min-height); display: flex; align-items: center; }
        .hearings-roll-hero-title { font-size: var(--banner-title-size); text-align: left; }
      }



    `,
  ],
})
export class AudiencesComponent implements OnInit, AfterViewInit {
  @ViewChild('monthlyVolumeChart', { static: true })
  monthlyVolumeChart!: ElementRef<HTMLDivElement>;

  @ViewChild('outcomesChart', { static: true })
  outcomesChart!: ElementRef<HTMLDivElement>;

  readonly roleExcerpts: RoleExcerpt[] = ROLE_EXCERPTS;
  searchQuery = signal('');
  sortOrder = signal<'newest' | 'oldest' | 'az' | 'za'>('newest');
  currentPage = signal(1);
  // Multiples of 12 fill every row whether the grid shows 1, 2, 3 or 4 columns.
  pageSize = signal(12);
  protected readonly pageSizeOptions = [12, 24, 36, 48];

  constructor() {
    effect(() => {
      // Reset to first page when search, sort, or page size changes
      this.searchQuery();
      this.sortOrder();
      this.pageSize();
      this.currentPage.set(1);
    });
  }

  protected readonly filteredRoleExcerpts = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    let filtered = query
      ? this.roleExcerpts.filter((excerpt) =>
          excerpt.title.toLowerCase().includes(query) ||
          excerpt.fileName.toLowerCase().includes(query) ||
          excerpt.date.toLowerCase().includes(query) ||
          this.hearingDate(excerpt.date).toLowerCase().includes(query)
        )
      : [...this.roleExcerpts];

    switch (this.sortOrder()) {
      case 'az':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'za':
        filtered.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'oldest':
        filtered.sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
        break;
      case 'newest':
      default:
        filtered.sort((a, b) => (b.date || '0000').localeCompare(a.date || '0000'));
        break;
    }

    return filtered;
  });

  protected readonly totalPages = computed(() =>
    Math.ceil(this.filteredRoleExcerpts().length / this.pageSize()) || 1
  );

  protected readonly paginatedRoleExcerpts = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredRoleExcerpts().slice(start, start + this.pageSize());
  });

  protected readonly pageItems = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const siblingCount = 1;
    const items: Array<{ type: 'page'; value: number } | { type: 'ellipsis' }> = [];

    const addPage = (page: number) => items.push({ type: 'page', value: page });
    const addEllipsis = () => {
      if (items.length === 0 || items[items.length - 1].type !== 'ellipsis') {
        items.push({ type: 'ellipsis' });
      }
    };

    for (let page = 1; page <= total; page++) {
      const isFirst = page === 1;
      const isLast = page === total;
      const isCurrent = page === current;
      const isSibling = page >= current - siblingCount && page <= current + siblingCount;

      if (isFirst || isLast || isCurrent || isSibling) {
        addPage(page);
      } else if (
        (page === 2 && current > siblingCount + 3) ||
        (page === total - 1 && current < total - siblingCount - 2)
      ) {
        // Skip pages that will be replaced by ellipsis near first/last
      } else if (
        page < current - siblingCount &&
        page > 1 &&
        (items.length === 0 || items[items.length - 1].type === 'page')
      ) {
        addEllipsis();
      } else if (
        page > current + siblingCount &&
        page < total &&
        (items.length === 0 || items[items.length - 1].type === 'page')
      ) {
        addEllipsis();
      }
    }

    return items;
  });

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  previousPage(): void {
    this.goToPage(this.currentPage() - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }

  trackByIndex(index: number): number {
    return index;
  }

  private readonly i18n = inject(I18nService);

  /** Formats a YYYY-MM-DD hearing date in the visitor's language (French when the browser has no names for it). */
  hearingDate(iso: string): string {
    if (!iso) return '';
    const lang = this.i18n.activeLang();
    const locale = lang === 'ts' || lang === 'kg' || lang === 'ln' ? 'fr' : lang;
    const [y, m, d] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(
      new Date(y, m - 1, d),
    );
  }

  private readonly destroyRef = inject(DestroyRef);
  private chartInstances: Highcharts.Chart[] = [];
  private resizeObserver?: ResizeObserver;
  private themeObserver?: MutationObserver;
  private readonly handleVisibilityChange = () => {
    if (!document.hidden) {
      this.reflowCharts();
    }
  };

  private isDarkMode(): boolean {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  ngOnInit() {}

  ngAfterViewInit() {
    this.renderAudienceCharts();
    this.setupChartObservers([this.monthlyVolumeChart, this.outcomesChart]);

    // Watch for theme changes to re-render charts
    this.themeObserver = new MutationObserver(() => {
      this.chartInstances.forEach((c) => c.destroy());
      this.chartInstances = [];
      this.renderAudienceCharts();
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

  private renderAudienceCharts() {
    const dark = this.isDarkMode();
    const axisLabelStyle = {
      color: dark ? '#a0b0c0' : '#1F9BD9',
      fontSize: '11px',
    };
    const gridLineColor = dark ? 'rgba(255,255,255,0.08)' : 'rgba(26, 41, 66, 0.08)';
    const lineColor = dark ? 'rgba(255,255,255,0.12)' : 'rgba(26, 41, 66, 0.12)';
    const legendColor = dark ? '#e4eaf0' : '#1a1a1a';

    const months = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];

    const volumeOptions: Highcharts.Options = {
      chart: {
        type: 'column',
        backgroundColor: 'transparent',
        height: 260,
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
          type: 'column',
          name: 'Hearings',
          data: [120, 135, 150, 142, 168, 176],
          color: '#1F9BD9',
          borderRadius: 4,
        },
      ],
    };

    const outcomesOptions: Highcharts.Options = {
      chart: {
        type: 'area',
        backgroundColor: 'transparent',
        height: 260,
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
        backgroundColor: dark ? '#243447' : '#1a1a1a',
        style: { color: '#ffffff' },
        borderColor: dark ? '#2d4156' : '#1a1a1a',
        shared: true,
      },
      plotOptions: {
        area: {
          stacking: 'normal',
          marker: { radius: 3 },
        },
      },
      series: [
        {
          type: 'area',
          name: 'Decisions rendered',
          data: [54, 61, 70, 66, 78, 82],
          color: dark ? 'rgba(79, 195, 247, 0.7)' : 'rgba(26, 41, 66, 0.7)',
        },
        {
          type: 'area',
          name: 'Adjourned',
          data: [36, 38, 42, 40, 45, 47],
          color: 'rgba(31, 155, 217, 0.7)',
        },
        {
          type: 'area',
          name: 'Dismissed',
          data: [22, 24, 26, 24, 28, 29],
          color: 'rgba(90, 113, 132, 0.7)',
        },
      ],
    };

    this.chartInstances = [
      Highcharts.chart(this.monthlyVolumeChart.nativeElement, volumeOptions),
      Highcharts.chart(this.outcomesChart.nativeElement, outcomesOptions),
    ];
  }
}
