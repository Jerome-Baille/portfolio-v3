interface Translations {
  [key: string]: string | string[] | Translations;
}

describe('Translations', () => {
  const load = async (lang: string): Promise<Translations> => (await fetch(`/assets/i18n/${lang}.json`)).json();

  /** Every key with the parameters its text expects, e.g. 'CONTACT.ERRORS.MIN_LENGTH {{length}}' */
  const describeKeys = (translations: Translations, prefix = ''): string[] =>
    Object.entries(translations).flatMap(([key, value]) =>
      typeof value === 'object' && !Array.isArray(value)
        ? describeKeys(value, `${prefix}${key}.`)
        : [[prefix + key, ...(String(value).match(/{{\s*\w+\s*}}/g) ?? []).sort()].join(' ')]
    );

  it('should have the same keys and parameters in French and English', async () => {
    const [fr, en] = await Promise.all([load('fr'), load('en')]);

    expect(describeKeys(fr).length).toBeGreaterThan(0);
    expect(describeKeys(fr).sort()).toEqual(describeKeys(en).sort());
  });
});
