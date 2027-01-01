// Types the note in the design once: each line shows its Markdown, then turns into finished text.
const doc = document.querySelector('.doc');
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function play() {
  const lines = [...doc.children].map((el) => ({ el, html: el.innerHTML, md: el.dataset.md }));
  const caret = document.createElement('em');
  doc.style.minHeight = `${doc.offsetHeight}px`;
  for (const { el } of lines) el.hidden = true;
  for (const { el, html, md } of lines) {
    el.hidden = false;
    el.classList.add('raw');
    for (let i = 0; i <= md.length; i++) {
      el.replaceChildren(md.slice(0, i), caret);
      await wait(38);
    }
    await wait(320);
    el.classList.remove('raw');
    el.innerHTML = html;
  }
  doc.style.minHeight = '';
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  new IntersectionObserver((entries, seen) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    seen.disconnect();
    play();
  }, { threshold: 0.5 }).observe(doc);
}
