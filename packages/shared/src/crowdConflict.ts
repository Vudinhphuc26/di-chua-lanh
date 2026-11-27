import { addLedgerEntry, applyFriendlyFire } from './consequenceEngine';
import type { CrowdConflictState, QuickChatOption, TripState } from './types';

export const SECURITY_FINE_VND = 1_000_000;

export const QUICK_CHAT_OPTIONS: QuickChatOption[] = [
  {
    id: 'sweet_flight',
    label: 'Thảo Mai: "Chị ơi cho em nhờ tí, tụi em sắp trễ giờ bay ạ!"',
    tone: 'sweet_talk',
    aggroDelta: -35,
    replyText: 'Bác đứng sau hừ lạnh: "Thôi được rồi, lần sau nhớ đi sớm nhé cháu!"',
  },
  {
    id: 'sweet_friend',
    label: 'Lý Lẽ: "Dạ bạn em giữ chỗ sẵn trên kia rồi, em lên đưa nước thôi!"',
    tone: 'sweet_talk',
    aggroDelta: -32,
    replyText: 'Khách phía sau gật gù cho qua: "Ừ đưa nhanh rồi lùi lại nhé!"',
  },
  {
    id: 'trash_first',
    label: 'Cà Khịa: "Ai đến trước người đấy hưởng, nhìn cái gì?"',
    tone: 'trash_talk',
    aggroDelta: 40,
    replyText: 'Cả hàng người nổ tung: "A thằng này láo! Đứng lại nói chuyện bằng nắm đấm!"',
  },
  {
    id: 'trash_land',
    label: 'Đanh Đá: "Sân bay nhà bác à mà cấm tôi đứng?"',
    tone: 'trash_talk',
    aggroDelta: 45,
    replyText: 'Mọi người xung quanh xúm lại lao vào giằng co túi bụi!',
  },
];

export function createInitialConflictState(): CrowdConflictState {
  return {
    phase: 'idle',
    initiator: 'player',
    aggro: 0,
    timeRemainingSec: 5,
    npcLine: '',
    resolutionNote: '',
    fineAppliedVnd: 0,
  };
}

export function waitPolitelyInQueue(state: TripState): CrowdConflictState {
  state.clockMinutes += 45;
  const playerPhys = state.characters.player.physiology;
  playerPhys.stamina = Math.max(0, playerPhys.stamina - 15);
  playerPhys.hydration = Math.max(0, playerPhys.hydration - 12);
  playerPhys.stress = Math.min(100, playerPhys.stress + 12);
  state.crowdResolved = true;
  state.lastEventMessage = 'Đứng xếp hàng văn minh mất 45 phút, hơi mỏi chân nhưng ví còn nguyên.';

  return {
    phase: 'waiting_politely',
    initiator: 'player',
    aggro: 0,
    timeRemainingSec: 0,
    npcLine: 'Nhân viên quầy mỉm cười: "Cảm ơn quý khách đã xếp hàng đúng quy định!"',
    resolutionNote: 'Xếp hàng văn minh: Tốn 45 phút và 15 thể lực, không mất tiền phạt.',
    fineAppliedVnd: 0,
  };
}

/**
 * Thử chen hàng: 30% trót lọt (roll < 0.3), 70% bị phát hiện kích hoạt Đấu khẩu Quick-Chat 5 giây.
 */
export function attemptLineCut(
  state: TripState,
  roll: number = Math.random(),
): CrowdConflictState {
  if (roll < 0.3) {
    state.crowdResolved = true;
    state.characters.player.physiology.chill = Math.min(
      100,
      state.characters.player.physiology.chill + 10,
    );
    state.lastEventMessage = 'Lách người siêu mượt! Chen lên đầu hàng trót lọt không ai hay biết.';
    return {
      phase: 'cut_success',
      initiator: 'player',
      aggro: 0,
      timeRemainingSec: 0,
      npcLine: 'Cả hàng người vẫn đang mải bấm điện thoại, không ai nhận ra bạn vừa lách lên!',
      resolutionNote: 'Chen hàng trót lọt (30%)! Tiết kiệm 45 phút chờ đợi.',
      fineAppliedVnd: 0,
    };
  }

  state.lastEventMessage = 'BỊ PHÁT HIỆN CHEN HÀNG! Mau chọn câu thoại trong 5 giây!';
  return {
    phase: 'quick_chat_battle',
    initiator: 'player',
    aggro: 65,
    timeRemainingSec: 5,
    npcLine: 'Khách phía sau túm vai quát lớn: "Này! Cả hàng đứng đây nãy giờ, chen đi đâu thế?!"',
    resolutionNote: '',
    fineAppliedVnd: 0,
  };
}

