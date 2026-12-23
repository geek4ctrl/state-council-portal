import { Component, ChangeDetectionStrategy } from '@angular/core';

/**
 * Document icon for the decision and role-excerpt cards.
 * When its card is hovered or holds keyboard focus, the page corner folds
 * further down and the text lines write themselves in again.
 * Size and colour come from the host element (e.g. the parent's .docx-icon rules).
 */
@Component({
  selector: 'app-doc-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
      <path class="di-page" d="M38 8H16a4 4 0 0 0-4 4v40a4 4 0 0 0 4 4h32a4 4 0 0 0 4-4V24L38 8z" />
      <path class="di-fold" d="M38 8V24H52Z" />
      <path class="di-line" pathLength="1" d="M20 36H44" />
      <path class="di-line" pathLength="1" d="M20 42H44" />
      <path class="di-line" pathLength="1" d="M20 48H34" />
    </svg>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }

      .di-page {
        d: path('M38 8H16a4 4 0 0 0-4 4v40a4 4 0 0 0 4 4h32a4 4 0 0 0 4-4V24L38 8z');
      }

      .di-fold {
        d: path('M38 8V24H52Z');
        fill: currentColor;
        fill-opacity: 0.14;
      }

      /* Card hovered or focused: the corner folds further down */
      :host-context(article:hover) .di-page,
      :host-context(article:focus-within) .di-page {
        d: path('M30 8H16a4 4 0 0 0-4 4v40a4 4 0 0 0 4 4h32a4 4 0 0 0 4-4V30L30 8z');
      }

      :host-context(article:hover) .di-fold,
      :host-context(article:focus-within) .di-fold {
        d: path('M30 8V30H52Z');
        fill-opacity: 0.28;
      }

      @media (prefers-reduced-motion: no-preference) {
        svg {
          transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .di-page,
        .di-fold {
          transition: d 0.4s cubic-bezier(0.34, 1.4, 0.64, 1), fill-opacity 0.3s ease;
        }

        :host-context(article:hover) svg,
        :host-context(article:focus-within) svg {
          transform: rotate(-5deg) translateY(-1px);
        }

        /* The lines write themselves in, one after another */
        :host-context(article:hover) .di-line,
        :host-context(article:focus-within) .di-line {
          stroke-dasharray: 1;
          animation: diWrite 0.42s cubic-bezier(0.65, 0, 0.35, 1) both;
        }

        :host-context(article:hover) .di-line:nth-of-type(3),
        :host-context(article:focus-within) .di-line:nth-of-type(3) {
          animation-delay: 0.08s;
        }

        :host-context(article:hover) .di-line:nth-of-type(4),
        :host-context(article:focus-within) .di-line:nth-of-type(4) {
          animation-delay: 0.2s;
        }

        :host-context(article:hover) .di-line:nth-of-type(5),
        :host-context(article:focus-within) .di-line:nth-of-type(5) {
          animation-delay: 0.32s;
        }
      }

      @keyframes diWrite {
        from {
          stroke-dashoffset: 1;
        }
        to {
          stroke-dashoffset: 0;
        }
      }
    `
  ]
})
export class DocIconComponent {}
