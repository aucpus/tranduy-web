export function initCarousels(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-carousel]').forEach((wrap) => {
    const track = wrap.querySelector<HTMLElement>('.carousel-track')!;
    const n = track.children.length;
    if (n < 2) return;
    const counter = wrap.querySelector('.carousel-counter')!;
    let i = 0;
    const goTo = (k: number) => { i = (k + n) % n; track.style.transform = `translateX(${-100 * i}%)`; counter.textContent = `${i + 1} / ${n}`; };
    wrap.querySelector('[data-prev]')!.addEventListener('click', () => goTo(i - 1));
    wrap.querySelector('[data-next]')!.addEventListener('click', () => goTo(i + 1));
    let x0: number | null = null;
    wrap.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
    wrap.addEventListener('pointerup', (e) => {
      if (x0 == null) return; const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) goTo(i + (dx < 0 ? 1 : -1));
    });
  });
}
