import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { I18nPipe } from '../../../i18n/i18n.pipe';
import { FooterComponent } from '../../../components/footer/footer.component';
import { ErrorGlobeComponent } from '../error-globe.component';

@Component({
  selector: 'app-not-found',
  imports: [CommonModule, RouterLink, I18nPipe, FooterComponent, ErrorGlobeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-container">
      <main class="error-page">
        <section class="error-card glass-card">
          <svg class="nf-scale" viewBox="0 0 240 160" aria-hidden="true" focusable="false">
            <ellipse class="nf-shadow" cx="120" cy="148" rx="46" ry="5" />
            <g class="nf-stand">
              <path class="nf-draw" pathLength="1" d="M92 146 L148 146" />
              <path class="nf-draw" pathLength="1" d="M104 146 L112 136 L128 136 L136 146" />
              <path class="nf-draw" pathLength="1" d="M120 136 L120 33" />
            </g>
            <g class="nf-beam">
              <path class="nf-draw nf-beam-line" pathLength="1" d="M48 42 L192 42" />
              <g class="nf-pan nf-pan-l">
                <path class="nf-draw nf-chain" pathLength="1" d="M48 42 L30 94 M48 42 L66 94" />
                <path class="nf-draw nf-dish" pathLength="1" d="M24 94 Q48 116 72 94 Z" />
                <g class="nf-folder">
                  <path class="nf-folder-body" d="M34 92 L34 74 L43 74 L46 78 L62 78 L62 92 Z" />
                  <path class="nf-folder-line" d="M39 84 L57 84 M39 88 L52 88" />
                </g>
              </g>
              <g class="nf-pan nf-pan-r">
                <path class="nf-draw nf-chain" pathLength="1" d="M192 42 L174 94 M192 42 L210 94" />
                <path class="nf-draw nf-dish" pathLength="1" d="M168 94 Q192 116 216 94 Z" />
                <text class="nf-question" x="192" y="86" text-anchor="middle">?</text>
              </g>
            </g>
            <circle class="nf-pivot" cx="120" cy="42" r="5" />
            <circle class="nf-finial" cx="120" cy="30" r="3.5" />
          </svg>
          <p class="error-code">
            <span class="visually-hidden">{{ 'errors.notFound.code' | i18n }}</span>
            <span aria-hidden="true">4<app-error-globe></app-error-globe>4</span>
          </p>
          <h1 class="error-title">{{ 'errors.notFound.title' | i18n }}</h1>
          <p class="error-message">{{ 'errors.notFound.message' | i18n }}</p>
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

      .nf-scale {
        display: block;
        width: 200px;
        height: auto;
        margin: -6px auto 6px;
        overflow: visible;
      }

      .nf-scale .nf-draw {
        fill: none;
        stroke: #4da3ff;
        stroke-width: 3;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      .nf-scale .nf-chain {
        stroke: rgba(108, 180, 255, 0.7);
        stroke-width: 1.6;
      }

      .nf-scale .nf-dish {
        fill: rgba(77, 163, 255, 0.12);
      }

      .nf-scale .nf-shadow {
        fill: rgba(0, 0, 0, 0.35);
      }

      .nf-scale .nf-pivot {
        fill: #fcd116;
      }

      .nf-scale .nf-finial {
        fill: #fcd116;
        opacity: 0.85;
      }

      .nf-scale .nf-folder-body {
        fill: #1f3a5f;
        stroke: #6cb4ff;
        stroke-width: 1.8;
        stroke-linejoin: round;
      }

      .nf-scale .nf-folder-line {
        fill: none;
        stroke: rgba(108, 180, 255, 0.75);
        stroke-width: 1.4;
        stroke-linecap: round;
      }

      .nf-scale .nf-question {
        fill: #fcd116;
        font-size: 30px;
        font-weight: 800;
        font-family: inherit;
      }

      /* Resting pose: the folder side sits lower, the pans hang straight */
      .nf-scale .nf-beam,
      .nf-scale .nf-pan,
      .nf-scale .nf-folder,
      .nf-scale .nf-question {
        transform-box: view-box;
      }

      .nf-scale .nf-beam {
        transform-origin: 120px 42px;
        transform: rotate(-7deg);
      }

      .nf-scale .nf-pan-l {
        transform-origin: 48px 42px;
        transform: rotate(7deg);
      }

      .nf-scale .nf-pan-r {
        transform-origin: 192px 42px;
        transform: rotate(7deg);
      }

      .nf-scale .nf-question {
        transform-origin: 192px 76px;
      }

      @media (prefers-reduced-motion: no-preference) {
        .nf-scale .nf-draw {
          stroke-dasharray: 1;
          animation: nfDraw 0.6s cubic-bezier(0.65, 0, 0.35, 1) both;
        }

        .nf-scale .nf-stand .nf-draw:nth-child(2) { animation-delay: 0.15s; }
        .nf-scale .nf-stand .nf-draw:nth-child(3) { animation-delay: 0.3s; }
        .nf-scale .nf-beam-line { animation-delay: 0.6s; }
        .nf-scale .nf-chain { animation-delay: 0.9s; }
        .nf-scale .nf-dish { animation-name: nfDish; animation-delay: 1.05s; }

        .nf-scale .nf-pivot,
        .nf-scale .nf-finial {
          animation: nfPop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.55s both;
          transform-box: fill-box;
          transform-origin: center;
        }

        .nf-scale .nf-folder {
          animation: nfDrop 0.5s cubic-bezier(0.34, 1.4, 0.64, 1) 1.4s both;
        }

        .nf-scale .nf-question {
          animation: nfPop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) 1.7s both,
            nfBob 2.4s ease-in-out 2.2s infinite;
        }

        .nf-scale .nf-beam {
          animation: nfSettle 1s ease-out 1.4s both, nfRock 5s ease-in-out 2.4s infinite;
        }

        .nf-scale .nf-pan {
          animation: nfSettleInv 1s ease-out 1.4s both, nfRockInv 5s ease-in-out 2.4s infinite;
        }

        .nf-scale .nf-shadow {
          animation: nfFade 0.6s ease-out both;
        }
      }

      @keyframes nfDraw {
        from { stroke-dashoffset: 1; }
        to { stroke-dashoffset: 0; }
      }

      @keyframes nfDish {
        from { stroke-dashoffset: 1; fill-opacity: 0; }
        to { stroke-dashoffset: 0; fill-opacity: 1; }
      }

      @keyframes nfPop {
        from { opacity: 0; transform: scale(0.3); }
        to { opacity: 1; transform: scale(1); }
      }

      @keyframes nfDrop {
        from { opacity: 0; transform: translateY(-22px); }
        to { opacity: 1; transform: translateY(0); }
      }

      @keyframes nfBob {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }

      @keyframes nfFade {
        from { opacity: 0; }
        to { opacity: 1; }
      }

      /* Level until the folder lands, then tip towards it */
      @keyframes nfSettle {
        0% { transform: rotate(0deg); }
        55% { transform: rotate(-9deg); }
        100% { transform: rotate(-7deg); }
      }

      @keyframes nfSettleInv {
        0% { transform: rotate(0deg); }
        55% { transform: rotate(9deg); }
        100% { transform: rotate(7deg); }
      }

      /* Gently tries to find its balance, and never quite does */
      @keyframes nfRock {
        0%, 100% { transform: rotate(-7deg); }
        50% { transform: rotate(-3deg); }
      }

      @keyframes nfRockInv {
        0%, 100% { transform: rotate(7deg); }
        50% { transform: rotate(3deg); }
      }

      .error-code {
        font-size: 4.5rem;
        font-weight: 700;
        color: #4da3ff;
        margin: 0 0 10px 0;
        letter-spacing: 3px;
        line-height: 1.1;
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

        .error-code {
          font-size: 3.5rem;
        }

        .nf-scale {
          width: 170px;
        }
      }
    `
  ]
})
export class NotFoundComponent {}
