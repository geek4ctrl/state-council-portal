import { Injectable, inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { filter } from 'rxjs/operators';
import { I18nService } from '../i18n/i18n.service';

export interface PageMetadata {
  title: string;
  description: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private i18n = inject(I18nService);

  private readonly baseTitle = 'Conseil d\'État - République Démocratique du Congo';
  private readonly baseUrl = 'https://conseildetat.cd';
  /** Translation key of the description used when a page sets none. */
  private readonly defaultDescriptionKey = 'home.explainer.aside.body';
  /** Shared preview image (1200 x 630) for pages without their own. */
  private readonly defaultImage = 'https://conseildetat.cd/assets/og-image.jpg';

  constructor() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.updateCanonicalUrl(event.urlAfterRedirects);
        this.updateRouteMetadata();
      });
  }

  private updateRouteMetadata(): void {
    let route = this.activatedRoute.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const data = route.snapshot.data;
    // Pages whose title depends on their content (a section, a member, an article) set it themselves.
    if (data['seoManaged']) return;
    const titleKey = data['titleKey'] as string | undefined;
    const descriptionKey = data['descriptionKey'] as string | undefined;

    const title = titleKey ? this.i18n.translate(titleKey) : '';
    const description = this.i18n.translate(descriptionKey ?? this.defaultDescriptionKey);

    this.updateMetadata({ title, description });
  }

  updateMetadata(metadata: PageMetadata): void {
    metadata = { ...metadata, description: SeoService.toDescription(metadata.description) };
    // Update title
    const fullTitle = metadata.title
      ? `${metadata.title} | ${this.baseTitle}`
      : this.baseTitle;
    this.titleService.setTitle(fullTitle);

    // Update description
    this.metaService.updateTag({
      name: 'description',
      content: metadata.description
    });

    // Update keywords if provided
    if (metadata.keywords) {
      this.metaService.updateTag({
        name: 'keywords',
        content: metadata.keywords
      });
    }

    // Update Open Graph tags
    this.metaService.updateTag({
      property: 'og:title',
      content: metadata.ogTitle || fullTitle
    });
    this.metaService.updateTag({
      property: 'og:description',
      content: metadata.ogDescription || metadata.description
    });

    this.metaService.updateTag({
      property: 'og:image',
      content: metadata.ogImage || this.defaultImage
    });

    if (metadata.ogUrl) {
      this.metaService.updateTag({
        property: 'og:url',
        content: `${this.baseUrl}${metadata.ogUrl}`
      });
    }

    // Update Twitter Card tags
    this.metaService.updateTag({
      name: 'twitter:title',
      content: metadata.ogTitle || fullTitle
    });
    this.metaService.updateTag({
      name: 'twitter:description',
      content: metadata.ogDescription || metadata.description
    });

    this.metaService.updateTag({
      name: 'twitter:image',
      content: metadata.ogImage || this.defaultImage
    });
  }

  /**
   * A search-result-sized description: line breaks and markup removed, cut at a word
   * near 160 characters. The build step (scripts/seo-pages.mjs) applies the same rule.
   */
  static toDescription(text: string, max = 160): string {
    const clean = (text || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (clean.length <= max) return clean;
    const cut = clean.slice(0, max - 1);
    const space = cut.lastIndexOf(' ');
    return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.]+$/, '') + '…';
  }

  private updateCanonicalUrl(url: string): void {
    // Query strings and #anchors are not separate pages
    const path = url.split(/[?#]/)[0] || '/';
    const canonicalUrl = `${this.baseUrl}${path === '/' ? '/' : path.replace(/\/$/, '')}`;

    // Remove existing canonical link
    const existingLink = document.querySelector('link[rel="canonical"]');
    if (existingLink) {
      existingLink.setAttribute('href', canonicalUrl);
    } else {
      // Create new canonical link
      const link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      link.setAttribute('href', canonicalUrl);
      document.head.appendChild(link);
    }

    // Update og:url
    this.metaService.updateTag({
      property: 'og:url',
      content: canonicalUrl
    });
    this.metaService.updateTag({
      name: 'twitter:url',
      content: canonicalUrl
    });
  }

  addStructuredData(data: any): void {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    document.head.appendChild(script);
  }

  removeStructuredData(): void {
    const scripts = document.head.querySelectorAll('script[type="application/ld+json"]');
    scripts.forEach(script => {
      // Don't remove the main organization schema
      if (!script.textContent?.includes('GovernmentOrganization')) {
        script.remove();
      }
    });
  }
}
