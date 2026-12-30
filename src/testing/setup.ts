/** Run before the tests: browser features missing from jsdom, and mocks removed after each test */
window.matchMedia ??= (media: string) => ({ matches: false, media, addListener: () => undefined, removeListener: () => undefined }) as unknown as MediaQueryList;

window.IntersectionObserver ??= class {
  observe(): void { /* Never notifies: tests that need it replace this class */ }
  disconnect(): void { /* Nothing to stop */ }
} as unknown as typeof IntersectionObserver;

window.AnimationEvent ??= class extends Event {} as unknown as typeof AnimationEvent;

afterEach(() => {
  vi.restoreAllMocks();
});
