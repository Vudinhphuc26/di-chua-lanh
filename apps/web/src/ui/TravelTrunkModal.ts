import {
  DANANG_STOPS_CATALOG,
  FLIGHT_OPTIONS,
  HOME_ITEMS_CATALOG,
  HOTEL_OPTIONS,
  findCatalogItem,
  formatVnd,
  getSuitcaseWeightKg,
  isItemInSuitcase,
  type AccessoryId,
  type CharacterAppearance,
  type DestinationStopId,
  type FallbackFacePreset,
  type FlightTier,
  type HairStyleId,
  type HotelTier,
  type ItinerarySlot,
  type OutfitId,
} from '@dichualanh/shared';
import { getItemThumbDataUrl } from '../art/ItemSprites';
import { faceCamService } from '../services/FaceCamService';
import { soundManager } from '../services/SoundManager';
import { gameStore } from '../state/gameStore';
import { uiIcon } from './GameUiIcons';
import { closeModal, isModalOpen, openModal } from './ModalStack';
import { closeQuickPopover } from './QuickPopover';

export type TrunkTab = 'suitcase' | 'planner' | 'avatar';
type SuitcaseFilter = 'all' | 'packed' | 'room';

const OUTFITS: Array<{ id: OutfitId; label: string }> = [
  { id: 'denim_overalls', label: 'Yếm jean' },
  { id: 'ao_dai_vn', label: 'Áo dài VN' },
  { id: 'aloha_beach', label: 'Áo hoa biển' },
  { id: 'hoodie_street', label: 'Hoodie phố' },
  { id: 'chill_cafe', label: 'Chill cà phê' },
  { id: 'vip_chic', label: 'Sang chảnh VIP' },
];

const HAIR_STYLES: Array<{ id: HairStyleId; label: string }> = [
  { id: 'short_spiky', label: 'Mái ngố' },
  { id: 'bun_top', label: 'Búi tỏi' },
  { id: 'buzz_cut', label: 'Đầu đinh' },
  { id: 'long_wavy', label: 'Tóc dài' },
  { id: 'curly_ramen', label: 'Xoăn mì' },
  { id: 'bald_tuft', label: 'Hói chỏm' },
];

const HAIR_COLORS = ['#582b26', '#784436', '#c67f5a', '#ffde37'];
const SKIN_TONES = ['#fed7b2', '#f7d1ab', '#ecc19c', '#c98e63'];
const SHIRT_COLORS: Array<{ val: number; hex: string }> = [
  { val: 0x709eb9, hex: '#709eb9' },
  { val: 0x8ec83e, hex: '#8ec83e' },
  { val: 0xe5595d, hex: '#e5595d' },
  { val: 0xffde37, hex: '#ffde37' },
  { val: 0xbf7a6b, hex: '#bf7a6b' },
  { val: 0x5ea8dc, hex: '#5ea8dc' },
];

const EXPRESSIONS: Array<{ id: FallbackFacePreset; label: string }> = [
  { id: 'chill', label: 'Chill' },
  { id: 'laugh', label: 'Cười' },
  { id: 'shock', label: 'Trợn' },
  { id: 'derp', label: 'Lè lưỡi' },
];

const ACCESSORIES: Array<{ id: AccessoryId; label: string }> = [
  { id: 'none', label: 'Không' },
  { id: 'non_la', label: 'Nón lá' },
  { id: 'kinh_ram', label: 'Kính râm' },
  { id: 'mu_tai_beo', label: 'Mũ vải' },
  { id: 'hoa_su', label: 'Hoa sứ' },
];

/**
 * Cửa sổ Rương Gỗ Bọc Đồng 3 Tab chuẩn theo f6ab94803a4ae9b1f1c8ee960ac1b610.jpg:
 * - Tab 1: Vali Đồ (Lưới ô vuông 4×3 bên trái + Thẻ Xem Chi Tiết & Bỏ vào/Lấy ra bên phải)
 * - Tab 2: Lên Plan (Vé máy bay, Khách sạn & Lịch trình Đà Nẵng)
 * - Tab 3: Tủ Đồ & Cam (6 bộ trang phục Chibi, Tóc, Biểu cảm, Phụ kiện & Cam AI)
 */
