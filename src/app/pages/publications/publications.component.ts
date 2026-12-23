import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FooterComponent } from '../../components/footer/footer.component';
import { I18nPipe } from '../../i18n/i18n.pipe';
import { DECISIONS } from './decisions.data';

import { DocIconComponent } from '../../components/doc-icon/doc-icon.component';
import { EmptyGlassComponent } from '../../components/empty-glass/empty-glass.component';
@Component({
  selector: 'app-publications',
  standalone: true,
  imports: [DocIconComponent, EmptyGlassComponent, CommonModule, I18nPipe, FooterComponent],
  template: `
    <div class="page-container">
      <section class="hero-section">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-left">
              <h1>{{ 'header.nav.publications' | i18n }}</h1>
            </div>
            <div class="vertical-divider"></div>
            <div class="hero-right">
              <p>{{ 'publications.heroBody' | i18n }}</p>
            </div>
          </div>
        </div>
      </section>

      <section class="publications-section">
        <div class="container">
          <div class="publications-tabs" role="tablist" [attr.aria-label]="'publications.tabs.label' | i18n">
            <button
              type="button"
              class="publications-tab"
              role="tab"
              [class.active]="activeTab() === 'publications'"
              [attr.aria-selected]="activeTab() === 'publications'"
              (click)="activeTab.set('publications')"
            >
              {{ 'publications.tabs.publications' | i18n }}
            </button>
            <button
              type="button"
              class="publications-tab"
              role="tab"
              [class.active]="activeTab() === 'decisions'"
              [attr.aria-selected]="activeTab() === 'decisions'"
              (click)="activeTab.set('decisions')"
            >
              {{ 'publications.tabs.decisions' | i18n }}
            </button>
          </div>

          @if (activeTab() === 'publications') {
            <article class="publication-card">
            <div class="pub-icon-col">
              <div class="pub-doc-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
              </div>
            </div>
            <div class="publication-copy">
              <p class="publication-kicker">{{ 'header.nav.publications' | i18n }}</p>
              <h2 class="publication-title">{{ publication.title }}</h2>
              <div class="publication-badges">
                <span class="badge badge-pdf">PDF</span>
                <span class="badge badge-official">{{ 'publications.officialGazette' | i18n }}</span>
              </div>
            </div>
            <a
              class="download-button"
              [href]="publication.href"
              [attr.download]="publication.fileName"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 3v12"></path>
                <path d="M7 10l5 5 5-5"></path>
                <path d="M5 21h14"></path>
              </svg>
              <span>{{ 'publications.download' | i18n }}</span>
            </a>
          </article>
          }

          @if (activeTab() === 'decisions') {
            @if (decisions.length > 0) {
              <div class="decisions-controls">
                <div class="decisions-search" [class.typing-a]="searchQuery().length % 2 === 1" [class.typing-b]="searchQuery().length > 0 && searchQuery().length % 2 === 0">
                  <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="search"
                    [attr.placeholder]="'publications.decisions.searchPlaceholder' | i18n"
                    [value]="searchQuery()"
                    (input)="searchQuery.set($any($event.target).value)"
                    [attr.aria-label]="'publications.decisions.searchLabel' | i18n"
                  />
                  @if (searchQuery()) {
                    <button
                      type="button"
                      class="clear-search"
                      (click)="searchQuery.set('')"
                      [attr.aria-label]="'publications.decisions.clearSearch' | i18n"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <line x1="6" y1="6" x2="18" y2="18" pathLength="1" />
                        <line x1="18" y1="6" x2="6" y2="18" pathLength="1" />
                      </svg>
                    </button>
                  }
                </div>

                <div class="decisions-sort">
                  <label for="decisions-sort">{{ 'publications.decisions.sortLabel' | i18n }}</label>
                  <select
                    id="decisions-sort"
                    [value]="sortOrder()"
                    (change)="sortOrder.set($any($event.target).value)"
                    [attr.aria-label]="'publications.decisions.sortLabel' | i18n"
                  >
                    <option value="newest">{{ 'publications.decisions.sort.newest' | i18n }}</option>
                    <option value="oldest">{{ 'publications.decisions.sort.oldest' | i18n }}</option>
                    <option value="az">{{ 'publications.decisions.sort.az' | i18n }}</option>
                    <option value="za">{{ 'publications.decisions.sort.za' | i18n }}</option>
                  </select>
                </div>

                <div class="decisions-page-size">
                  <label for="decisions-page-size">{{ 'publications.decisions.pageSizeLabel' | i18n }}</label>
                  <select
                    id="decisions-page-size"
                    [value]="pageSize()"
                    (change)="pageSize.set(+$any($event.target).value)"
                    [attr.aria-label]="'publications.decisions.pageSizeLabel' | i18n"
                  >
                    @for (size of pageSizeOptions; track size) {
                      <option [value]="size">{{ size }}</option>
                    }
                  </select>
                </div>
              </div>

              <p class="decisions-count" aria-live="polite">
                {{ filteredDecisions().length }} {{ 'publications.decisions.results' | i18n }}
              </p>

              @if (filteredDecisions().length === 0) {
                <!-- A search with no match: the count above already announces "0". -->
                <div class="decisions-empty decisions-nomatch">
                  <app-empty-glass />
                  <h3>{{ 'header.search.noResults' | i18n }}</h3>
                  <p class="nomatch-query">« {{ searchQuery() }} »</p>
                  <button type="button" class="nomatch-clear" (click)="searchQuery.set('')">
                    {{ 'publications.decisions.clearSearch' | i18n }}
                  </button>
                </div>
              }

              <div class="decisions-grid">
                @for (decision of paginatedDecisions(); track decision.fileName) {
                  <article class="decision-card">
                    <div class="decision-preview">
                      <app-doc-icon class="docx-icon" />
                      <span class="decision-label">{{ decision.label }}</span>
                    </div>
                    <div class="decision-info">
                      <h3>{{ decision.title }}</h3>
                      <a
                        class="download-btn"
                        [href]="decision.href"
                        [attr.download]="decision.fileName"
                        target="_blank"
                        rel="noopener noreferrer"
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
                }
              </div>

              @if (totalPages() > 1) {
                <nav class="decisions-pagination" aria-label="Pagination des décisions">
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
                    @for (item of pageItems(); track $index) {
                      @if (item.type === 'ellipsis') {
                        <span class="pagination-ellipsis" aria-hidden="true">...</span>
                      } @else {
                        <button
                          type="button"
                          class="pagination-page"
                          [class.active]="currentPage() === item.value"
                          (click)="goToPage(item.value)"
                          [attr.aria-label]="'publications.decisions.pagination.page' | i18n: { page: item.value }"
                          [attr.aria-current]="currentPage() === item.value ? 'page' : null"
                        >
                          {{ item.value }}
                        </button>
                      }
                    }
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
              }
            } @else {
              <div class="decisions-empty" role="status" aria-live="polite">
                <app-empty-glass />
                <h3>{{ 'publications.decisions.empty.title' | i18n }}</h3>
                <p>{{ 'publications.decisions.empty.body' | i18n }}</p>
              </div>
            }
          }
        </div>
      </section>

      <app-footer></app-footer>
    </div>
  `,
  styles: [
    `
      * {
        box-sizing: border-box;
      }

      .page-container {
        min-height: 100vh;
        background: #ffffff;
      }

      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 0 20px;
      }

      .hero-section {
        background:
          var(--banner-overlay),
          url('https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1920&h=600&fit=crop&auto=format&q=60') center/cover;
        color: #ffffff;
        padding: 120px 0;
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
      }

      .vertical-divider {
        width: 2px;
        height: 140px;
        background: rgba(255, 255, 255, 0.7);
      }

      .hero-right p {
        margin: 0;
        font-size: 1.05rem;
        line-height: 1.8;
        opacity: 0.95;
      }

      .publications-section {
        padding: 72px 0 96px;
        background: linear-gradient(180deg, #f0f4f8 0%, #e8eef5 100%);
      }

      /* Tabs */
      .publications-tabs {
        display: flex;
        justify-content: flex-start;
        gap: 12px;
        margin-bottom: 40px;
        border-bottom: 2px solid rgba(26, 41, 66, 0.1);
        padding-bottom: 0;
      }

      .publications-tab {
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

      .publications-tab::after {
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

      .publications-tab:hover {
        color: #1a2942;
      }

      .publications-tab.active {
        color: var(--accent-text);
      }

      .publications-tab.active::after {
        transform: scaleX(1);
      }

      .publication-card {
        display: flex;
        align-items: center;
        gap: 28px;
        padding: 28px 32px;
        border-radius: var(--radius-lg);
        border: 1px solid rgba(255, 255, 255, 0.9);
        background: #ffffff;
        box-shadow:
          0 1px 2px rgba(15, 23, 42, 0.04),
          0 8px 24px rgba(15, 23, 42, 0.08),
          0 24px 48px rgba(15, 23, 42, 0.06);
        position: relative;
        overflow: hidden;
      }

      .publication-card::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 5px;
        background: linear-gradient(180deg, #1f9bd9, #1a5fa8);
        border-radius: var(--radius-lg) 0 0 var(--radius-lg);
      }

      .pub-icon-col {
        flex-shrink: 0;
      }

      .pub-doc-icon {
        width: 56px;
        height: 56px;
        border-radius: var(--radius-md);
        background: linear-gradient(135deg, #e8f4fd, #d0eaf9);
        border: 1px solid rgba(31, 155, 217, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--accent-text);
      }

      .pub-doc-icon svg {
        width: 26px;
        height: 26px;
      }

      .publication-copy {
        flex: 1;
        min-width: 0;
      }

      .publication-kicker {
        margin: 0 0 8px;
        color: var(--accent-text);
        font-size: 0.72rem;
        font-weight: 700;
        letter-spacing: 2.5px;
        text-transform: uppercase;
      }

      .publication-title {
        margin: 0 0 12px;
        color: #0f172a;
        font-size: 1.05rem;
        font-weight: 600;
        line-height: 1.5;
      }

      .publication-badges {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }

      .badge {
        display: inline-flex;
        align-items: center;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.8px;
        text-transform: uppercase;
      }

      .badge-pdf {
        background: rgba(239, 68, 68, 0.1);
        color: #dc2626;
        border: 1px solid rgba(239, 68, 68, 0.2);
      }

      .badge-official {
        background: rgba(31, 155, 217, 0.08);
        color: #1a5fa8;
        border: 1px solid rgba(31, 155, 217, 0.2);
      }

      .download-button {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 0.85rem 1.6rem;
        border-radius: 999px;
        background: linear-gradient(135deg, #1f9bd9, #1a5fa8);
        color: #ffffff;
        text-decoration: none;
        font-size: 0.9rem;
        font-weight: 700;
        letter-spacing: 0.5px;
        box-shadow: 0 8px 20px rgba(31, 155, 217, 0.35);
        flex-shrink: 0;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        white-space: nowrap;
      }

      .download-button svg {
        width: 18px;
        height: 18px;
      }

      .download-button:hover {
        color: #ffffff;
        transform: translateY(-2px);
        box-shadow: 0 12px 28px rgba(31, 155, 217, 0.45);
      }

      .decisions-empty {
        text-align: center;
        padding: 48px 24px;
        border: 1px solid rgba(26, 41, 66, 0.12);
        border-radius: var(--radius-lg);
        background: #ffffff;
        box-shadow:
          0 1px 2px rgba(15, 23, 42, 0.04),
          0 8px 24px rgba(15, 23, 42, 0.08),
          0 24px 48px rgba(15, 23, 42, 0.06);
      }

      .decisions-empty h3 {
        margin: 0 0 10px 0;
        font-size: 1.1rem;
        font-weight: 600;
        color: #1a1a1a;
        letter-spacing: 0.5px;
      }

      .decisions-empty p {
        margin: 0;
        font-size: 0.9rem;
        color: #666;
        line-height: 1.6;
      }

      .nomatch-query {
        font-weight: 600;
        color: #1a2942;
        word-break: break-word;
      }

      .nomatch-clear {
        margin-top: 18px;
        padding: 9px 18px;
        border: 1px solid rgba(20, 111, 163, 0.35);
        border-radius: 999px;
        background: transparent;
        color: #146fa3;
        font: inherit;
        font-size: 0.9rem;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.2s ease, border-color 0.2s ease;
      }

      .nomatch-clear:hover {
        background: rgba(20, 111, 163, 0.08);
        border-color: #146fa3;
      }

      .nomatch-clear:focus-visible {
        outline: 2px solid #1f9bd9;
        outline-offset: 2px;
      }

      /* Decisions Controls */
      .decisions-controls {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        margin-bottom: 20px;
        flex-wrap: wrap;
      }

      .decisions-search {
        position: relative;
        flex: 1;
        min-width: 260px;
        max-width: 480px;
      }

      .decisions-search .search-icon {
        position: absolute;
        left: 16px;
        top: 50%;
        transform: translateY(-50%);
        width: 18px;
        height: 18px;
        color: #6b7280;
        pointer-events: none;
      }

      .decisions-search input {
        width: 100%;
        padding: 12px 42px;
        border-radius: 999px;
        border: 1px solid rgba(26, 41, 66, 0.15);
        background: #ffffff;
        color: #0f172a;
        font-size: 0.95rem;
        outline: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      .decisions-search input:focus {
        border-color: #1f9bd9;
        box-shadow: 0 0 0 3px rgba(31, 155, 217, 0.12);
      }

      .decisions-search input::placeholder {
        color: #9ca3af;
      }

      .clear-search {
        position: absolute;
        right: 8px;
        top: 50%;
        transform: translateY(-50%);
        background: transparent;
        border: none;
        padding: 6px;
        cursor: pointer;
        color: #6b7280;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: background 0.2s ease, color 0.2s ease;
      }

      .clear-search svg {
        width: 16px;
        height: 16px;
      }

      /* Only our own clear button, not the browser's built-in one as well */
      .decisions-search input::-webkit-search-cancel-button {
        -webkit-appearance: none;
        appearance: none;
        display: none;
      }

      /* Search: the glass tilts on focus and wiggles with each keystroke; the clear button draws in */
      .decisions-search .search-icon {
        transform-origin: 45% 45%;
      }

      .decisions-search:focus-within .search-icon {
        color: var(--accent-text);
      }

      .clear-search svg line {
        stroke-dasharray: 1;
        stroke-dashoffset: 0;
      }

      @media (prefers-reduced-motion: no-preference) {
        .decisions-search .search-icon {
          transition: rotate 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), scale 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.2s ease;
        }

        .decisions-search:focus-within .search-icon {
          rotate: -14deg;
          scale: 1.06;
        }

        .decisions-search.typing-a:focus-within .search-icon {
          animation: searchWiggleA 0.4s ease;
        }

        .decisions-search.typing-b:focus-within .search-icon {
          animation: searchWiggleB 0.4s ease;
        }

        .clear-search {
          animation: clearPop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        }

        .clear-search svg {
          transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .clear-search:hover svg,
        .clear-search:focus-visible svg {
          transform: rotate(90deg);
        }

        .clear-search svg line {
          animation: clearDraw 0.22s cubic-bezier(0.65, 0, 0.35, 1) both;
        }

        .clear-search svg line:nth-child(1) {
          animation-delay: 0.08s;
        }

        .clear-search svg line:nth-child(2) {
          animation-delay: 0.2s;
        }
      }

      /* Two identical wiggles: switching between them on each keystroke replays it */
      @keyframes searchWiggleA {
        0% { rotate: -14deg; scale: 1.06; }
        35% { rotate: -24deg; scale: 1.12; }
        70% { rotate: -8deg; scale: 1.06; }
        100% { rotate: -14deg; scale: 1.06; }
      }

      @keyframes searchWiggleB {
        0% { rotate: -14deg; scale: 1.06; }
        35% { rotate: -24deg; scale: 1.12; }
        70% { rotate: -8deg; scale: 1.06; }
        100% { rotate: -14deg; scale: 1.06; }
      }

      @keyframes clearPop {
        from { opacity: 0; scale: 0.5; }
        to { opacity: 1; scale: 1; }
      }

      @keyframes clearDraw {
        from { stroke-dashoffset: 1; }
        to { stroke-dashoffset: 0; }
      }

      .clear-search:hover {
        background: rgba(26, 41, 66, 0.08);
        color: #1a2942;
      }

      .decisions-sort {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .decisions-sort label {
        font-size: 0.9rem;
        font-weight: 600;
        color: #4b5563;
        white-space: nowrap;
      }

      .decisions-sort select {
        padding: 10px 36px 10px 14px;
        border-radius: 999px;
        border: 1px solid rgba(26, 41, 66, 0.15);
        background: #ffffff;
        color: #0f172a;
        font-size: 0.9rem;
        font-weight: 500;
        cursor: pointer;
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 12px center;
        outline: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      .decisions-sort select:focus {
        border-color: #1f9bd9;
        box-shadow: 0 0 0 3px rgba(31, 155, 217, 0.12);
      }

      .decisions-page-size {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .decisions-page-size label {
        font-size: 0.9rem;
        font-weight: 600;
        color: #4b5563;
        white-space: nowrap;
      }

      .decisions-page-size select {
        padding: 10px 36px 10px 14px;
        border-radius: 999px;
        border: 1px solid rgba(26, 41, 66, 0.15);
        background: #ffffff;
        color: #0f172a;
        font-size: 0.9rem;
        font-weight: 500;
        cursor: pointer;
        appearance: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
        background-repeat: no-repeat;
        background-position: right 12px center;
        outline: none;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
      }

      .decisions-page-size select:focus {
        border-color: #1f9bd9;
        box-shadow: 0 0 0 3px rgba(31, 155, 217, 0.12);
      }

      .decisions-count {
        margin: 0 0 20px;
        font-size: 0.9rem;
        color: #6b7280;
        font-weight: 500;
      }

      /* Decisions Grid */
      .decisions-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
        gap: 24px;
      }

      .decision-card {
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 22px 24px;
        border-radius: var(--radius-md);
        border: 1px solid rgba(255, 255, 255, 0.9);
        background: #ffffff;
        box-shadow:
          0 1px 2px rgba(15, 23, 42, 0.04),
          0 8px 24px rgba(15, 23, 42, 0.08);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }

      .decision-card:hover {
        transform: translateY(-3px);
        box-shadow:
          0 1px 2px rgba(15, 23, 42, 0.04),
          0 12px 32px rgba(15, 23, 42, 0.12);
      }

      .decision-preview {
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

      .decision-preview .docx-icon {
        width: 32px;
        height: 32px;
      }

      .decision-label {
        font-size: 0.65rem;
        font-weight: 700;
        letter-spacing: 0.8px;
        text-transform: uppercase;
        color: #1a5fa8;
      }

      .decision-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .decision-info h3 {
        margin: 0;
        font-size: 0.92rem;
        font-weight: 600;
        color: #0f172a;
        line-height: 1.45;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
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
      }

      .download-btn svg {
        width: 16px;
        height: 16px;
      }

      .download-btn:hover {
        color: #ffffff;
        transform: translateY(-2px);
        box-shadow: 0 10px 24px rgba(31, 155, 217, 0.4);
      }

      /* Decisions Pagination */
      .decisions-pagination {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-top: 40px;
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
        color: #9ca3af;
        font-size: 0.95rem;
        font-weight: 700;
        letter-spacing: 1px;
        user-select: none;
      }

      @media (max-width: 900px) {
        .hero-grid {
          grid-template-columns: 1fr;
          gap: 28px;
          text-align: center;
        }

        .vertical-divider {
          width: 140px;
          height: 2px;
          margin: 0 auto;
        }

        .publication-card {
          flex-direction: column;
          align-items: flex-start;
          padding: 28px 24px 24px;
        }

        .publication-card::before {
          width: 100%;
          height: 5px;
          top: 0;
          left: 0;
          right: 0;
          bottom: auto;
          border-radius: var(--radius-lg) var(--radius-lg) 0 0;
        }

        .download-button {
          width: 100%;
          justify-content: center;
        }

        .publications-tabs {
          gap: 8px;
        }

        .publications-tab {
          padding: 12px 18px;
          font-size: 0.9rem;
        }

        .decisions-controls {
          flex-direction: column;
          align-items: stretch;
        }

        .decisions-search {
          max-width: 100%;
        }

        .decisions-sort {
          justify-content: space-between;
        }

        .decisions-page-size {
          justify-content: space-between;
        }

        .decisions-grid {
          grid-template-columns: 1fr;
          gap: 16px;
        }

        .decision-card {
          padding: 18px 20px;
        }

        .decision-info h3 {
          font-size: 0.88rem;
        }

        .decisions-pagination {
          gap: 4px;
          padding: 6px;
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
      }

      /* ── Dark Mode ── */
      :host-context([data-theme="dark"]) .page-container { background: #1a2332; }
      :host-context([data-theme="dark"]) .publications-section { background: linear-gradient(180deg, #243447, #2a3d52); }
      :host-context([data-theme="dark"]) .publication-card { background: #243447; border-color: rgba(79, 195, 247,0.1); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .publication-title { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .publication-kicker { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .pub-doc-icon { background: linear-gradient(135deg, rgba(79,195,247,0.12), rgba(79,195,247,0.06)); border-color: rgba(79,195,247,0.25); color: #4fc3f7; }
      :host-context([data-theme="dark"]) .badge-pdf { background: rgba(248,81,73,0.1); color: #ff7b72; border-color: rgba(248,81,73,0.2); }
      :host-context([data-theme="dark"]) .badge-official { background: rgba(79,195,247,0.08); color: #4fc3f7; border-color: rgba(79,195,247,0.2); }
      :host-context([data-theme="dark"]) .publications-tab { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .publications-tab:hover { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .publications-tab.active { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .publications-tabs { border-bottom-color: rgba(240,246,252,0.1); }
      :host-context([data-theme="dark"]) .decisions-empty { background: #243447; border-color: rgba(240,246,252,0.1); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .decisions-empty h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .decisions-empty p { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .decisions-empty .nomatch-query { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .nomatch-clear { color: #4fc3f7; border-color: rgba(79,195,247,0.4); }
      :host-context([data-theme="dark"]) .nomatch-clear:hover { background: rgba(79,195,247,0.1); border-color: #4fc3f7; }
      :host-context([data-theme="dark"]) .decision-card { background: #243447; border-color: rgba(79, 195, 247, 0.1); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .decision-card:hover { box-shadow: 0 12px 32px rgba(0,0,0,0.5); }
      :host-context([data-theme="dark"]) .decision-info h3 { color: #e4eaf0; }
      :host-context([data-theme="dark"]) .decision-preview { background: linear-gradient(135deg, rgba(79,195,247,0.12), rgba(79,195,247,0.06)); border-color: rgba(79,195,247,0.25); color: #4fc3f7; }
      :host-context([data-theme="dark"]) .decision-label { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .decisions-search input { background: #243447; border-color: rgba(240,246,252,0.15); color: #e4eaf0; }
      :host-context([data-theme="dark"]) .decisions-search input::placeholder { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .decisions-search .search-icon { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .decisions-search:focus-within .search-icon { color: #4fc3f7; }
      :host-context([data-theme="dark"]) .clear-search { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .clear-search:hover { background: rgba(240,246,252,0.08); color: #e4eaf0; }
      :host-context([data-theme="dark"]) .decisions-sort label { color: #b0c4d4; }
      :host-context([data-theme="dark"]) .decisions-sort select { background: #243447; border-color: rgba(240,246,252,0.15); color: #e4eaf0; }
      :host-context([data-theme="dark"]) .decisions-page-size label { color: #b0c4d4; }
      :host-context([data-theme="dark"]) .decisions-page-size select { background: #243447; border-color: rgba(240,246,252,0.15); color: #e4eaf0; }
      :host-context([data-theme="dark"]) .decisions-count { color: #9fb0c3; }
      :host-context([data-theme="dark"]) .decisions-pagination { background: #243447; border-color: rgba(240,246,252,0.1); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
      :host-context([data-theme="dark"]) .pagination-btn { background: transparent; color: #b0c4d4; }
      :host-context([data-theme="dark"]) .pagination-btn:hover:not(:disabled) { background: rgba(79,195,247,0.12); color: #4fc3f7; }
      :host-context([data-theme="dark"]) .pagination-page { background: transparent; color: #b0c4d4; }
      :host-context([data-theme="dark"]) .pagination-page:hover:not(.active) { background: rgba(79,195,247,0.12); color: #4fc3f7; }
      :host-context([data-theme="dark"]) .pagination-page.active { background: linear-gradient(135deg, #1f9bd9, #4fc3f7); color: #ffffff; box-shadow: 0 4px 12px rgba(31, 155, 217, 0.35); }
      :host-context([data-theme="dark"]) .pagination-ellipsis { color: #9fb0c3; }
      /* ── Shared button look (variables live in styles.css) ── */
      .download-button {
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        min-height: var(--btn-height); padding: 0 28px; border-radius: var(--btn-radius);
        font-size: var(--btn-font-size); font-weight: var(--btn-font-weight);
        letter-spacing: normal; text-transform: none; text-decoration: none; line-height: 1.2;
        background: var(--btn-primary-bg); background-image: none; color: var(--btn-primary-text);
        border: 1.5px solid var(--btn-primary-bg); box-shadow: none;
      }
      .download-button:hover {
        background: var(--btn-primary-bg-hover); border-color: var(--btn-primary-bg-hover);
        color: var(--btn-primary-text); box-shadow: 0 8px 20px rgba(15, 90, 133, 0.25);
      }
      :host-context([data-theme="dark"]) .download-button { background: var(--btn-primary-bg); color: var(--btn-primary-text); border-color: var(--btn-primary-bg); }
      :host-context([data-theme="dark"]) .download-button:hover { background: var(--btn-primary-bg-hover); border-color: var(--btn-primary-bg-hover); color: var(--btn-primary-text); }
      .download-button { min-height: var(--btn-height-sm); padding: 0 18px; font-size: 0.875rem; }
      /* ── Shared page banner (variables live in styles.css): same height, title size and left alignment on laptops ── */
      @media (min-width: 992px) {
        .hero-section { height: auto; min-height: var(--banner-min-height); display: flex; align-items: center; }
        .hero-section h1 { font-size: var(--banner-title-size); text-align: left; }
      }
      /* ── Shared section titles and spacing (variables live in styles.css) ── */
      .publications-section {
        padding-top: var(--section-space);
        padding-bottom: var(--section-space);
      }

      /* ── Shared card look (variables live in styles.css) ── */
      .decision-card, .publication-card { border-radius: var(--card-radius) !important; border: var(--card-border); box-shadow: var(--card-shadow); }
      .decision-card, .publication-card { padding: var(--card-padding); }
      .decision-card, .publication-card { transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease; }
      .decision-card:hover, .publication-card:hover { box-shadow: var(--card-shadow-hover); }
      @media (hover: hover) and (prefers-reduced-motion: no-preference) {
        .decision-card:hover, .publication-card:hover { transform: translateY(var(--card-lift)); }
      }




    `,
  ],
})
export class PublicationsComponent {
  activeTab = signal<'publications' | 'decisions'>('publications');
  protected readonly decisions = DECISIONS;
  searchQuery = signal('');
  sortOrder = signal<'newest' | 'oldest' | 'az' | 'za'>('newest');
  currentPage = signal(1);
  pageSize = signal(10);
  protected readonly pageSizeOptions = [10, 20, 30, 40, 50];

