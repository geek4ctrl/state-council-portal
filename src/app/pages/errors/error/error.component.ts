import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { I18nPipe } from '../../../i18n/i18n.pipe';
import { FooterComponent } from '../../../components/footer/footer.component';
import { ErrorGlobeComponent } from '../error-globe.component';

@Component({
  selector: 'app-error-page',
  imports: [CommonModule, RouterLink, I18nPipe, FooterComponent, ErrorGlobeComponent],
  template: `
    <div class="page-container">
      <main class="error-page">
        <section class="error-card glass-card">
          <app-error-globe variant="badge" aria-hidden="true"></app-error-globe>
          <p class="error-code">{{ 'errors.generic.code' | i18n }}</p>
          <h1 class="error-title">{{ 'errors.generic.title' | i18n }}</h1>
          <p class="error-message">{{ 'errors.generic.message' | i18n }}</p>
          <div class="error-actions">
            <a routerLink="/" class="primary-btn">{{ 'errors.generic.primary' | i18n }}</a>
            <a routerLink="/news" class="secondary-btn">{{ 'errors.generic.secondary' | i18n }}</a>
          </div>
        </section>
      </main>
      <app-footer></app-footer>
    </div>
  `,
  styles: [
    `
      .error-page {
        min-height: calc(100vh - 120px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 60px 20px;
        background: radial-gradient(circle at top, rgba(0, 127, 255, 0.12), transparent 60%),
          #0f1a2b;
        color: #f5f5f5;
      }

      .error-card {
        max-width: 520px;
        width: 100%;
        text-align: center;
        padding: 40px 32px;
        background: #1a2942;
        border: 1px solid rgba(0, 127, 255, 0.25);
        box-shadow: 0 18px 30px rgba(0, 0, 0, 0.35);
      }

      .error-code {
        font-size: 1.2rem;
        text-transform: uppercase;
        letter-spacing: 4px;
        color: rgba(0, 127, 255, 0.85);
        margin: 0 0 12px 0;
      }

      .error-title {
        font-size: 1.8rem;
        color: #ffffff;
        margin: 0 0 16px 0;
        font-weight: 600;
      }

      .error-message {
        font-size: 0.95rem;
        line-height: 1.7;
        color: rgba(255, 255, 255, 0.75);
        margin: 0 0 28px 0;
      }

      .error-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        justify-content: center;
      }

      .primary-btn,
      .secondary-btn {
        text-decoration: none;
        font-weight: 600;
        padding: 12px 22px;
        border-radius: var(--radius-sm);
        font-size: 0.9rem;
      }

      .primary-btn {
        background: #CE1126;
        color: #ffffff;
      }

      .secondary-btn {
        border: 1px solid rgba(0, 127, 255, 0.5);
        color: #6cb4ff;
      }

      .secondary-btn:hover {
        background: rgba(0, 127, 255, 0.12);
      }

      @media (max-width: 600px) {
        .error-card {
          padding: 32px 24px;
        }
      }
    `
  ]
})
export class ErrorPageComponent {}