export function openTravelTrunkModal(
  initialTab: TrunkTab = 'suitcase',
  onModalClosed?: () => void,
): void {
  closeQuickPopover();

  let activeTab: TrunkTab = initialTab;
  let filter: SuitcaseFilter = 'all';
  let selectedItemId = HOME_ITEMS_CATALOG[0]?.id ?? 'cccd';
  let unsubscribe: (() => void) | undefined;

  if (activeTab === 'planner') {
    gameStore.markPlanReviewed();
  }

  const renderSuitcaseTab = (): string => {
    const trip = gameStore.trip;
    const isHome = trip.currentScene === 'home';
    const totalKg = getSuitcaseWeightKg(trip.suitcase);

    const visibleItems = HOME_ITEMS_CATALOG.filter((item) => {
      const packed = isItemInSuitcase(trip, item.id);
      if (filter === 'packed') return packed;
      if (filter === 'room') return !packed;
      return true;
    });

    if (visibleItems.length > 0 && !visibleItems.some((i) => i.id === selectedItemId)) {
      selectedItemId = visibleItems[0].id;
    }

    const activeItem = findCatalogItem(selectedItemId) ?? HOME_ITEMS_CATALOG[0];
    const activePackedEntry = trip.suitcase.find((s) => s.id === activeItem.id);
    const activeOwner = activePackedEntry
      ? trip.characters[activePackedEntry.packedByPlayerId]?.name ?? 'Đồng đội'
      : 'Chưa xếp';

    const slotsHtml =
      visibleItems.length > 0
        ? visibleItems
            .map((item) => {
              const packed = isItemInSuitcase(trip, item.id);
              const selected = item.id === activeItem.id;
              return `
                <div
                  class="item-slot ${packed ? 'packed' : ''} ${selected ? 'selected' : ''}"
                  data-slot-id="${item.id}"
                  role="button"
                  tabindex="0"
                  aria-label="${item.name} (${item.weightKg.toFixed(2)} kg)"
                >
                  <img class="slot-thumb" src="${getItemThumbDataUrl(item.id)}" alt="" />
                  <span class="slot-weight">${item.weightKg.toFixed(2)}kg</span>
                  ${
                    packed
                      ? `<span class="slot-check" title="Đã nằm trong Vali">${uiIcon('check', 18)}</span>`
                      : ''
                  }
                </div>
              `;
            })
            .join('')
        : `<div class="trunk-empty-grid">Chưa có món đồ nào trong bộ lọc này.</div>`;

    return `
      <div class="trunk-subbar">
        <div class="trunk-filters" role="group" aria-label="Bộ lọc Vali">
          <button class="btn-cushion btn-mini ${filter === 'all' ? 'btn-amber' : 'btn-cream'}" data-filter="all">
            Tất cả (${HOME_ITEMS_CATALOG.length})
          </button>
          <button class="btn-cushion btn-mini ${filter === 'packed' ? 'btn-lime' : 'btn-cream'}" data-filter="packed">
            Trong Vali (${trip.suitcase.length})
          </button>
          <button class="btn-cushion btn-mini ${filter === 'room' ? 'btn-sky' : 'btn-cream'}" data-filter="room">
            Ngoài phòng (${HOME_ITEMS_CATALOG.length - trip.suitcase.length})
          </button>
        </div>
        <div class="trunk-weight-badge">
          ${uiIcon('scale_bag', 22)}
          <span>Tổng cân: <strong>${totalKg.toFixed(2)} kg</strong></span>
        </div>
      </div>

      <div class="trunk-split-layout">
        <div class="slot-grid">${slotsHtml}</div>

        <aside class="inspector-card">
          <div class="inspector-hero">
            <img class="inspector-thumb" src="${getItemThumbDataUrl(activeItem.id)}" alt="${activeItem.name}" />
          </div>
          <h3 class="inspector-title">${activeItem.name}</h3>
          <div class="inspector-meta-row">
            <span class="inspector-pill">${activeItem.weightKg.toFixed(2)} kg</span>
            <span class="inspector-pill ${activePackedEntry ? 'is-packed' : ''}">
              ${activePackedEntry ? `Trong Vali • ${activeOwner}` : 'Ngoài phòng'}
            </span>
          </div>
          <p class="inspector-desc">${activeItem.flavorHint}</p>
          <div class="inspector-actions">
            <button
              class="btn-cushion btn-full ${activePackedEntry ? 'btn-coral' : 'btn-lime'}"
              id="btn-inspector-toggle"
              data-pack-id="${activeItem.id}"
              ${isHome ? '' : 'disabled'}
            >
              ${
                !isHome
                  ? 'ĐÃ KHÓA TẠI SÂN BAY'
                  : activePackedEntry
                    ? 'LẤY RA KHỎI VALI'
                    : 'BỎ VÀO VALI'
              }
            </button>
            <button
              class="btn-cushion btn-mini btn-amber btn-full"
              id="btn-clear-suitcase"
              ${isHome && trip.suitcase.length > 0 ? '' : 'disabled'}
            >
              ${uiIcon('trash', 16)} Dọn sạch Vali
            </button>
          </div>
        </aside>
      </div>
    `;
  };

  const renderPlannerTab = (): string => {
    const plan = gameStore.trip.plan;
    const chars = gameStore.trip.characters;
    const isHome = gameStore.trip.currentScene === 'home';

    const flightsHtml = FLIGHT_OPTIONS.map(
      (f) => `
        <button class="ticket-card ${plan.flightTier === f.id ? 'selected' : ''}" data-flight-id="${f.id}" ${isHome ? '' : 'disabled'}>
          <div class="ticket-top">
            <strong>${f.title}</strong>
            ${plan.flightTier === f.id ? `<span class="ticket-seal">${uiIcon('check', 18)}</span>` : ''}
          </div>
          <span class="ticket-price">${formatVnd(f.priceVnd)}</span>
          <span class="ticket-blurb">${f.marketingBlurb}</span>
        </button>
      `,
    ).join('');

    const hotelsHtml = HOTEL_OPTIONS.map(
      (h) => `
        <button class="ticket-card ${plan.hotelTier === h.id ? 'selected' : ''}" data-hotel-id="${h.id}" ${isHome ? '' : 'disabled'}>
          <div class="ticket-top">
            <strong>${h.title}</strong>
            ${plan.hotelTier === h.id ? `<span class="ticket-seal">${uiIcon('check', 18)}</span>` : ''}
          </div>
          <span class="ticket-price">${formatVnd(h.priceVnd)}</span>
          <span class="ticket-blurb">${h.marketingBlurb}</span>
        </button>
      `,
    ).join('');

    const slots: Array<{ key: ItinerarySlot; label: string }> = [
      { key: 'morning', label: 'Khung Sáng' },
      { key: 'afternoon', label: 'Khung Chiều' },
      { key: 'evening', label: 'Khung Tối' },
    ];

    const itineraryHtml = slots
      .map((slot) => {
        const currentStop = plan.itinerary[slot.key];
        const pinnedBy = chars[plan.itineraryPinnedBy[slot.key]]?.name ?? 'Cả nhóm';
        const buttons = DANANG_STOPS_CATALOG.map(
          (stop) => `
            <button
              class="btn-cushion btn-mini ${currentStop === stop.id ? 'btn-lime' : 'btn-cream'}"
              data-pin-slot="${slot.key}"
              data-stop-id="${stop.id}"
              title="${stop.marketingBlurb}"
              ${isHome ? '' : 'disabled'}
            >
              ${stop.title}
            </button>
          `,
        ).join('');

        return `
          <div class="planner-slot-row">
            <div class="planner-slot-head">
              <strong>${slot.label}</strong>
              <span class="subtle-note">Ghim bởi: ${pinnedBy}</span>
            </div>
            <div class="btn-row">${buttons}</div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="trunk-scroll-pane">
        <p class="subtle-note">
          <strong>Zero Role Lock:</strong> Bất kỳ ai trong phòng 1–4 người cũng có thể chọn vé bay, khách sạn hoặc tự ghim điểm ăn chơi.
        </p>

        <div class="planner-section">
          <h4>1. Vé Máy Bay (Đặt bởi ${chars[plan.flightBookedBy]?.name ?? 'Bạn'})</h4>
          <div class="planner-grid">${flightsHtml}</div>
        </div>

        <div class="planner-section">
          <h4>2. Khách Sạn Đà Nẵng (Đặt bởi ${chars[plan.hotelBookedBy]?.name ?? 'Bạn'})</h4>
          <div class="planner-grid">${hotelsHtml}</div>
        </div>

        <div class="planner-section">
          <h4>3. Lịch Trình Sáng - Chiều - Tối</h4>
          <div class="planner-slots-stack">${itineraryHtml}</div>
        </div>

        <button class="btn-cushion btn-lime btn-full" id="btn-planner-done">
          ${uiIcon('check', 18)} CHỐT LỊCH TRÌNH & ĐÓNG RƯƠNG
        </button>
      </div>
    `;
  };

  const renderAvatarTab = (): string => {
    const localChar =
      gameStore.trip.characters[gameStore.localSlot] ?? gameStore.trip.characters.player;
    const app = localChar.appearance;

    return `
      <div class="trunk-avatar-layout">
        <div class="avatar-mirror-card">
          <canvas id="avatar-preview-canvas" width="320" height="320" class="avatar-preview-box"></canvas>
          <input
            id="input-avatar-name"
            class="avatar-name-input"
            value="${localChar.name.replace(/"/g, '&quot;')}"
            maxlength="20"
            placeholder="Tên nhân vật"
            aria-label="Tên nhân vật"
          />
          <div class="btn-row" style="width:100%;justify-content:center;">
            <button class="btn-cushion btn-mini btn-sky" id="btn-drawer-cam">
              ${uiIcon('camera_shutter', 16)} ${faceCamService.isCameraActive ? 'Tắt Cam' : 'Cam AI'}
            </button>
            <button class="btn-cushion btn-mini ${faceCamService.warmTintEnabled ? 'btn-amber' : 'btn-cream'}" id="btn-drawer-warm">
              ${faceCamService.warmTintEnabled ? 'Nắng ấm' : 'Tông gốc'}
            </button>
          </div>
          <button class="btn-cushion btn-mini btn-amber btn-full" id="btn-avatar-random">
            ${uiIcon('sparkle', 16)} Ngẫu nhiên diện mạo
          </button>
        </div>

        <div class="avatar-controls-pane">
          <div class="custom-group">
            <span class="custom-label">Trang phục (6 bộ chuẩn Chibi):</span>
            <div class="btn-row">
              ${OUTFITS.map(
                (o) =>
                  `<button class="btn-cushion btn-mini ${(app.outfitId ?? 'denim_overalls') === o.id ? 'btn-amber' : 'btn-cream'}" data-outfit-id="${o.id}">${o.label}</button>`,
              ).join('')}
            </div>
          </div>

          <div class="custom-group">
            <span class="custom-label">Kiểu tóc:</span>
            <div class="btn-row">
              ${HAIR_STYLES.map(
                (h) =>
                  `<button class="btn-cushion btn-mini ${app.hairStyle === h.id ? 'btn-lime' : 'btn-cream'}" data-hair-style="${h.id}">${h.label}</button>`,
              ).join('')}
            </div>
          </div>

          <div class="swatch-row-wrap">
            <div class="custom-group">
              <span class="custom-label">Màu tóc:</span>
              <div class="swatch-row">
                ${HAIR_COLORS.map(
                  (c) =>
                    `<button class="swatch-btn ${app.hairColor === c ? 'active' : ''}" style="background:${c};" data-hair-color="${c}" aria-label="Màu tóc ${c}"></button>`,
                ).join('')}
              </div>
            </div>

            <div class="custom-group">
              <span class="custom-label">Màu da:</span>
              <div class="swatch-row">
                ${SKIN_TONES.map(
                  (c) =>
                    `<button class="swatch-btn ${app.skinTone === c ? 'active' : ''}" style="background:${c};" data-skin-tone="${c}" aria-label="Màu da ${c}"></button>`,
                ).join('')}
              </div>
            </div>

            <div class="custom-group">
              <span class="custom-label">Màu áo:</span>
              <div class="swatch-row">
                ${SHIRT_COLORS.map(
                  (c) =>
                    `<button class="swatch-btn ${app.shirtColor === c.val ? 'active' : ''}" style="background:${c.hex};" data-shirt-color="${c.val}" aria-label="Màu áo"></button>`,
                ).join('')}
              </div>
            </div>
          </div>

          <div class="custom-group">
            <span class="custom-label">Biểu cảm (khi tắt Cam):</span>
            <div class="btn-row">
              ${EXPRESSIONS.map(
                (ex) =>
                  `<button class="btn-cushion btn-mini ${app.expression === ex.id ? 'btn-amber' : 'btn-cream'}" data-expression="${ex.id}">${ex.label}</button>`,
              ).join('')}
            </div>
          </div>

          <div class="custom-group">
            <span class="custom-label">Phụ kiện (đội lên cả Webcam AI):</span>
            <div class="btn-row">
              ${ACCESSORIES.map(
                (acc) =>
                  `<button class="btn-cushion btn-mini ${app.accessory === acc.id ? 'btn-lime' : 'btn-cream'}" data-accessory="${acc.id}">${acc.label}</button>`,
              ).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  };

  const render = () => {
    const bodyHtml =
      activeTab === 'suitcase'
        ? renderSuitcaseTab()
        : activeTab === 'planner'
          ? renderPlannerTab()
          : renderAvatarTab();

    const root = openModal(
      `
        <div class="wood-trunk-window">
          <span class="brass-corner tl" aria-hidden="true"></span>
          <span class="brass-corner tr" aria-hidden="true"></span>
          <span class="brass-corner bl" aria-hidden="true"></span>
          <span class="brass-corner br" aria-hidden="true"></span>

          <div class="trunk-top-bar">
            <div class="trunk-tabs" role="tablist" aria-label="Rương Du Lịch">
              <button
                class="trunk-tab ${activeTab === 'suitcase' ? 'active' : ''}"
                data-trunk-tab="suitcase"
                role="tab"
                aria-selected="${activeTab === 'suitcase'}"
              >
                ${uiIcon('suitcase', 22)}
                <span>Vali Đồ</span>
              </button>
              <button
                class="trunk-tab ${activeTab === 'planner' ? 'active' : ''}"
                data-trunk-tab="planner"
                role="tab"
                aria-selected="${activeTab === 'planner'}"
              >
                ${uiIcon('planner', 22)}
                <span>Lên Plan</span>
              </button>
              <button
                class="trunk-tab ${activeTab === 'avatar' ? 'active' : ''}"
                data-trunk-tab="avatar"
                role="tab"
                aria-selected="${activeTab === 'avatar'}"
              >
                ${uiIcon('wardrobe', 22)}
                <span>Tủ Đồ & Cam</span>
              </button>
            </div>

            <button class="btn-cushion btn-coral close-square-btn" id="btn-close-trunk" aria-label="Đóng rương">
              ${uiIcon('close_x', 20)}
            </button>
          </div>

          <div class="trunk-parchment-body">
            ${bodyHtml}
          </div>
        </div>
      `,
      {
        layout: 'center',
        onClose: () => {
          unsubscribe?.();
          unsubscribe = undefined;
          onModalClosed?.();
        },
      },
    );

    if (!root) return;

    root.querySelector('#btn-close-trunk')?.addEventListener('click', () => {
      soundManager.playUiClick();
      closeModal();
    });

    root.querySelectorAll<HTMLButtonElement>('[data-trunk-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundManager.playUiClick();
        const nextTab = btn.dataset.trunkTab as TrunkTab;
        if (nextTab) {
          activeTab = nextTab;
          if (nextTab === 'planner') {
            gameStore.markPlanReviewed();
          }
          render();
        }
      });
    });

    if (activeTab === 'suitcase') {
      root.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundManager.playUiClick();
          filter = (btn.dataset.filter as SuitcaseFilter) ?? 'all';
          render();
        });
      });

      root.querySelectorAll<HTMLElement>('[data-slot-id]').forEach((slotEl) => {
        const id = slotEl.dataset.slotId;
        if (!id) return;
        slotEl.addEventListener('click', () => {
          soundManager.playUiClick();
          selectedItemId = id;
          render();
        });
        slotEl.addEventListener('dblclick', () => {
          if (gameStore.trip.currentScene === 'home') {
            selectedItemId = id;
            gameStore.dispatch({ type: 'action_pack_item', itemId: id });
          }
        });
        slotEl.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectedItemId = id;
            render();
          }
        });
      });

      root.querySelector('#btn-inspector-toggle')?.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLButtonElement).dataset.packId;
        if (id && gameStore.trip.currentScene === 'home') {
          gameStore.dispatch({ type: 'action_pack_item', itemId: id });
        }
      });

      root.querySelector('#btn-clear-suitcase')?.addEventListener('click', () => {
        if (gameStore.trip.currentScene === 'home') {
          soundManager.playPackItem(false);
          gameStore.dispatch({ type: 'action_clear_suitcase' });
        }
      });
    } else if (activeTab === 'planner') {
      root.querySelectorAll<HTMLButtonElement>('[data-flight-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundManager.playUiClick();
          gameStore.dispatch({ type: 'action_plan_flight', tier: btn.dataset.flightId as FlightTier });
        });
      });

      root.querySelectorAll<HTMLButtonElement>('[data-hotel-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundManager.playUiClick();
          gameStore.dispatch({ type: 'action_plan_hotel', tier: btn.dataset.hotelId as HotelTier });
        });
      });

      root.querySelectorAll<HTMLButtonElement>('[data-pin-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          soundManager.playUiClick();
          gameStore.dispatch({
            type: 'action_plan_stop',
            slot: btn.dataset.pinSlot as ItinerarySlot,
            stopId: btn.dataset.stopId as DestinationStopId,
          });
        });
      });

      root.querySelector('#btn-planner-done')?.addEventListener('click', () => {
        soundManager.playUiClick();
        closeModal();
      });
    } else if (activeTab === 'avatar') {
      const localChar =
        gameStore.trip.characters[gameStore.localSlot] ?? gameStore.trip.characters.player;
      const previewCanvas = root.querySelector<HTMLCanvasElement>('#avatar-preview-canvas');
      if (previewCanvas) {
        const src = faceCamService.getUpdatedFaceCanvas(localChar.appearance, true);
        const pctx = previewCanvas.getContext('2d');
        if (pctx) {
          pctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
          pctx.drawImage(src, 0, 0, previewCanvas.width, previewCanvas.height);
        }
      }

      const updatePatch = (patch: Partial<CharacterAppearance>, customName?: string) => {
        soundManager.playUiClick();
        gameStore.dispatch({ type: 'action_update_appearance', patch, customName });
      };

      root.querySelector('#btn-avatar-random')?.addEventListener('click', () => {
        const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
        updatePatch({
          outfitId: pick(OUTFITS).id,
          hairStyle: pick(HAIR_STYLES).id,
          hairColor: pick(HAIR_COLORS),
          skinTone: pick(SKIN_TONES),
          shirtColor: pick(SHIRT_COLORS).val,
          expression: pick(EXPRESSIONS).id,
          accessory: pick(ACCESSORIES).id,
        });
      });

      root.querySelector<HTMLInputElement>('#input-avatar-name')?.addEventListener('change', (e) => {
        const val = (e.target as HTMLInputElement).value.trim();
        if (val) updatePatch({}, val);
      });

      root.querySelector('#btn-drawer-cam')?.addEventListener('click', async () => {
        soundManager.playUiClick();
        if (faceCamService.isCameraActive) {
          faceCamService.stopCamera();
        } else {
          await faceCamService.startCamera();
        }
        gameStore.notify();
      });

      root.querySelector('#btn-drawer-warm')?.addEventListener('click', () => {
        soundManager.playUiClick();
        faceCamService.warmTintEnabled = !faceCamService.warmTintEnabled;
        render();
      });

      root.querySelectorAll<HTMLButtonElement>('[data-outfit-id]').forEach((btn) => {
        btn.addEventListener('click', () =>
          updatePatch({ outfitId: btn.dataset.outfitId as OutfitId }),
        );
      });
      root.querySelectorAll<HTMLButtonElement>('[data-hair-style]').forEach((btn) => {
        btn.addEventListener('click', () =>
          updatePatch({ hairStyle: btn.dataset.hairStyle as HairStyleId }),
        );
      });
      root.querySelectorAll<HTMLButtonElement>('[data-hair-color]').forEach((btn) => {
        btn.addEventListener('click', () => updatePatch({ hairColor: btn.dataset.hairColor! }));
      });
      root.querySelectorAll<HTMLButtonElement>('[data-skin-tone]').forEach((btn) => {
        btn.addEventListener('click', () => updatePatch({ skinTone: btn.dataset.skinTone! }));
      });
      root.querySelectorAll<HTMLButtonElement>('[data-shirt-color]').forEach((btn) => {
        btn.addEventListener('click', () =>
          updatePatch({ shirtColor: Number(btn.dataset.shirtColor!) }),
        );
      });
      root.querySelectorAll<HTMLButtonElement>('[data-expression]').forEach((btn) => {
        btn.addEventListener('click', () =>
          updatePatch({ expression: btn.dataset.expression as FallbackFacePreset }),
        );
      });
      root.querySelectorAll<HTMLButtonElement>('[data-accessory]').forEach((btn) => {
        btn.addEventListener('click', () =>
          updatePatch({ accessory: btn.dataset.accessory as AccessoryId }),
        );
      });
    }
  };

  render();

  let skipInitial = true;
  unsubscribe = gameStore.subscribe(() => {
    if (skipInitial) {
      skipInitial = false;
      return;
    }
    if (isModalOpen()) {
      render();
    }
  });
}
