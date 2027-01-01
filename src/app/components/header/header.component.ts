import { Component, inject, signal, computed, HostListener, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { filter, debounceTime, Subject, switchMap, of, catchError } from 'rxjs';
import { IconComponent } from '../icon/icon.component';
import { PreloadOnHoverDirective } from '../../directives/preload-on-hover.directive';
import { I18nPipe } from '../../i18n/i18n.pipe';
import { I18nService, LanguageCode } from '../../i18n/i18n.service';

interface SearchPageResult {
  route: string;
  label: string;
}

interface SearchablePage {
  route: string;
  /** Translation key of the page's name, as the menu and breadcrumb show it. */
  labelKey: string;
  /** Extra words that find the page, in French and English. */
  keywords: string[];
}

interface SearchNewsResult {
  id: number;
  title: string;
  date: string;
  category: string;
}

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterLink, RouterLinkActive, IconComponent, PreloadOnHoverDirective, I18nPipe],
  host: {
    'document:keydown.escape': 'onEscapeKey()'
  },
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements AfterViewInit {
  isCourtDropdownOpen = signal(false);
  isStepsDropdownOpen = signal(false);
  isLangDropdownOpen = signal(false);
  isMobileMenuOpen = signal(false);
  isScrolled = signal(false);
  sliderLeft = signal(0);
  sliderWidth = signal(0);

  // Search state
  isSearchOpen = signal(false);
  searchQuery = signal('');
  searchPageResults = signal<SearchPageResult[]>([]);
  searchNewsResults = signal<SearchNewsResult[]>([]);
  isSearching = signal(false);
  private readonly searchSubject = new Subject<string>();
  private newsCache: SearchNewsResult[] = [];
  private newsCacheLoaded = false;

  // Dark mode
  isDarkMode = signal(false);
  /** True once the visitor has used the switch, so the icon only animates on a click, not on page load. */
  themeAnimated = signal(false);

  // Scroll throttle
  private scrollRafId: number | null = null;

  @ViewChild('navMenu') navMenu!: ElementRef<HTMLUListElement>;
  @ViewChild('searchInput') searchInput?: ElementRef<HTMLInputElement>;

  readonly languages: { code: LanguageCode; label: string; flag: string }[] = [
    { code: 'en', label: 'Anglais', flag: '🇬🇧' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'de', label: 'Allemand', flag: '🇩🇪' },
    { code: 'it', label: 'Italien', flag: '🇮🇹' },
    { code: 'es', label: 'Espagnol', flag: '🇪🇸' },
    { code: 'pt', label: 'Portugais', flag: '🇵🇹' },
    { code: 'sw', label: 'Swahili', flag: '🇹🇿' },
    { code: 'ln', label: 'Lingala', flag: '🇨🇩' },
    { code: 'ts', label: 'Tshiluba', flag: '🇨🇩' },
    { code: 'kg', label: 'Kikongo', flag: '🇨🇩' }
  ];

  private readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://patient-wonder-production.up.railway.app/api/posts';

  private readonly searchablePages: SearchablePage[] = [
    { route: '/', labelKey: 'header.nav.home', keywords: ['home', 'accueil', 'main', 'principal'] },
    { route: '/presentation', labelKey: 'header.nav.presentation', keywords: ['presentation', 'about', 'mission', 'pr\u00e9sentation'] },
    { route: '/judges', labelKey: 'judges.title', keywords: ['judges', 'juges', 'magistrats', 'magistrates', 'conseillers'] },
    { route: '/administrative-courts', labelKey: 'header.nav.administrativeCourts', keywords: ['courts', 'cours', 'administratives', 'cour', 'appel'] },
    { route: '/administrative-tribunals', labelKey: 'header.nav.administrativeTribunals', keywords: ['tribunals', 'tribunaux', 'administratifs'] },
    { route: '/reforms', labelKey: 'header.nav.reforms', keywords: ['reforms', 'r\u00e9formes', 'reform'] },
    { route: '/international-relations', labelKey: 'header.nav.international', keywords: ['international', 'relations', 'cooperation'] },
    { route: '/audiences', labelKey: 'header.nav.audiences', keywords: ['audiences', 'audience', 'hearing', 'hearings', 'r\u00f4le'] },
    { route: '/steps', labelKey: 'header.nav.steps', keywords: ['steps', '\u00e9tapes', 'd\u00e9marches', 'filing', 'procedures', 'appointment', 'rendez-vous'] },
    { route: '/news', labelKey: 'header.nav.news', keywords: ['news', 'actualit\u00e9s', 'articles', 'nouvelles'] },
    { route: '/publications', labelKey: 'header.nav.publications', keywords: ['publications', 'journal', 'officiel', 'documents'] },
    { route: '/history', labelKey: 'history.title', keywords: ['history', 'historique', 'histoire'] },
  ];

  logoSrc = computed(() => 'assets/new-logo-160.webp');
  /** Strips of the rippling flag, pole side first. */
  protected readonly flagStrips = Array.from({ length: 12 }, (_, k) => k);

  constructor() {
    // Init dark mode from DOM (already set by index.html script)
    if (typeof document !== 'undefined') {
      this.isDarkMode.set(
        document.documentElement.getAttribute('data-theme') === 'dark'
      );
    }
    if (typeof window !== 'undefined') {
      this.isScrolled.set(window.scrollY > 60);
    }
    // Debounced news search
    this.searchSubject.pipe(
      debounceTime(300),
      switchMap((q) => this.searchNews(q))
    ).subscribe((results) => {
      this.searchNewsResults.set(results);
      this.isSearching.set(false);
    });
  }

  ngAfterViewInit(): void {
    // Update slider position after route changes
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => {
        setTimeout(() => this.updateSliderToActive(), 100);
      });
    // Initial positioning
    setTimeout(() => this.updateSliderToActive(), 300);
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (this.scrollRafId !== null) return;
    this.scrollRafId = requestAnimationFrame(() => {
      this.scrollRafId = null;
      if (typeof window === 'undefined') return;
      const scrollY = window.scrollY;
      const current = this.isScrolled();
      if (current && scrollY < 20) {
        this.isScrolled.set(false);
      } else if (!current && scrollY > 80) {
        this.isScrolled.set(true);
      }
    });
  }

  onNavHover(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement;
    if (!target || !this.navMenu?.nativeElement) return;
    const menuRect = this.navMenu.nativeElement.getBoundingClientRect();
    const itemRect = target.getBoundingClientRect();
    this.sliderLeft.set(itemRect.left - menuRect.left);
    this.sliderWidth.set(itemRect.width);
  }

  onNavLeave(): void {
    this.updateSliderToActive();
  }

  private updateSliderToActive(): void {
    if (!this.navMenu?.nativeElement) return;
    const menu = this.navMenu.nativeElement;
    const activeLink = menu.querySelector('.nav-link.active') as HTMLElement | null;
    if (!activeLink) {
      this.sliderWidth.set(0);
      return;
    }
    const menuRect = menu.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    this.sliderLeft.set(linkRect.left - menuRect.left);
    this.sliderWidth.set(linkRect.width);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const clickedInsideNavDropdown = target.closest('.dropdown');
    const clickedInsideLangDropdown = target.closest('.lang-dropdown-wrapper');
    if (!clickedInsideNavDropdown && !clickedInsideLangDropdown) {
      this.closeDropdowns();
    }
  }

  onEscapeKey() {
    if (this.isSearchOpen()) {
      this.closeSearch();
      return;
    }
    this.closeDropdowns();
    this.closeMobileMenu();
  }

  toggleCourtDropdown() {
    this.isCourtDropdownOpen.set(!this.isCourtDropdownOpen());
    this.isStepsDropdownOpen.set(false);
  }

  toggleStepsDropdown() {
    this.isStepsDropdownOpen.set(!this.isStepsDropdownOpen());
    this.isCourtDropdownOpen.set(false);
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen.set(!this.isMobileMenuOpen());
    this.syncBodyMenuState();
    if (!this.isMobileMenuOpen()) {
      this.closeDropdowns();
    }
  }

  closeDropdowns() {
    this.isCourtDropdownOpen.set(false);
    this.isStepsDropdownOpen.set(false);
    this.isLangDropdownOpen.set(false);
  }

  toggleLangDropdown() {
    this.isLangDropdownOpen.set(!this.isLangDropdownOpen());
    this.isCourtDropdownOpen.set(false);
    this.isStepsDropdownOpen.set(false);
  }

  closeMobileMenu() {
    this.isMobileMenuOpen.set(false);
    this.syncBodyMenuState();
    this.closeDropdowns();
  }

  private syncBodyMenuState() {
    if (typeof document === 'undefined') {
      return;
    }
    document.body.classList.toggle('menu-open', this.isMobileMenuOpen());
  }

  navigateToAppointment() {
    this.closeDropdowns();
    this.closeMobileMenu();
    this.router.navigate(['/appointment']);
    this.scrollToTop();
  }

  onNavLinkClick() {
    this.closeMobileMenu();
    this.scrollToTop();
  }

  onDropdownLinkClick() {
    this.closeMobileMenu();
    this.scrollToTop();
  }

  private scrollToTop() {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  setLanguage(lang: LanguageCode) {
    void this.i18n.setLanguage(lang);
    this.isLangDropdownOpen.set(false);
  }

  activeLang() {
    return this.i18n.activeLang();
  }

  currentLanguageLabel(): string {
    const lang = this.i18n.activeLang();
    return this.languages.find((l) => l.code === lang)?.label ?? 'Anglais';
  }

  // --- Dark mode ---
  toggleTheme(): void {
    this.themeAnimated.set(true);
    const next = !this.isDarkMode();
    this.isDarkMode.set(next);
    if (typeof document !== 'undefined') {
      if (next) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    }
  }

  // --- Search ---
  toggleSearch(): void {
    const willOpen = !this.isSearchOpen();
    this.isSearchOpen.set(willOpen);
    if (willOpen) {
      this.closeDropdowns();
      setTimeout(() => this.searchInput?.nativeElement.focus(), 50);
    } else {
      this.clearSearch();
    }
  }

  closeSearch(): void {
    this.isSearchOpen.set(false);
    this.clearSearch();
  }

  clearSearch(): void {
    this.searchQuery.set('');
    this.searchPageResults.set([]);
    this.searchNewsResults.set([]);
    this.isSearching.set(false);
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
    const q = value.trim().toLowerCase();
    if (q.length < 2) {
      this.searchPageResults.set([]);
      this.searchNewsResults.set([]);
      this.isSearching.set(false);
      return;
    }
    // Instant: filter pages
    // Pages are named in the visitor's language; the French and English
    // keywords still find them whatever the language.
    this.searchPageResults.set(
      this.searchablePages
        .map((p) => ({ page: p, label: this.i18n.translate(p.labelKey) }))
        .filter(
          ({ page, label }) =>
            label.toLowerCase().includes(q) ||
            page.keywords.some((k) => k.includes(q))
        )
        .slice(0, 5)
        .map(({ page, label }) => ({ route: page.route, label }))
    );
    // Debounced: search news
    this.isSearching.set(true);
    this.searchSubject.next(q);
  }

  onSearchResultClick(): void {
    this.closeSearch();
    this.scrollToTop();
  }

  private searchNews(query: string) {
    if (query.length < 2) return of([]);
    // Use cached data if available
    if (this.newsCacheLoaded) {
      return of(this.filterNewsCache(query));
    }
    return this.http.get<{ posts?: Array<{ id: number; title?: string | null; category?: string | null; date?: string | null }> }>(this.apiUrl).pipe(
      switchMap((response) => {
        const posts = response?.posts ?? [];
        this.newsCache = posts.map((p) => ({
          id: p.id,
          title: p.title?.trim() || 'Untitled',
          date: this.formatSearchDate(p.date),
          category: p.category?.trim() || 'General',
        }));
        this.newsCacheLoaded = true;
        return of(this.filterNewsCache(query));
      }),
      catchError(() => of([]))
    );
  }

  private filterNewsCache(query: string): SearchNewsResult[] {
    return this.newsCache
      .filter((a) =>
        a.title.toLowerCase().includes(query) ||
        a.category.toLowerCase().includes(query)
      )
      .slice(0, 5);
  }

  private formatSearchDate(dateValue?: string | null): string {
    if (!dateValue) return '';
    const parsed = new Date(dateValue);
    if (Number.isNaN(parsed.getTime())) return '';
    return new Intl.DateTimeFormat(this.i18n.activeLang(), {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  }
}
