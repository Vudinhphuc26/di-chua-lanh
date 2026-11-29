let previousFocus: HTMLElement | null = null;
let escapeLocked = false;
let currentOnClose: (() => void) | undefined;
let keyListenerBound = false;

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function handleKeyDown(e: KeyboardEvent): void {
  const root = document.getElementById('modal-root');
  if (!root || root.classList.contains('hidden')) return;

  if (e.key === 'Escape' && !escapeLocked) {
    e.preventDefault();
    closeModal();
    return;
  }

  if (e.key === 'Tab') {
    const focusables = [...root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(
      (el) => el.offsetParent !== null,
    );
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

export function isModalOpen(): boolean {
  const root = document.getElementById('modal-root');
  return Boolean(root && !root.classList.contains('hidden'));
}

export function openModal(
  html: string,
  options: { lockEscape?: boolean; layout?: 'center' | 'bottom-drawer'; onClose?: () => void } = {},
): HTMLElement | null {
  const root = document.getElementById('modal-root');
  if (!root) return null;

  if (!keyListenerBound) {
    window.addEventListener('keydown', handleKeyDown);
    keyListenerBound = true;
  }

  if (root.classList.contains('hidden') && document.activeElement instanceof HTMLElement) {
    previousFocus = document.activeElement;
  }

  escapeLocked = Boolean(options.lockEscape);
  currentOnClose = options.onClose;

  root.innerHTML = html;
  root.classList.remove('hidden', 'layout-center', 'layout-bottom-drawer');
  root.classList.add(options.layout === 'bottom-drawer' ? 'layout-bottom-drawer' : 'layout-center');

  const firstInteractive = root.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
  firstInteractive?.focus();

  return root;
}

export function closeModal(): void {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.classList.add('hidden');
  root.classList.remove('layout-center', 'layout-bottom-drawer');
  root.innerHTML = '';
  escapeLocked = false;
  const cb = currentOnClose;
  currentOnClose = undefined;
  cb?.();
  if (previousFocus && document.contains(previousFocus)) {
    previousFocus.focus();
  }
  previousFocus = null;
}
