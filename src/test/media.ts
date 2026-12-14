/** jsdom no trae matchMedia: este doble responde a prefers-reduced-motion según lo que fije el test. */
let reduced = true;

export function setReducedMotion(value: boolean) {
  reduced = value;
  window.matchMedia = (query: string) => {
    const wantsReduce = query.includes("prefers-reduced-motion: reduce");
    const wantsNoPref = query.includes("prefers-reduced-motion: no-preference");
    const matches = wantsReduce ? reduced : wantsNoPref ? !reduced : false;
    return {
      matches,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    } as MediaQueryList;
  };
}
