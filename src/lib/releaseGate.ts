/* ─────────────────────────────────────────────────────────────
   Altrove · releaseGate.ts — il cancello, lato client.

   Il build marca con [data-locked] + [data-release-at] ciò che non è
   ancora uscito. Qui si sblocca in avanti quello il cui venerdì è
   passato, senza ri-buildare. Un link bloccato non ha href (quindi non
   è un link, né per la tastiera né per uno screen reader): l'indirizzo
   aspetta in [data-href].
   ───────────────────────────────────────────────────────────── */

export function openReleased(root: ParentNode = document): void {
  const now = Date.now();
  root.querySelectorAll<HTMLElement>('[data-locked][data-release-at]').forEach((el) => {
    const at = Number(el.dataset.releaseAt);
    if (!Number.isFinite(at) || now < at) return;
    delete el.dataset.locked;
    el.hidden = false;
    const link = el.matches('a') ? el : el.querySelector<HTMLElement>('a[data-href]');
    if (link?.dataset.href) {
      link.setAttribute('href', link.dataset.href);
      link.removeAttribute('aria-disabled');
    }
  });
}