export function submitQuickChatLine(
  state: TripState,
  conflict: CrowdConflictState,
  optionId: string,
): CrowdConflictState {
  if (conflict.phase !== 'quick_chat_battle') {
    return conflict;
  }

  const option = QUICK_CHAT_OPTIONS.find((item) => item.id === optionId);
  if (!option) {
    throw new Error(`Không tìm thấy câu thoại Quick-Chat: ${optionId}`);
  }

  const nextAggro = Math.max(0, Math.min(100, conflict.aggro + option.aggroDelta));

  if (option.tone === 'sweet_talk' && nextAggro <= 35) {
    state.crowdResolved = true;
    state.lastEventMessage = 'Khéo mồm thoát nạn! Đám đông hạ hỏa cho bạn đứng nhờ.';
    return {
      ...conflict,
      phase: 'talked_out',
      aggro: nextAggro,
      timeRemainingSec: 0,
      npcLine: option.replyText,
      resolutionNote: 'Đấu khẩu Thảo Mai thành công, giữ nguyên mặt đẹp và ví tiền.',
    };
  }

  // Cà khịa hoặc không đủ hạ nhiệt -> Bùng nổ ẩu đả!
  applyFriendlyFire(state, 'player', 'bonk');
  state.characters.buddy.physiology.stress = Math.min(
    100,
    state.characters.buddy.physiology.stress + 20,
  );
  state.crowdResolved = true;
  state.lastEventMessage = 'XÔ XÁT TẠI SÂN BAY! Bạn bị đấm sưng một cục u trên đầu!';

  return {
    ...conflict,
    phase: 'brawl',
    aggro: 100,
    timeRemainingSec: 0,
    npcLine: option.replyText,
    resolutionNote: 'Ẩu đả đám đông! Mặt bị sưng u đầu (lưu thẳng lên ảnh Check-in).',
  };
}

export function timeoutQuickChatBattle(
  state: TripState,
  conflict: CrowdConflictState,
): CrowdConflictState {
  if (conflict.phase !== 'quick_chat_battle') {
    return conflict;
  }
  applyFriendlyFire(state, 'player', 'shove');
  state.crowdResolved = true;
  state.lastEventMessage = 'Đứng đơ quá 5 giây không kịp phản pháo, bị đám đông đẩy văng!';

  return {
    ...conflict,
    phase: 'brawl',
    aggro: 100,
    timeRemainingSec: 0,
    npcLine: 'Khách hàng đồng thanh: "Lì mặt ra à! Đẩy nó ra khỏi hàng!"',
    resolutionNote: 'Hết 5 giây phản ứng -> Xô xát nhẹ, bị u đầu.',
  };
}

export function callAirportOrParkSecurity(
  state: TripState,
  conflict: CrowdConflictState,
): CrowdConflictState {
  if (conflict.initiator === 'player') {
    addLedgerEntry(
      state,
      'An ninh lập biên bản: Chen hàng và gây rối nơi công cộng',
      -SECURITY_FINE_VND,
      'player',
      'airport',
    );
    state.clockMinutes += 60;
    state.crowdResolved = true;
    state.lastEventMessage = `Tự gọi An ninh nhưng mình là người chen hàng -> Bị phạt ${SECURITY_FINE_VND.toLocaleString('vi-VN')}đ!`;

    return {
      ...conflict,
      phase: 'security_resolved',
      timeRemainingSec: 0,
      fineAppliedVnd: SECURITY_FINE_VND,
      npcLine: 'An ninh thổi còi toét: "Camera ghi rõ anh chen hàng trước nhé! Mời đóng phạt 1 triệu!"',
      resolutionNote: 'Gọi An ninh phản tác dụng: Phạt 1.000.000đ và mất thêm 1 tiếng lập biên bản.',
    };
  }

  state.crowdResolved = true;
  state.lastEventMessage = 'An ninh đã mời kẻ chen hàng ra ngoài, bạn giữ nguyên vị trí!';
  return {
    ...conflict,
    phase: 'security_resolved',
    timeRemainingSec: 0,
    fineAppliedVnd: 0,
    npcLine: 'An ninh: "Cảm ơn bạn đã báo, đối tượng chen hàng đã bị mời ra ngoài!"',
    resolutionNote: 'Kẻ chen hàng bị xử lý, bạn không mất phí.',
  };
}