  constructor() {
    // ?tab=decisions or ?tab=publications opens that tab (used by the footer links).
    inject(ActivatedRoute).queryParamMap.subscribe((params) => {
      const tab = params.get('tab');
      if (tab === 'publications' || tab === 'decisions') this.activeTab.set(tab);
    });
    effect(() => {
      // Reset to first page when search, sort, or page size changes
      this.searchQuery();
      this.sortOrder();
      this.pageSize();
      this.currentPage.set(1);
    });
  }

  protected readonly filteredDecisions = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    let filtered = query
      ? this.decisions.filter((d) => d.title.toLowerCase().includes(query) || d.fileName.toLowerCase().includes(query))
      : [...this.decisions];

    switch (this.sortOrder()) {
      case 'az':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'za':
        filtered.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case 'oldest':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'newest':
      default:
        filtered.sort((a, b) => b.title.localeCompare(a.title));
        break;
    }

    return filtered;
  });

  protected readonly totalPages = computed(() =>
    Math.ceil(this.filteredDecisions().length / this.pageSize()) || 1
  );

  protected readonly paginatedDecisions = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredDecisions().slice(start, start + this.pageSize());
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

  protected readonly publication = {
    title: 'J.O. n° spécial du 26 février 2026 - RITE.097',
    fileName: 'J.O. n° spécial du 26 février 2026_RITE.097 (1).pdf',
    // Kept out of /publications so the file folder never clashes with the page address.
    href: '/files/publications/jo-special-26-fevrier-2026-rite-097.pdf',
  };
}
