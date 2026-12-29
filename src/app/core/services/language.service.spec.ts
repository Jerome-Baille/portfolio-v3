import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { throwError } from 'rxjs';
import { provideTesting } from '../../../testing';
import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let browserLanguage: string;

  function create(): LanguageService {
    TestBed.configureTestingModule({ providers: provideTesting() });
    spyOn(TestBed.inject(TranslateService), 'getBrowserLang').and.returnValue(browserLanguage);
    const service = TestBed.inject(LanguageService);
    service.initialize().subscribe();
    return service;
  }

  beforeEach(() => localStorage.removeItem('language'));

  afterEach(() => {
    localStorage.removeItem('language');
    document.documentElement.lang = 'en';
  });

  it('should follow the browser, in English when it is neither French nor English', () => {
    browserLanguage = 'pt';
    expect(create().current()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('should prefer the language chosen by the visitor', () => {
    browserLanguage = 'en';
    localStorage.setItem('language', 'fr');
    expect(create().current()).toBe('fr');
  });

  it('should ignore an unknown stored value', () => {
    browserLanguage = 'fr';
    localStorage.setItem('language', 'xx');
    expect(create().current()).toBe('fr');
  });

  it('should change the language, tell the components and remember it', () => {
    browserLanguage = 'fr';
    const service = create();
    const languages: string[] = [];
    service.language$.subscribe(language => languages.push(language));

    service.change('en');

    expect(languages).toEqual(['fr', 'en']);
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem('language')).toBe('en');
  });

  it('should keep the current language when the other one cannot be loaded', () => {
    browserLanguage = 'fr';
    const service = create();
    spyOn(console, 'error');
    spyOn(TestBed.inject(TranslateService), 'use').and.returnValue(throwError(() => new Error('offline')));

    service.change('en');

    expect(service.current()).toBe('fr');
    expect(localStorage.getItem('language')).toBeNull();
  });
});
