import {
  AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef,
  ElementRef, OnInit, ViewChild, inject, signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { I18nPipe } from '../../i18n/i18n.pipe';
import { I18nService } from '../../i18n/i18n.service';
import { FooterComponent } from '../../components/footer/footer.component';
import { StageLineComponent, type Stage } from '../../components/stage-line/stage-line.component';
import { InViewDirective } from '../../directives/in-view.directive';
import emailjs from '@emailjs/browser';

const EMAILJS_SERVICE_ID = 'service_xw3u5js';
const EMAILJS_COMPLAINT_TEMPLATE_ID = 'template_ugaqlq3';
const EMAILJS_APPOINTMENT_TEMPLATE_ID = 'template_wm2tkyh';
const EMAILJS_PUBLIC_KEY = 'XnHCmsf47ThnMSPgE';

@Component({
  selector: 'app-steps',
  imports: [CommonModule, I18nPipe, FooterComponent, StageLineComponent, InViewDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-wrap page-container">
      <!-- Toast Notification -->
      @if (toastMessage()) {
        <div
          class="toast"
          [class.toast-success]="toastType() === 'success'"
          [class.toast-error]="toastType() === 'error'"
          role="status"
          aria-live="polite"
        >
          <span class="toast-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" focusable="false">
              <circle class="toast-ring" cx="12" cy="12" r="10" pathLength="1" />
              @if (toastType() === 'success') {
                <path class="toast-mark" d="M7.5 12.5l3 3 6-6.5" pathLength="1" />
              } @else {
                <path class="toast-mark" d="M8.75 8.75l6.5 6.5" pathLength="1" />
                <path class="toast-mark toast-mark-2" d="M15.25 8.75l-6.5 6.5" pathLength="1" />
              }
            </svg>
          </span>
          <span class="toast-text">{{ toastMessage() }}</span>
          <button
            type="button"
            class="toast-close"
            (click)="toastMessage.set(null)"
            [attr.aria-label]="'steps.toast.close' | i18n"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false">
              <path d="M7 7l10 10M17 7L7 17" />
            </svg>
          </button>
        </div>
      }

      <!-- Hero Section - Changes based on active tab -->
      @if (activeTab() === 'report') {
        <section class="hero-section">
          <div class="container">
            <div class="hero-grid">
              <div class="hero-left">
                <h1 class="report-hero-title">{{ 'steps.hero.report.title' | i18n }}</h1>
              </div>
              <div class="vertical-line"></div>
              <div class="hero-right">
                <p>{{ 'steps.hero.report.body' | i18n }}</p>
              </div>
            </div>
          </div>
        </section>
      }

      @if (activeTab() === 'appointment') {
        <section class="hero-section">
          <div class="container">
            <div class="hero-grid">
              <div class="hero-left">
                <h1 class="appointment-hero-title" [innerHTML]="'steps.hero.appointment.title' | i18n"></h1>
              </div>
              <div class="vertical-line"></div>
              <div class="hero-right">
                <p>{{ 'steps.hero.appointment.body' | i18n }}</p>
              </div>
            </div>
          </div>
        </section>
      }

      @if (activeTab() === 'appeal') {
        <section class="hero-section">
          <div class="container">
            <div class="hero-grid">
              <div class="hero-left">
                <h1 class="appeal-hero-title" [innerHTML]="'steps.hero.appeal.title' | i18n"></h1>
              </div>
              <div class="vertical-line"></div>
              <div class="hero-right">
                <p>{{ 'steps.hero.appeal.body1' | i18n }}</p>
                <p>{{ 'steps.hero.appeal.body2' | i18n }}</p>
              </div>
            </div>
          </div>
        </section>
      }

      <!-- Tab Navigation -->
      <section class="tabs-section">
        <div class="container">
          <div class="tabs">
            <button
              (click)="activeTab.set('report')"
              [class.active]="activeTab() === 'report'"
              class="tab mag-btn"
              (mousemove)="mag($event)"
              (mouseleave)="magOut($event)"
              (click)="ripple($event)">
              <span>{{ 'steps.tabs.report' | i18n }}</span>
            </button>
            <div class="tab-separator"></div>
            <button
              (click)="activeTab.set('appointment')"
              [class.active]="activeTab() === 'appointment'"
              class="tab mag-btn"
              (mousemove)="mag($event)"
              (mouseleave)="magOut($event)"
              (click)="ripple($event)">
              <span>{{ 'steps.tabs.appointment' | i18n }}</span>
            </button>
            <div class="tab-separator"></div>
            <button
              (click)="activeTab.set('appeal')"
              [class.active]="activeTab() === 'appeal'"
              class="tab mag-btn"
              (mousemove)="mag($event)"
              (mouseleave)="magOut($event)"
              (click)="ripple($event)">
              <span>{{ 'steps.tabs.appeal' | i18n }}</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Form Section -->
      <section class="form-section">
        <div class="container">
          <!-- Report Form -->
          @if (activeTab() === 'report') {
            <div class="form-header">
              <div class="form-header-line anim-line"></div>
              <h2 class="anim-up">{{ 'steps.forms.report.title' | i18n }}</h2>
              <p class="form-subtitle anim-up a-d1">{{ 'steps.forms.report.subtitle' | i18n }}</p>
            </div>

            <form class="complaint-form" (submit)="sendReport($event)">
              <div class="form-row">
                <div class="form-group">
                  <label class="visually-hidden" for="report-name">{{ 'steps.forms.fullName' | i18n }}</label>
                  <input id="report-name" name="name" type="text" autocomplete="name" [placeholder]="'steps.forms.fullName' | i18n" required>
                </div>
                <div class="form-group">
                  <label class="visually-hidden" for="report-email">{{ 'steps.forms.email' | i18n }}</label>
                  <input id="report-email" name="email" type="email" autocomplete="email" [placeholder]="'steps.forms.email' | i18n" required>
                </div>
              </div>

              <div class="form-group">
                <div class="custom-select" (click)="toggleDepartment('report')" (keydown.escape)="closeDropdowns()">
                  <button type="button" class="select-trigger" aria-haspopup="listbox" [attr.aria-expanded]="departmentOpenReport()" [attr.aria-label]="('steps.forms.department' | i18n) + (selectedDepartmentReport() ? ' : ' + selectedDepartmentReport() : '')">
                    <span [class.placeholder]="!selectedDepartmentReport()">
                      {{ selectedDepartmentReport() || ('steps.forms.department' | i18n) }}
                    </span>
                    <svg class="dropdown-arrow" [class.open]="departmentOpenReport()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>
                  @if (departmentOpenReport()) {
                    <div class="select-dropdown" role="listbox">
                      <button type="button" class="dropdown-item" role="option" (click)="selectDepartment('report', 'criminal', $event)">
                        {{ 'steps.forms.chambers.criminal' | i18n }}
                      </button>
                      <button type="button" class="dropdown-item" role="option" (click)="selectDepartment('report', 'civil', $event)">
                        {{ 'steps.forms.chambers.civil' | i18n }}
                      </button>
                      <button type="button" class="dropdown-item" role="option" (click)="selectDepartment('report', 'social', $event)">
                        {{ 'steps.forms.chambers.social' | i18n }}
                      </button>
                      <button type="button" class="dropdown-item" role="option" (click)="selectDepartment('report', 'commercial', $event)">
                        {{ 'steps.forms.chambers.commercial' | i18n }}
                      </button>
                    </div>
                  }
                </div>
              </div>

              <div class="form-group">
                <label class="visually-hidden" for="report-message">{{ 'steps.forms.message' | i18n }}</label>
                <textarea id="report-message" name="message" [placeholder]="'steps.forms.message' | i18n" rows="6" required></textarea>
              </div>

              <div class="form-submit">
                <button type="submit" class="mag-btn" [disabled]="isSendingReport()" (mousemove)="mag($event)" (mouseleave)="magOut($event)" (click)="ripple($event)">
                  <span>{{ isSendingReport() ? ('steps.forms.sending' | i18n) : ('steps.forms.submit' | i18n) }}</span>
                </button>
              </div>
            </form>
          }

          <!-- Appointment Form -->
          @if (activeTab() === 'appointment') {
            <div class="form-header">
              <div class="form-header-line anim-line"></div>
              <h2 class="anim-up">{{ 'steps.forms.appointment.title' | i18n }}</h2>
              <p class="form-subtitle anim-up a-d1">{{ 'steps.forms.appointment.subtitle' | i18n }}</p>
            </div>

            <form class="appointment-form" (submit)="sendAppointment($event)">
              <div class="form-row">
                <div class="form-group">
                  <label class="visually-hidden" for="appointment-name">{{ 'steps.forms.fullName' | i18n }}</label>
                  <input id="appointment-name" name="name" type="text" autocomplete="name" [placeholder]="'steps.forms.fullName' | i18n" required>
                </div>
                <div class="form-group">
                  <label class="visually-hidden" for="appointment-email">{{ 'steps.forms.email' | i18n }}</label>
                  <input id="appointment-email" name="email" type="email" autocomplete="email" [placeholder]="'steps.forms.email' | i18n" required>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <div class="custom-select" (click)="toggleDepartment('appointment')" (keydown.escape)="closeDropdowns()">
                    <button type="button" class="select-trigger" aria-haspopup="listbox" [attr.aria-expanded]="departmentOpenAppointment()" [attr.aria-label]="('steps.forms.department' | i18n) + (selectedDepartmentAppointment() ? ' : ' + selectedDepartmentAppointment() : '')">
                      <span [class.placeholder]="!selectedDepartmentAppointment()">
                        {{ selectedDepartmentAppointment() || ('steps.forms.department' | i18n) }}
                      </span>
                      <svg class="dropdown-arrow" [class.open]="departmentOpenAppointment()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="6 9 12 15 18 9"></polyline>
                      </svg>
                    </button>
                    @if (departmentOpenAppointment()) {
                      <div class="select-dropdown" role="listbox">
                        <button type="button" class="dropdown-item" role="option" (click)="selectDepartment('appointment', 'criminal', $event)">
                          {{ 'steps.forms.chambers.criminal' | i18n }}
                        </button>
                        <button type="button" class="dropdown-item" role="option" (click)="selectDepartment('appointment', 'civil', $event)">
                          {{ 'steps.forms.chambers.civil' | i18n }}
                        </button>
                        <button type="button" class="dropdown-item" role="option" (click)="selectDepartment('appointment', 'social', $event)">
                          {{ 'steps.forms.chambers.social' | i18n }}
                        </button>
                        <button type="button" class="dropdown-item" role="option" (click)="selectDepartment('appointment', 'commercial', $event)">
                          {{ 'steps.forms.chambers.commercial' | i18n }}
                        </button>
                      </div>
                    }
                  </div>
                </div>
                <div class="form-group">
                  <div class="custom-select" (click)="toggleMeeting()" (keydown.escape)="closeDropdowns()">
                    <button type="button" class="select-trigger" aria-haspopup="listbox" [attr.aria-expanded]="meetingOpen()" [attr.aria-label]="('steps.forms.meeting.placeholder' | i18n) + (selectedMeeting() ? ' : ' + selectedMeeting() : '')">
                      <span [class.placeholder]="!selectedMeeting()">
                        {{ selectedMeeting() || ('steps.forms.meeting.placeholder' | i18n) }}
                      </span>
                      <svg class="dropdown-arrow" [class.open]="meetingOpen()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="6 9 12 15 18 9"></polyline>
                      </svg>
                    </button>
                    @if (meetingOpen()) {
                      <div class="select-dropdown" role="listbox">
                        <button type="button" class="dropdown-item" role="option" (click)="selectMeeting('first-president', $event)">
                          {{ 'steps.forms.meeting.firstPresident' | i18n }}
                        </button>
                        <button type="button" class="dropdown-item" role="option" (click)="selectMeeting('chamber-president', $event)">
                          {{ 'steps.forms.meeting.chamberPresident' | i18n }}
                        </button>
                        <button type="button" class="dropdown-item" role="option" (click)="selectMeeting('legal-advisor', $event)">
                          {{ 'steps.forms.meeting.legalAdvisor' | i18n }}
                        </button>
                        <button type="button" class="dropdown-item" role="option" (click)="selectMeeting('clerk', $event)">
                          {{ 'steps.forms.meeting.clerk' | i18n }}
                        </button>
                      </div>
                    }
                  </div>
                </div>
              </div>

              <div class="form-group">
                <div class="custom-select" (click)="toggleVisit()" (keydown.escape)="closeDropdowns()">
                  <button type="button" class="select-trigger" aria-haspopup="listbox" [attr.aria-expanded]="visitOpen()" [attr.aria-label]="('steps.forms.visit.placeholder' | i18n) + (selectedVisit() ? ' : ' + selectedVisit() : '')">
                    <span [class.placeholder]="!selectedVisit()">
                      {{ selectedVisit() || ('steps.forms.visit.placeholder' | i18n) }}
                    </span>
                    <svg class="dropdown-arrow" [class.open]="visitOpen()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </button>
                  @if (visitOpen()) {
                    <div class="select-dropdown" role="listbox">
                      <button type="button" class="dropdown-item" role="option" (click)="selectVisit('this-week', $event)">
                        {{ 'steps.forms.visit.thisWeek' | i18n }}
                      </button>
                      <button type="button" class="dropdown-item" role="option" (click)="selectVisit('next-week', $event)">
                        {{ 'steps.forms.visit.nextWeek' | i18n }}
                      </button>
                      <button type="button" class="dropdown-item" role="option" (click)="selectVisit('this-month', $event)">
                        {{ 'steps.forms.visit.thisMonth' | i18n }}
                      </button>
                      <button type="button" class="dropdown-item" role="option" (click)="selectVisit('next-month', $event)">
                        {{ 'steps.forms.visit.nextMonth' | i18n }}
                      </button>
                    </div>
                  }
                </div>
              </div>

              <div class="form-group">
                <label class="visually-hidden" for="appointment-message">{{ 'steps.forms.message' | i18n }}</label>
                <textarea id="appointment-message" name="message" [placeholder]="'steps.forms.message' | i18n" rows="6" required></textarea>
              </div>

              <div class="form-submit">
                <button type="submit" class="mag-btn" [disabled]="isSendingAppointment()" (mousemove)="mag($event)" (mouseleave)="magOut($event)" (click)="ripple($event)">
                  <span>{{ isSendingAppointment() ? ('steps.forms.sending' | i18n) : ('steps.forms.submit' | i18n) }}</span>
                </button>
              </div>
            </form>
          }

          <!-- Appeal Tab: Steps, Email CTA, FAQs -->
          @if (activeTab() === 'appeal') {
            <div class="appeal-content">
              <!-- Steps for filling an appeal -->
              <div class="form-header">
                <div class="form-header-line anim-line"></div>
                <h2 class="anim-up">{{ 'appealSteps.title' | i18n }}</h2>
                <p class="form-subtitle anim-up a-d1">{{ 'appealSteps.subtitle' | i18n }}</p>
              </div>

              <section class="appeal-flow">
              <app-stage-line [stages]="appealStages" labelKey="appealSteps.title" />
              <div class="appeal-steps">
                @for (step of appealStepIds; track step) {
                  <div class="appeal-step anim-up" [style.animation-delay]="(0.1 * $index) + 's'">
                    <div class="step-number">{{ step }}</div>
                    <div class="step-body">
                      <h3 class="appeal-step-title" [id]="'appeal-step-' + step">{{ 'appealSteps.steps.' + step + '.title' | i18n }}</h3>
                      <p>{{ 'appealSteps.steps.' + step + '.body' | i18n }}</p>
                    </div>
                  </div>
                }
              </div>
              </section>

              <!-- Have questions? Send email -->
              <div class="have-questions anim-up">
                <h3>{{ 'haveQuestions.title' | i18n }}</h3>
                <p>{{ 'haveQuestions.body' | i18n }}</p>
                <a
                  href="mailto:info@conseildetat.cd"
                  class="email-cta mag-btn"
                  (mousemove)="mag($event)"
                  (mouseleave)="magOut($event)"
                  (click)="ripple($event)"
                >
                  <span>{{ 'haveQuestions.cta' | i18n }}</span>
                </a>
              </div>

              <!-- Collapsible FAQs -->
              <div class="faqs-section" id="faqs">
                <div class="form-header">
                  <div class="form-header-line anim-line"></div>
                  <h2 class="anim-up">{{ 'faqs.title' | i18n }}</h2>
                </div>
                <div class="faqs-list">
                  @for (id of faqIds; track id) {
                    <div class="faq-item" [class.open]="openFaqId() === id">
                      <button
                        type="button"
                        class="faq-question"
                        [attr.aria-expanded]="openFaqId() === id"
                        (click)="toggleFaq(id)"
                        (mousemove)="mag($event)"
                        (mouseleave)="magOut($event)"
                      >
                        <span>{{ 'faqs.items.' + id + '.question' | i18n }}</span>
                        <svg class="faq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false">
                          <line class="faq-arm faq-arm-l" x1="6" y1="9" x2="12" y2="15"></line>
                          <line class="faq-arm faq-arm-r" x1="12" y1="15" x2="18" y2="9"></line>
                        </svg>
                      </button>
                      <div class="faq-answer">
                        <p>{{ 'faqs.items.' + id + '.answer' | i18n }}</p>
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Map Section - Only for appointment -->
      @if (activeTab() === 'appointment') {
        <section class="map-section">
          <div class="container">
            <div class="map-header">
              <div class="map-title-group">
                <div class="map-icon-badge" appInView>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <ellipse class="pin-shadow" cx="12" cy="23" rx="4" ry="1"></ellipse>
                    <g class="pin-body">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                      <circle class="pin-dot" cx="12" cy="10" r="3"></circle>
                    </g>
                  </svg>
                </div>
                <h2>{{ 'steps.map.title' | i18n }}</h2>
                <p class="map-subtitle">{{ 'header.siteName' | i18n }}</p>
              </div>
              <div class="address-card">
                <svg class="address-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <div class="address-text">
                  <p class="address-line1">7639, croisement des avenues Pumbu et des Bâtonniers</p>
                  <p class="address-line2">Commune de la Gombe, Kinshasa</p>
                  <p class="address-line3">République démocratique du Congo</p>
                </div>
              </div>
            </div>
          </div>
          <div class="map-container">
            <iframe
              src="https://www.google.com/maps?q=Conseil+d'Etat,+Avenue+Pumbu,+Kinshasa,+RDC&output=embed"
              width="100%"
              height="450"
              style="border:0;"
              allowfullscreen=""
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade">
            </iframe>
          </div>
        </section>
      }

      <app-footer></app-footer>
    </div>
  `,
  styles: [`
    .page-container {
      background: white;
      min-height: 100vh;
    }

    /* Toast Notification */
    .toast {
      position: fixed;
      top: 100px;
      right: 20px;
      z-index: 9999;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      border-radius: var(--radius-sm);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      font-size: 0.95rem;
      font-weight: 500;
      max-width: 380px;
      animation: toastSlideIn 0.3s ease-out;
    }

    .toast-success {
      background: #10b981;
      color: white;
    }

    .toast-error {
      background: #ef4444;
      color: white;
    }

    .toast-icon {
      display: flex;
      width: 28px;
      height: 28px;
      flex-shrink: 0;
    }

    .toast-icon svg {
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    /* A ring that draws round from the top, then the check mark (or the two
       strokes of the cross) inside it. */
    .toast-ring {
      fill: rgba(255, 255, 255, 0.22);
      transform-box: view-box;
      transform-origin: 12px 12px;
      rotate: -90deg;
    }

    .toast-ring,
    .toast-mark {
      stroke-dasharray: 1;
    }

    @media (prefers-reduced-motion: no-preference) {
      .toast-ring {
        animation:
          toastRing 0.45s cubic-bezier(0.65, 0, 0.35, 1) 0.15s both,
          toastFill 0.3s ease 0.4s both;
      }

      .toast-mark {
        animation: toastDraw 0.28s cubic-bezier(0.65, 0, 0.35, 1) 0.55s both;
      }

      .toast-mark-2 {
        animation-delay: 0.72s;
      }

      .toast-success .toast-icon svg {
        animation: toastPop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.75s;
      }

      .toast-error .toast-icon svg {
        animation: toastShake 0.4s ease 0.95s;
      }
    }

    @keyframes toastRing {
      from { stroke-dashoffset: 1; }
      to { stroke-dashoffset: 0; }
    }

    @keyframes toastDraw {
      from { stroke-dashoffset: 1; }
      to { stroke-dashoffset: 0; }
    }

    @keyframes toastFill {
      from { fill-opacity: 0; }
      to { fill-opacity: 1; }
    }

    @keyframes toastPop {
      0%, 100% { scale: 1; }
      45% { scale: 1.18; }
    }

    @keyframes toastShake {
      0%, 100% { translate: 0; }
      25% { translate: -2px; }
      50% { translate: 2px; }
      75% { translate: -1px; }
    }

    .toast-text {
      flex: 1;
      line-height: 1.4;
    }

    .toast-close {
      display: flex;
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
      padding: 4px;
      line-height: 1;
      opacity: 0.8;
      transition: opacity 0.2s ease;
    }

    .toast-close:hover {
      opacity: 1;
    }

    .toast-close svg {
      width: 16px;
      height: 16px;
    }

    @keyframes toastSlideIn {
      from {
        transform: translateX(120%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @media (max-width: 767px) {
      .toast {
        top: auto;
        bottom: 20px;
        left: 20px;
        right: 20px;
        max-width: none;
      }
    }

    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }

    /* Hero Section */
    .hero-section {
      background-image: url('https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=1920&h=800&fit=crop&auto=format&q=60');
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      background-color: #2c3e50;
      position: relative;
      color: white;
      padding: 100px 0;
    }

    .hero-section::before {
      content: '';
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

    .hero-grid {
      display: grid;
      grid-template-columns: 1fr auto 1.5fr;
      gap: 60px;
      align-items: center;
    }

    .hero-left h1 {
      font-size: 4rem;
      font-weight: 700;
      margin: 0;
      letter-spacing: 3px;
      line-height: 1.1;
      color: white;
    }

    .hero-left h1.report-hero-title {
      margin: 0;
      font-size: clamp(1.8rem, 4vw, 2.9rem);
      font-weight: 700;
      letter-spacing: 2px;
      color: #ffffff;
    }

    .hero-left h1.appointment-hero-title {
      margin: 0;
      font-size: clamp(1.8rem, 4vw, 2.9rem);
      font-weight: 700;
      letter-spacing: 2px;
      color: #ffffff;
    }

    .hero-left h1.appeal-hero-title {
      margin: 0;
      font-size: clamp(1.8rem, 4vw, 2.9rem);
      font-weight: 700;
      letter-spacing: 2px;
      color: #ffffff;
    }

    .vertical-line {
      width: 3px;
      height: 180px;
      background-color: #ffffff;
      display: block;
    }

    .hero-right p {
      font-size: 1.05rem;
      line-height: 1.8;
      margin: 0 0 20px 0;
      opacity: 0.95;
    }

    .hero-right p:last-child {
      margin-bottom: 0;
    }

    /* Tabs Section */
    .tabs-section {
      background: white;
      border-bottom: 1px solid #e0e0e0;
    }

    .tabs {
      display: flex;
      gap: 0;
      align-items: center;
    }

    .tab {
      flex: 1;
      text-align: center;
      padding: 20px 30px;
      font-size: 0.95rem;
      font-weight: 500;
      color: #666;
      background: transparent;
      border: none;
      border-bottom: 3px solid transparent;
      transition: all 0.3s ease;
      cursor: pointer;
      border-radius: 1px;
    }

    .tab:hover {
      color: #2c3e50;
      background: #f8f8f8;
    }

    .tab.active {
      color: #2c3e50;
      border-bottom-color: #2c3e50;
      font-weight: 600;
    }

    .tab-separator {
      width: 1px;
      height: 30px;
      background: #d0d0d0;
      flex-shrink: 0;
    }

    /* Form Section */
    .form-section {
      padding: 80px 0 100px;
      background: white;
    }

    .form-header {
      text-align: center;
      margin-bottom: 60px;
      position: relative;
    }

    .form-header-line {
      width: 60px;
      height: 3px;
      background: linear-gradient(90deg, #1F9BD9, #d4a06a);
      margin: 0 auto 15px;
    }

    .form-header h2 {
      font-size: 2.5rem;
      font-weight: 700;
      color: #1a1a1a;
      margin: 0 0 15px 0;
      letter-spacing: 2px;
    }

    .form-subtitle {
      font-size: 0.9rem;
      color: #1a1a1a !important;
      letter-spacing: 2px;
      margin: 0;
    }

    .complaint-form,
    .appointment-form,
    .appeal-form {
      max-width: 800px;
      margin: 0 auto;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 20px;
      position: relative;
    }

    .form-group input,
    .form-group textarea {
      width: 100%;
      padding: 15px 20px;
      border: 1px solid #ddd;
      border-radius: 3px;
      font-size: 0.95rem;
      font-family: inherit;
      transition: border-color 0.3s ease;
    }

    .form-group input:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #1a1a1a;
    }

    .form-group input::placeholder,
    .form-group textarea::placeholder {
      color: var(--muted-text);
    }

    .form-group textarea {
      resize: vertical;
      min-height: 150px;
    }

    /* Custom Select Dropdown */
    .custom-select {
      position: relative;
      width: 100%;
      user-select: none;
    }

    .select-trigger {
      width: 100%;
      font: inherit;
      text-align: left;
      color: inherit;
      padding: 15px 20px;
      background: white;
      border: 1px solid #ddd;
      border-radius: 3px;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: border-color 0.3s ease;
    }

    .select-trigger:hover {
      border-color: #1a1a1a;
    }

    .select-trigger span {
      font-size: 0.95rem;
      color: #333;
    }

    .select-trigger span.placeholder {
      color: var(--muted-text);
    }

    .dropdown-arrow {
      width: 16px;
      height: 16px;
      transition: transform 0.3s ease;
      flex-shrink: 0;
      margin-left: 10px;
      stroke: #666;
    }

    .dropdown-arrow.open {
      transform: rotate(180deg);
    }

    .select-dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      background: #eaf1f7;
      border-radius: var(--radius-sm);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
      z-index: 1000;
      overflow: hidden;
      animation: dropdownSlide 0.2s ease;
    }

    @keyframes dropdownSlide {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .dropdown-item {
      display: block;
      width: 100%;
      text-align: left;
      font: inherit;
      background: transparent;
      border: 0;
      padding: 14px 20px;
      color: black;
      font-size: 0.95rem;
      cursor: pointer;
      transition: background-color 0.2s ease;
      border-bottom: 1px solid #667C99;
    }

    .dropdown-item:last-child {
      border-bottom: none;
    }

    .dropdown-item:hover,
    .dropdown-item:focus-visible {
      background-color: #cfdeeb;
      outline: none;
    }

    .dropdown-item:active {
      background-color: #bcd0e2;
    }

    .select-trigger:focus-visible,
    .dropdown-item:focus-visible {
      outline: 3px solid var(--accent-text);
      outline-offset: 2px;
    }

    .form-submit {
      text-align: center;
      margin-top: 30px;
    }

    .form-submit button {
      background: white;
      color: var(--accent-text);
      border: 1px solid #1F9BD9;
      padding: 15px 50px;
      font-size: 0.9rem;
      font-weight: 600;
      letter-spacing: 1px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .form-submit button:hover {
      background: transparent;
      color: var(--accent-text);
    }

    /* Appeal Tab: Steps, Email CTA, FAQs */
    .appeal-content {
      max-width: 800px;
      margin: 0 auto;
    }
    .appeal-steps {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin-bottom: 50px;
    }
    .appeal-step {
      display: flex;
      gap: 24px;
      align-items: flex-start;
      padding: 24px 28px;
      margin-top: 16px;
      background: #fafafa;
      border-radius: var(--radius-sm);
      border-left: 4px solid #1F9BD9;
      transition: background 0.2s ease;
    }
    .appeal-step:hover {
      background: #f5f5f5;
    }
    .step-number {
      flex-shrink: 0;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1F9BD9, #4a9fff);
      color: white;
      font-size: 1rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    /* No card padding to break out of: the pinned stage line keeps the list's width. */
    .appeal-flow {
      --panel-padding: 0px;
    }
    /* The line's background matches this page's, which is darker than a card in dark mode. */
    :host-context([data-theme="dark"]) .appeal-flow app-stage-line {
      --sl-bg: #1a2332;
    }
    .appeal-step-title:focus {
      outline: none;
    }
    .step-body h3 {
      font-size: 1.1rem;
      font-weight: 700;
      color: #1a1a1a;
      margin: 0 0 8px 0;
    }
    .step-body p {
      font-size: 0.95rem;
      color: #555;
      line-height: 1.6;
      margin: 0;
    }
    .have-questions {
      text-align: center;
      padding: 40px 24px;
      background: linear-gradient(135deg, rgba(31, 155, 217, 0.08), rgba(31, 155, 217, 0.08));
      border-radius: var(--radius-md);
      margin-bottom: 50px;
    }
    .have-questions h3 {
      font-size: 1.4rem;
      font-weight: 700;
      color: #1a1a1a;
      margin: 0 0 8px 0;
    }
    .have-questions p {
      font-size: 0.95rem;
      color: #555;
      margin: 0 0 20px 0;
    }
    .email-cta {
      display: inline-block;
      background: white;
      color: var(--accent-text);
      border: 1px solid #1F9BD9;
      padding: 14px 36px;
      font-size: 0.9rem;
      font-weight: 600;
      letter-spacing: 1px;
      text-decoration: none;
      border-radius: 3px;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .email-cta:hover {
      background: #1F9BD9;
      color: white;
    }
    .faqs-section {
      margin-top: 20px;
    }
    .faqs-section .form-header {
      margin-bottom: 30px;
    }
    .faqs-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .faq-item {
      background: #fff;
      border: 1px solid #e0e0e0;
      border-radius: var(--radius-sm);
      overflow: hidden;
      transition: border-color 0.2s ease;
    }
    .faq-item:hover {
      border-color: #1F9BD9;
    }
    .faq-item.open {
      border-color: #1F9BD9;
    }
    .faq-question {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 18px 22px;
      background: transparent;
      border: none;
      font-size: 0.95rem;
      font-weight: 600;
      color: #1a1a1a;
      text-align: left;
      cursor: pointer;
      transition: background 0.2s ease;
    }
    .faq-question:hover {
      background: #f8f8f8;
    }
    .faq-item.open .faq-question {
      background: #f0f8ff;
    }
    .faq-chevron {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      color: var(--accent-text);
    }
    /* Closed: a down chevron. Open: both arms level out into a minus sign. */
    .faq-arm {
      transform-box: view-box;
    }
    .faq-arm-l {
      transform-origin: 9px 12px;
    }
    .faq-arm-r {
      transform-origin: 15px 12px;
    }
    .faq-item.open .faq-arm-l {
      transform: translateY(0) scaleX(0.75) rotate(-45deg);
    }
    .faq-item.open .faq-arm-r {
      transform: translateY(0) scaleX(0.75) rotate(45deg);
    }
    @media (prefers-reduced-motion: no-preference) {
      .faq-arm {
        transition: transform 0.35s cubic-bezier(0.34, 1.4, 0.64, 1);
      }
    }
    .faq-answer {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.35s ease;
    }
    .faq-item.open .faq-answer {
      max-height: 500px;
    }
    .faq-answer p {
      padding: 0 22px 18px 22px;
      margin: 0;
      font-size: 0.9rem;
      color: #555;
      line-height: 1.6;
      border-top: 1px solid #eee;
    }
    .faq-item.open .faq-answer p {
      padding-top: 16px;
    }

    /* Map Section */
    .map-section {
      background: linear-gradient(180deg, #f0f4f8 0%, #e8eef5 50%, #f5f7fa 100%);
      padding-bottom: 60px;
      position: relative;
      overflow: hidden;
    }

    .map-section::before {
      content: '';
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 120px;
      height: 4px;
      background: linear-gradient(90deg, transparent, #1F9BD9, transparent);
      border-radius: 0 0 var(--radius-sm) var(--radius-sm);
    }

    .map-container {
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      height: 420px;
      border-radius: var(--radius-lg);
      overflow: hidden;
      box-shadow:
        0 24px 60px rgba(15, 35, 70, 0.12),
        0 8px 20px rgba(31, 155, 217, 0.08);
      border: 1px solid rgba(31, 155, 217, 0.1);
    }

    .map-container iframe {
      display: block;
      border-radius: var(--radius-lg);
    }

    .map-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 24px;
      padding: 48px 0 28px;
    }

    .map-title-group {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
    }

    .map-icon-badge {
      width: 52px;
      height: 52px;
      border-radius: var(--radius-md);
      background: linear-gradient(135deg, #1F9BD9 0%, #0d7ab8 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 6px 16px rgba(31, 155, 217, 0.3);
      margin-bottom: 4px;
    }

    .map-icon-badge svg {
      width: 26px;
      height: 26px;
      color: white;
      stroke-width: 2.2;
    }

    .map-header h2 {
      font-size: 2rem;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
      letter-spacing: -0.3px;
      position: relative;
      padding-bottom: 8px;
    }

    .map-header h2::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 48px;
      height: 3px;
      background: linear-gradient(90deg, #1F9BD9, #0d7ab8);
      border-radius: 3px;
    }

    .map-subtitle {
      font-size: 0.95rem;
      color: #6b7280;
      margin: 0;
      font-weight: 500;
      letter-spacing: 0.2px;
    }

    .address-card {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      background: linear-gradient(135deg, #ffffff 0%, #f8fbff 100%);
      padding: 18px 24px;
      border-radius: var(--radius-md);
      box-shadow:
        0 8px 24px rgba(15, 35, 70, 0.08),
        0 2px 6px rgba(31, 155, 217, 0.06);
      border: 1px solid rgba(31, 155, 217, 0.1);
      position: relative;
      overflow: hidden;
    }

    .address-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 4px;
      height: 100%;
      background: linear-gradient(180deg, #1F9BD9 0%, #0d7ab8 100%);
      border-radius: var(--radius-md) 0 0 var(--radius-md);
    }

    .address-card svg {
      width: 26px;
      height: 26px;
      flex-shrink: 0;
      color: var(--accent-text);
      margin-top: 2px;
    }

    .pin-shadow {
      fill: currentColor;
      stroke: none;
      opacity: 0.35;
    }

    @media (prefers-reduced-motion: no-preference) {
      .map-icon-badge svg { overflow: visible; }
      .map-icon-badge .pin-body,
      .map-icon-badge .pin-dot,
      .map-icon-badge .pin-shadow,
      .address-pin {
        transform-box: view-box;
        transform-origin: 12px 23px;
      }
      .map-icon-badge .pin-dot { transform-origin: 12px 10px; }
      .map-icon-badge:not(.in-view) .pin-body,
      .map-icon-badge:not(.in-view) .pin-shadow { opacity: 0; }
      .map-icon-badge.in-view .pin-body { animation: pinDrop 0.8s cubic-bezier(0.3, 0, 0.4, 1) 0.1s backwards; }
      .map-icon-badge.in-view .pin-dot { animation: pinDotPop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.75s backwards; }
      .map-icon-badge.in-view .pin-shadow { animation: pinShadow 0.8s ease-out 0.1s backwards; }
      .address-card:hover .address-pin { animation: pinHop 0.6s cubic-bezier(0.3, 0, 0.4, 1); }
    }

    @keyframes pinDrop {
      0% { translate: 0 -16px; opacity: 0; }
      45% { translate: 0 0; scale: 1.08 0.9; opacity: 1; }
      62% { translate: 0 -4px; scale: 0.97 1.04; }
      80% { translate: 0 0; scale: 1.02 0.98; }
      100% { translate: 0 0; scale: 1; }
    }
    @keyframes pinDotPop {
      from { scale: 0; }
      to { scale: 1; }
    }
    @keyframes pinShadow {
      0% { scale: 0.2 1; opacity: 0; }
      45% { scale: 1.2 1; opacity: 0.35; }
      100% { scale: 1 1; opacity: 0.35; }
    }
    @keyframes pinHop {
      0%, 100% { translate: 0 0; scale: 1; }
      35% { translate: 0 -5px; scale: 0.96 1.04; }
      65% { translate: 0 0; scale: 1.06 0.94; }
      82% { translate: 0 -1px; scale: 1; }
    }

    .address-text {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }

    .address-text p {
      margin: 0;
      font-size: 0.92rem;
      color: #4b5563;
      line-height: 1.45;
    }

    .address-line1 {
      font-weight: 600;
      color: #0f172a;
      font-size: 0.95rem;
    }

    @media (max-width: 768px) {
      .map-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
        padding: 32px 0 20px;
      }

      .map-header h2 {
        font-size: 1.5rem;
      }

      .address-card {
        width: 100%;
      }

      .map-container {
        height: 320px;
        border-radius: var(--radius-md);
        margin: 0 16px;
        width: calc(100% - 32px);
      }

      .map-container iframe {
        border-radius: var(--radius-md);
      }
    }

    /* Responsive Design */
    @media (max-width: 1024px) {
      .hero-grid {
        grid-template-columns: 1fr;
        gap: 30px;
        text-align: center;
      }

      .vertical-line {
        display: none;
      }

      .hero-left h1.appointment-hero-title {
        font-size: 3rem;
      }
    }

    @media (max-width: 768px) {
      .hero-section {
        padding: 80px 0;
      }

      .hero-left h1.appointment-hero-title {
        font-size: 2.5rem;
      }

      .hero-right p {
        font-size: 1rem;
      }

      .tabs {
        flex-direction: column;
      }

      .tab {
        border-bottom: 1px solid #e0e0e0;
        border-right: none;
      }

      .tab.active {
        border-bottom-color: #2c3e50;
      }

      .tab-separator {
        display: none;
      }

      .form-row {
        grid-template-columns: 1fr;
        gap: 0;
      }

      .appeal-step {
        flex-direction: row;
        padding: 18px 20px;
        gap: 16px;
      }
      .step-number {
        width: 34px;
        height: 34px;
        font-size: 0.9rem;
      }
      .step-body h3 {
        font-size: 1rem;
      }
      .step-body p {
        font-size: 0.9rem;
      }
      .have-questions {
        padding: 30px 20px;
      }
      .have-questions h3 {
        font-size: 1.2rem;
      }
      .faq-question {
        padding: 16px 18px;
        font-size: 0.9rem;
      }

      .form-header h2 {
        font-size: 2rem;
      }

      .form-section {
        padding: 60px 0 80px;
      }

      .map-container {
        height: 300px;
      }
    }

    @media (max-width: 480px) {
      .hero-section {
        padding: 60px 0;
      }

      .hero-left h1.appointment-hero-title {
        font-size: 2rem;
        letter-spacing: 2px;
      }

      .hero-right p {
        font-size: 0.95rem;
      }

      .form-header h2 {
        font-size: 1.6rem;
      }

      .form-subtitle {
        font-size: 0.8rem;
      }

      .form-submit button {
        padding: 12px 40px;
        font-size: 0.85rem;
      }

      .map-container {
        height: 250px;
      }
    }

    /* Home-style: loader, cursor, anims */
    @keyframes shimmerSweep{from{transform:translateX(-120%) skewX(-20deg)}to{transform:translateX(220%) skewX(-20deg)}}
    @keyframes rippleAnim{to{transform:scale(1);opacity:0}}
    @keyframes lineExpand{from{width:0;opacity:0}to{width:60px;opacity:1}}
    @keyframes upFade{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
    .page-wrap{}
    .loader{position:fixed;inset:0;background:linear-gradient(135deg,#080e1a,#82BCDC);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:32px;z-index:9999;transition:opacity .7s ease,visibility .7s ease,transform .7s ease;}
    .loader.out{opacity:0;visibility:hidden;transform:scale(1.06);pointer-events:none;}
    .loader-sphere{width:120px;height:120px;position:relative;display:flex;align-items:center;justify-content:center;}
    .sphere-ring{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(31,155,217,.35);}




    .sphere-core svg{width:30px;height:30px;}
    .loader-track{width:220px;height:3px;background:rgba(255,255,255,.08);border-radius:99px;overflow:hidden;}


    .anim-line{animation:lineExpand .8s ease-out both;}
    .anim-up{animation:upFade .7s cubic-bezier(.23,1,.32,1) both;opacity:0;}
    .a-d1{animation-delay:.15s;}
    .mag-btn{position:relative;overflow:hidden;transition:transform .25s ease;}
    .mag-btn::before{content:'';position:absolute;inset:0;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.2) 50%,transparent 60%);transform:translateX(-120%) skewX(-20deg);pointer-events:none;}
    .mag-btn:hover::before{animation:shimmerSweep .6s ease forwards;}
    .mag-btn:disabled{opacity:.6;cursor:not-allowed;transform:none !important;}

    /* Dark mode overrides */
    :host-context([data-theme="dark"]) .page-container { background: #1a2332; }
    :host-context([data-theme="dark"]) .tabs-section { background: #243447; border-bottom-color: #2d4156; }
    :host-context([data-theme="dark"]) .tab { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .tab:hover { color: #e4eaf0; background: #2a3d52; }
    :host-context([data-theme="dark"]) .tab.active { color: #e4eaf0; border-bottom-color: #4fc3f7; }
    :host-context([data-theme="dark"]) .tab-separator { background: #2d4156; }
    :host-context([data-theme="dark"]) .form-section { background: #1a2332; }
    :host-context([data-theme="dark"]) .form-header h2 { color: #e4eaf0; }
    :host-context([data-theme="dark"]) .form-subtitle { color: #9fb0c3 !important; }
    :host-context([data-theme="dark"]) .form-group input,
    :host-context([data-theme="dark"]) .form-group textarea { background: #243447; border-color: #2d4156; color: #e4eaf0; }
    :host-context([data-theme="dark"]) .form-group input:focus,
    :host-context([data-theme="dark"]) .form-group textarea:focus { border-color: #4fc3f7; }
    :host-context([data-theme="dark"]) .form-group input::placeholder,
    :host-context([data-theme="dark"]) .form-group textarea::placeholder { color: #a0b0c0; }
    :host-context([data-theme="dark"]) .select-trigger { background: #243447; border-color: #2d4156; }
    :host-context([data-theme="dark"]) .select-trigger:hover { border-color: #4fc3f7; }
    :host-context([data-theme="dark"]) .select-trigger span { color: #e4eaf0; }
    :host-context([data-theme="dark"]) .select-trigger span.placeholder { color: #a0b0c0; }
    :host-context([data-theme="dark"]) .dropdown-arrow { stroke: #8899aa; }
    :host-context([data-theme="dark"]) .select-dropdown { background: #2a3d52; box-shadow: 0 8px 24px rgba(0,0,0,0.5); }
    :host-context([data-theme="dark"]) .dropdown-item { color: #e4eaf0; border-bottom-color: #2d4156; }
    :host-context([data-theme="dark"]) .dropdown-item:hover,
    :host-context([data-theme="dark"]) .dropdown-item:focus-visible { background-color: #36506b; }
    :host-context([data-theme="dark"]) .dropdown-item:active { background-color: #2d4156; }
    :host-context([data-theme="dark"]) .form-submit button { background: #243447; color: #4fc3f7; border-color: #4fc3f7; }
    :host-context([data-theme="dark"]) .form-submit button:hover { background: transparent; color: #81d4fa; }
    :host-context([data-theme="dark"]) .appeal-step { background: #243447; border-left-color: #4fc3f7; }
    :host-context([data-theme="dark"]) .appeal-step:hover { background: #2a3d52; }
    :host-context([data-theme="dark"]) .step-body h3 { color: #e4eaf0; }
    :host-context([data-theme="dark"]) .step-body p { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .have-questions { background: rgba(79,195,247,0.08); }
    :host-context([data-theme="dark"]) .have-questions h3 { color: #e4eaf0; }
    :host-context([data-theme="dark"]) .have-questions p { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .email-cta { background: #243447; color: #4fc3f7; border-color: #4fc3f7; }
    :host-context([data-theme="dark"]) .email-cta:hover { background: #4fc3f7; color: #1a2332; }
    :host-context([data-theme="dark"]) .faq-item { background: #243447; border-color: #2d4156; }
    :host-context([data-theme="dark"]) .faq-item:hover { border-color: #4fc3f7; }
    :host-context([data-theme="dark"]) .faq-item.open { border-color: #4fc3f7; }
    :host-context([data-theme="dark"]) .faq-question { color: #e4eaf0; }
    :host-context([data-theme="dark"]) .faq-question:hover { background: #2a3d52; }
    :host-context([data-theme="dark"]) .faq-item.open .faq-question { background: rgba(79,195,247,0.08); }
    :host-context([data-theme="dark"]) .faq-answer p { color: #9fb0c3; border-top-color: #2d4156; }
    :host-context([data-theme="dark"]) .map-section { background: linear-gradient(180deg, #1a2332 0%, #243447 50%, #1a2332 100%); }
    :host-context([data-theme="dark"]) .map-header h2 { color: #e4eaf0; }
    :host-context([data-theme="dark"]) .map-subtitle { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .address-card { background: #243447; border-color: #2d4156; box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
    :host-context([data-theme="dark"]) .address-text p { color: #9fb0c3; }
    :host-context([data-theme="dark"]) .address-line1 { color: #e4eaf0 !important; }
    :host-context([data-theme="dark"]) .map-container { box-shadow: 0 24px 60px rgba(0,0,0,0.4); border-color: #2d4156; }
      /* ── Shared button look (variables live in styles.css) ── */
      .form-submit button, .email-cta {
        display: inline-flex; align-items: center; justify-content: center; gap: 8px;
        min-height: var(--btn-height); padding: 0 28px; border-radius: var(--btn-radius);
        font-size: var(--btn-font-size); font-weight: var(--btn-font-weight);
        letter-spacing: normal; text-transform: none; text-decoration: none; line-height: 1.2;
        background: var(--btn-primary-bg); background-image: none; color: var(--btn-primary-text);
        border: 1.5px solid var(--btn-primary-bg); box-shadow: none;
      }
      .form-submit button:hover, .email-cta:hover {
        background: var(--btn-primary-bg-hover); border-color: var(--btn-primary-bg-hover);
        color: var(--btn-primary-text); box-shadow: 0 8px 20px rgba(15, 90, 133, 0.25);
      }
      :host-context([data-theme="dark"]) .form-submit button, :host-context([data-theme="dark"]) .email-cta { background: var(--btn-primary-bg); color: var(--btn-primary-text); border-color: var(--btn-primary-bg); }
      :host-context([data-theme="dark"]) .form-submit button:hover, :host-context([data-theme="dark"]) .email-cta:hover { background: var(--btn-primary-bg-hover); border-color: var(--btn-primary-bg-hover); color: var(--btn-primary-text); }
      .form-submit button:disabled, .form-submit button:disabled:hover { background: var(--btn-primary-bg); opacity: 0.6; box-shadow: none; }
      /* ── Shared page banner (variables live in styles.css): same height, title size and left alignment on laptops ── */
      @media (min-width: 992px) {
        .hero-section { height: auto; min-height: var(--banner-min-height); display: flex; align-items: center; }
        .report-hero-title, .appointment-hero-title, .appeal-hero-title { font-size: var(--banner-title-size); text-align: left; }
      }
      /* ── Shared section titles and spacing (variables live in styles.css) ── */
      .form-header h2 {
        font-size: var(--section-title-size);
        font-weight: var(--section-title-weight);
        color: var(--section-title-color);
        letter-spacing: var(--section-title-tracking);
        line-height: var(--section-title-line);
      }
      .form-section {
        padding-top: var(--section-space);
        padding-bottom: var(--section-space);
      }

      /* ── Shared card look (variables live in styles.css) ── */
      .address-card, .faq-item { border-radius: var(--card-radius) !important; border: var(--card-border); box-shadow: var(--card-shadow); }
      .address-card { padding: var(--card-padding); }



  `]
})
export class StepsComponent implements OnInit, AfterViewInit {
  private destroyRef = inject(DestroyRef);
  private readonly i18n = inject(I18nService);

  activeTab = signal<'report' | 'appointment' | 'appeal'>('report');
  appealStepIds = ['1', '2', '3', '4', '5'];
  protected readonly appealStages: Stage[] = this.appealStepIds.map((n) => ({
    labelKey: `appealSteps.steps.${n}.title`,
    target: `appeal-step-${n}`,
  }));
  faqIds = ['1', '2', '3', '4', '5'];
  openFaqId = signal<string | null>(null);

  departmentOpenReport = signal(false);
  departmentOpenAppointment = signal(false);
  departmentOpenAppeal = signal(false);
  meetingOpen = signal(false);
  visitOpen = signal(false);

  selectedDepartmentReport = signal('');
  selectedDepartmentAppointment = signal('');
  selectedDepartmentAppeal = signal('');
  selectedMeeting = signal('');
  selectedVisit = signal('');
  isSendingReport = signal(false);
  isSendingAppointment = signal(false);
  toastMessage = signal<string | null>(null);
  toastType = signal<'success' | 'error'>('success');
  private toastTimeout?: ReturnType<typeof setTimeout>;

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const tab = params['tab'];
      if (tab === 'report' || tab === 'appointment' || tab === 'appeal') {
        this.activeTab.set(tab);
      }
    });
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

  selectDepartment(form: string, value: string, event: Event) {
    event.stopPropagation();
    const label = (event.target as HTMLElement).textContent?.trim() || '';
    if (form === 'report') {
      this.selectedDepartmentReport.set(label);
      this.departmentOpenReport.set(false);
    } else if (form === 'appointment') {
      this.selectedDepartmentAppointment.set(label);
      this.departmentOpenAppointment.set(false);
    } else if (form === 'appeal') {
      this.selectedDepartmentAppeal.set(label);
      this.departmentOpenAppeal.set(false);
    }
  }

  selectMeeting(value: string, event: Event) {
    event.stopPropagation();
    const label = (event.target as HTMLElement).textContent?.trim() || '';
    this.selectedMeeting.set(label);
    this.meetingOpen.set(false);
  }

  selectVisit(value: string, event: Event) {
    event.stopPropagation();
    const label = (event.target as HTMLElement).textContent?.trim() || '';
    this.selectedVisit.set(label);
    this.visitOpen.set(false);
  }

  toggleDepartment(form: string) {
    if (form === 'report') {
      this.departmentOpenReport.update(v => !v);
      this.departmentOpenAppointment.set(false);
      this.departmentOpenAppeal.set(false);
    } else if (form === 'appointment') {
      this.departmentOpenAppointment.update(v => !v);
      this.departmentOpenReport.set(false);
      this.departmentOpenAppeal.set(false);
    } else if (form === 'appeal') {
      this.departmentOpenAppeal.update(v => !v);
      this.departmentOpenReport.set(false);
      this.departmentOpenAppointment.set(false);
    }
    this.meetingOpen.set(false);
    this.visitOpen.set(false);
  }

  closeDropdowns() {
    this.departmentOpenReport.set(false);
    this.departmentOpenAppointment.set(false);
    this.departmentOpenAppeal.set(false);
    this.meetingOpen.set(false);
    this.visitOpen.set(false);
  }

  toggleMeeting() {
    this.meetingOpen.update(v => !v);
    this.departmentOpenReport.set(false);
    this.departmentOpenAppointment.set(false);
    this.departmentOpenAppeal.set(false);
    this.visitOpen.set(false);
  }

  toggleVisit() {
    this.visitOpen.update(v => !v);
    this.departmentOpenReport.set(false);
    this.departmentOpenAppointment.set(false);
    this.departmentOpenAppeal.set(false);
    this.meetingOpen.set(false);
  }

  toggleFaq(id: string) {
    this.openFaqId.update(current => (current === id ? null : id));
  }

  showToast(message: string, type: 'success' | 'error' = 'success') {
    this.toastMessage.set(message);
    this.toastType.set(type);
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastMessage.set(null);
    }, 5000);
  }

  sendReport(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const name = (form.querySelector('input[type="text"]') as HTMLInputElement)?.value || '';
    const email = (form.querySelector('input[type="email"]') as HTMLInputElement)?.value || '';
    const message = (form.querySelector('textarea') as HTMLTextAreaElement)?.value || '';
    const department = this.selectedDepartmentReport();

    this.isSendingReport.set(true);
    emailjs
      .send(
        EMAILJS_SERVICE_ID,
        EMAILJS_COMPLAINT_TEMPLATE_ID,
        {
          from_name: name,
          from_email: email,
          department,
          message,
        },
        EMAILJS_PUBLIC_KEY,
      )
      .then(() => {
        this.showToast(this.i18n.translate('steps.toast.reportSent'), 'success');
        form.reset();
        this.selectedDepartmentReport.set('');
      })
      .catch((error) => {
        console.error('EmailJS error:', error);
        this.showToast(this.i18n.translate('steps.toast.reportFailed'), 'error');
      })
      .finally(() => {
        this.isSendingReport.set(false);
      });
  }

  sendAppointment(event: Event) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const name = (form.querySelector('input[type="text"]') as HTMLInputElement)?.value || '';
    const email = (form.querySelector('input[type="email"]') as HTMLInputElement)?.value || '';
    const message = (form.querySelector('textarea') as HTMLTextAreaElement)?.value || '';
    const department = this.selectedDepartmentAppointment();
    const meeting = this.selectedMeeting();
    const visit = this.selectedVisit();

    this.isSendingAppointment.set(true);
    emailjs
      .send(
        EMAILJS_SERVICE_ID,
        EMAILJS_APPOINTMENT_TEMPLATE_ID,
        {
          from_name: name,
          from_email: email,
          department,
          meeting,
          visit,
          message,
        },
        EMAILJS_PUBLIC_KEY,
      )
      .then(() => {
        this.showToast(this.i18n.translate('steps.toast.appointmentSent'), 'success');
        form.reset();
        this.selectedDepartmentAppointment.set('');
        this.selectedMeeting.set('');
        this.selectedVisit.set('');
      })
      .catch((error) => {
        console.error('EmailJS error:', error);
        this.showToast(this.i18n.translate('steps.toast.appointmentFailed'), 'error');
      })
      .finally(() => {
        this.isSendingAppointment.set(false);
      });
  }
}
