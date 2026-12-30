/** Scroll the window to the top right away (never animated). */
export function scrollToTop(): void {
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  } catch {
    // Older engines may not accept the options form.
    window.scrollTo(0, 0);
  }
}
