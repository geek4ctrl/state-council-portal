import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * A magnifying glass for "nothing here" messages. It draws itself, sweeps once
 * left and right as if looking, then settles. Decorative: the message beside it
 * carries the meaning. Plays each time it is shown; shows complete, without
 * moving, when reduced motion is requested.
 */
@Component({
  selector: 'app-empty-glass',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" focusable="false">
      <ellipse class="eg-shadow" cx="30" cy="59" rx="13" ry="2.2" />
      <g class="eg-glass">
        <circle class="eg-lens" cx="27" cy="27" r="15" stroke-width="3.5" pathLength="1" />
        <path class="eg-glint" d="M18.5 23.5a9.5 9.5 0 0 1 6-6" stroke-width="2.5" pathLength="1" />
        <path class="eg-handle" d="M38.5 38.5l11 11" stroke-width="5" pathLength="1" />
      </g>
    </svg>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 72px;
        height: 72px;
        margin: 0 auto 14px;
        color: #146fa3;
      }
      :host-context([data-theme='dark']) {
        color: #4fc3f7;
      }
      svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .eg-lens {
        fill: currentColor;
        fill-opacity: 0.08;
      }
      .eg-glint {
        opacity: 0.55;
      }
      .eg-shadow {
        stroke: none;
        fill: currentColor;
        opacity: 0.12;
      }
      .eg-glass,
      .eg-shadow {
        transform-box: view-box;
      }
      .eg-glass {
        transform-origin: 27px 27px;
      }
      .eg-shadow {
        transform-origin: 30px 59px;
      }
      .eg-lens,
      .eg-glint,
      .eg-handle {
        stroke-dasharray: 1;
      }

      @media (prefers-reduced-motion: no-preference) {
        .eg-lens {
          animation:
            egDraw 0.55s cubic-bezier(0.65, 0, 0.35, 1) both,
            egFill 0.4s ease 0.35s both;
        }
        .eg-handle {
          animation: egDraw 0.25s ease-out 0.45s both;
        }
        .eg-glint {
          animation: egDraw 0.25s ease-out 0.7s both;
        }
        .eg-glass {
          animation: egSweep 1.5s cubic-bezier(0.45, 0, 0.25, 1) 0.8s both;
        }
        .eg-shadow {
          animation: egShadow 1.5s cubic-bezier(0.45, 0, 0.25, 1) 0.8s both;
        }
      }

      @keyframes egDraw {
        from { stroke-dashoffset: 1; }
        to { stroke-dashoffset: 0; }
      }
      @keyframes egFill {
        from { fill-opacity: 0; }
        to { fill-opacity: 0.08; }
      }
      /* Left, right, then back to rest with a slight overshoot. */
      @keyframes egSweep {
        0% { translate: 0 0; rotate: 0deg; }
        25% { translate: -9px -2px; rotate: -12deg; }
        62% { translate: 9px -2px; rotate: 10deg; }
        84% { translate: -1.5px 0; rotate: -2deg; }
        100% { translate: 0 0; rotate: 0deg; }
      }
      @keyframes egShadow {
        0% { translate: 0 0; scale: 1; }
        25% { translate: -9px 0; scale: 0.85; }
        62% { translate: 9px 0; scale: 0.85; }
        84% { translate: -1.5px 0; scale: 1; }
        100% { translate: 0 0; scale: 1; }
      }
    `,
  ],
})
export class EmptyGlassComponent {}
