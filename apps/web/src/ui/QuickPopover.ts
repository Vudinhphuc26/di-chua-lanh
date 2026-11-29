import { soundManager } from '../services/SoundManager';
import { uiIcon } from './GameUiIcons';

export type PopoverAnchor = 'top-left' | 'top-right' | 'bottom-left';

export interface QuickPopoverConfig {
  key: string;
  anchor: PopoverAnchor;
  title: string;
  html: string;
  onBind: (container: HTMLElement, rerender: () => void) => void;
  onClose?: () => void;
}

let activeKey: string | null = null;
let activeBuilder: (() => Omit<QuickPopoverConfig, 'key' | 'anchor' | 'onClose'>) | null = null;
let activeAnchor: PopoverAnchor = 'bottom-left';
let activeOnClose: (() => void) | undefined;
let outsideListenerBound = false;

function ensureOutsideClickListener(): void {
  if (outsideListenerBound || typeof window === 'undefined') return;
  outsideListenerBound = true;

  window.addEventListener('pointerdown', (e) => {
    if (!activeKey) return;
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (
      target.closest('#quick-popover') ||
      target.closest('#btn-open-menu') ||
      target.closest('#btn-add-coop') ||
      target.closest('#btn-coop-popover') ||
      target.closest('#btn-settings-popover') ||
      target.closest('[data-popover-trigger]')
    ) {
      return;
    }
    closeQuickPopover();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeKey) {
      closeQuickPopover();
    }
  });
}

export function getActivePopoverKey(): string | null {
  return activeKey;
}

export function openQuickPopover(config: QuickPopoverConfig): void {
  ensureOutsideClickListener();
  const host = document.getElementById('quick-popover');
  if (!host) return;

  activeKey = config.key;
  activeAnchor = config.anchor;
  activeOnClose = config.onClose;
  activeBuilder = () => ({
    title: config.title,
    html: config.html,
    onBind: config.onBind,
  });

  renderQuickPopover(config);
}

function renderQuickPopover(config: QuickPopoverConfig): void {
  const host = document.getElementById('quick-popover');
  if (!host) return;

  host.className = `quick-popover wood-callout-popover anchor-${config.anchor}`;
  host.innerHTML = `
    <span class="callout-arrow" aria-hidden="true"></span>
    <div class="callout-header">
      <div class="callout-title-plaque">• ${config.title} •</div>
      <button class="btn-cushion btn-coral close-square-btn ms-plot-close" id="btn-close-quick-popover" aria-label="Đóng bảng">
        ${uiIcon('close_x', 16)}
      </button>
    </div>
    <div class="callout-body ms-plot-slots">
      ${config.html}
    </div>
  `;

  host.querySelector('#btn-close-quick-popover')?.addEventListener('click', () => {
    soundManager.playUiClick();
    closeQuickPopover();
  });

  config.onBind(host, () => {
    if (activeKey === config.key && activeBuilder) {
      const next = activeBuilder();
      renderQuickPopover({
        key: config.key,
        anchor: activeAnchor,
        title: next.title,
        html: next.html,
        onBind: next.onBind,
        onClose: activeOnClose,
      });
    }
  });
}

export function closeQuickPopover(): void {
  const host = document.getElementById('quick-popover');
  if (host) {
    host.className = 'quick-popover hidden';
    host.innerHTML = '';
  }
  const cb = activeOnClose;
  activeKey = null;
  activeBuilder = null;
  activeOnClose = undefined;
  cb?.();
}
