import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Observable, catchError, defer, distinctUntilChanged, map, of, startWith, tap } from 'rxjs';

export const LANGUAGES = ['fr', 'en'] as const;
export type Language = typeof LANGUAGES[number];

const STORAGE_KEY = 'language';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private translate = inject(TranslateService);
  private document = inject(DOCUMENT);

  readonly current = signal<Language>(this.preferredLanguage());

  /** Emits the current language, then each change: contents coming from the API are loaded again */
  readonly language$: Observable<string> = defer(() =>
    this.translate.onLangChange.pipe(
      map(event => event.lang),
      startWith(this.translate.getCurrentLang() ?? this.current()),
      distinctUntilChanged()
    )
  );

  /** Loads the language chosen by the visitor or, failing that, the one of the browser */
  initialize(): Observable<unknown> {
    return this.load(this.current());
  }

  change(language: Language): void {
    if (language === this.current()) return;

    this.load(language).subscribe(loaded => {
      if (loaded) this.store(language);
    });
  }

  private load(language: Language): Observable<boolean> {
    return this.translate.use(language).pipe(
      tap(() => {
        this.current.set(language);
        this.document.documentElement.lang = language;
      }),
      map(() => true),
      catchError(error => {
        console.error('Error loading translations:', error);
        return of(false); // Do not block the application
      })
    );
  }

  private preferredLanguage(): Language {
    const stored = this.read();
    if (stored) return stored;
    return this.translate.getBrowserLang() === 'fr' ? 'fr' : 'en';
  }

  // The storage may be unavailable (blocked by the browser): the choice is then not remembered

  private read(): Language | undefined {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return LANGUAGES.find(language => language === stored);
    } catch {
      return undefined;
    }
  }

  private store(language: Language): void {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Nothing to do
    }
  }
}
