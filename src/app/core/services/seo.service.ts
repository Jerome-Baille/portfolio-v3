import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

const SITE_URL = 'https://jerome-baille.fr';
const MAX_DESCRIPTION_LENGTH = 155;

interface PageSeo {
  title: string;
  description: string;
  /** Path of the page, without query parameters */
  path: string;
  /** Set to false for error pages, so that search engines ignore them */
  index?: boolean;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private document = inject(DOCUMENT);

  update({ title, description, path, index = true }: PageSeo): void {
    const url = `${SITE_URL}${path}`;
    const summary = this.truncate(description);

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: summary });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: summary });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: summary });
    this.meta.updateTag({ name: 'twitter:url', content: url });

    if (index) {
      this.meta.removeTag('name="robots"');
      this.setCanonical(url);
    } else {
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
      this.document.head.querySelector('link[rel="canonical"]')?.remove();
    }
  }

  private setCanonical(url: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }

  private truncate(text: string): string {
    if (text.length <= MAX_DESCRIPTION_LENGTH) return text;
    const cut = text.slice(0, MAX_DESCRIPTION_LENGTH);
    return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
  }
}

/**
 * Route titles are translation keys (e.g. 'SEO.HOME') holding a TITLE and a DESCRIPTION.
 * Routes without a title, such as the project page, call SeoService themselves.
 */
@Injectable({ providedIn: 'root' })
export class SeoTitleStrategy extends TitleStrategy {
  private seo = inject(SeoService);
  private translate = inject(TranslateService);
  private snapshot?: RouterStateSnapshot;

  constructor() {
    super();
    this.translate.onLangChange.subscribe(() => {
      if (this.snapshot) this.updateTitle(this.snapshot);
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.snapshot = snapshot;
    const key = this.buildTitle(snapshot);
    if (!key) return;

    this.seo.update({
      title: this.translate.instant(`${key}.TITLE`),
      description: this.translate.instant(`${key}.DESCRIPTION`),
      path: snapshot.url.split(/[?#]/)[0],
      index: key !== 'SEO.NOT_FOUND'
    });
  }
}
