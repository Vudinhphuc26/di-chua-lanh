import type { CharacterId, SignalStrength } from '@dichualanh/shared';
import { coopClient } from './CoopClient';

interface PeerAudioNodes {
  pc: RTCPeerConnection;
  gain: GainNode;
  filter: BiquadFilterNode;
  audioEl: HTMLAudioElement;
}

/**
 * WebRTC Voice Chat P2P đi qua chuỗi bộ lọc Web Audio API mô phỏng mất sóng trên đèo/núi.
 */
export class VoiceDeadZoneService {
  private audioCtx: AudioContext | null = null;
  private localStream: MediaStream | null = null;
  private peers = new Map<CharacterId, PeerAudioNodes>();
  public isMicEnabled = false;
  public statusLabel = 'Mic tắt';

  public async toggleMic(connectedSlots: CharacterId[], localSlot: CharacterId): Promise<boolean> {
    if (this.isMicEnabled) {
      this.stopAll();
      return false;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.statusLabel = 'Trình duyệt không hỗ trợ Mic';
      return false;
    }

    try {
      this.audioCtx = new AudioContext();
      this.localStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      this.isMicEnabled = true;
      this.statusLabel = 'Mic đang bật (WebRTC)';

      for (const slot of connectedSlots) {
        if (slot !== localSlot && slot < localSlot) {
          await this.createOfferForPeer(slot);
        }
      }
      return true;
    } catch {
      this.statusLabel = 'Chưa cấp quyền Mic';
      this.isMicEnabled = false;
      return false;
    }
  }

  private getOrCreatePeer(peerSlot: CharacterId): PeerAudioNodes {
    const existing = this.peers.get(peerSlot);
    if (existing) return existing;

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });

    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        pc.addTrack(track, this.localStream);
      }
    }

    if (!this.audioCtx) {
      this.audioCtx = new AudioContext();
    }
    const gain = this.audioCtx.createGain();
    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'allpass';
    filter.frequency.value = 1100;
    filter.Q.value = 2.6;

    const audioEl = document.createElement('audio');
    audioEl.autoplay = true;

    pc.ontrack = (event) => {
      if (!this.audioCtx) return;
      const remoteStream = event.streams[0];
      audioEl.srcObject = remoteStream;
      try {
        const src = this.audioCtx.createMediaStreamSource(remoteStream);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.audioCtx.destination);
      } catch {
        // Fallback trực tiếp qua thẻ audio nếu AudioContext chưa resume
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        coopClient.send({
          type: 'rtc_signal',
          targetSlot: peerSlot,
          payload: { kind: 'ice', candidate: event.candidate },
        });
      }
    };

    const node: PeerAudioNodes = { pc, gain, filter, audioEl };
    this.peers.set(peerSlot, node);
    return node;
  }

  private async createOfferForPeer(peerSlot: CharacterId): Promise<void> {
    const { pc } = this.getOrCreatePeer(peerSlot);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    coopClient.send({
      type: 'rtc_signal',
      targetSlot: peerSlot,
      payload: { kind: 'offer', sdp: offer },
    });
  }

  public async handleSignal(fromSlot: CharacterId, rawPayload: unknown): Promise<void> {
    if (!rawPayload || typeof rawPayload !== 'object') return;
    const payload = rawPayload as { kind?: string; sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit };
    const { pc } = this.getOrCreatePeer(fromSlot);

    if (payload.kind === 'offer' && payload.sdp) {
      await pc.setRemoteDescription(payload.sdp);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      coopClient.send({
        type: 'rtc_signal',
        targetSlot: fromSlot,
        payload: { kind: 'answer', sdp: answer },
      });
    } else if (payload.kind === 'answer' && payload.sdp) {
      await pc.setRemoteDescription(payload.sdp);
    } else if (payload.kind === 'ice' && payload.candidate) {
      await pc.addIceCandidate(payload.candidate);
    }
  }

  /**
   * Điều chỉnh âm lượng & bộ lọc rè bộ đàm theo khoảng cách và cột sóng (5G -> NO_SERVICE).
   */
  public updateDeadZoneFilter(
    signal: SignalStrength,
    distancePxBySlot: Partial<Record<CharacterId, number>>,
  ): void {
    for (const [slot, node] of this.peers.entries()) {
      const dist = distancePxBySlot[slot] ?? 0;
      if (signal === 'NO_SERVICE') {
        node.filter.type = 'bandpass';
        node.gain.gain.value = dist <= 220 ? 0.85 : 0.05;
      } else if (signal === 'E') {
        node.filter.type = 'bandpass';
        node.gain.gain.value = Math.max(0.2, 1 - dist / 900);
      } else {
        node.filter.type = 'allpass';
        node.gain.gain.value = Math.max(0.35, 1 - dist / 1100);
      }
    }
  }

  public stopAll(): void {
    for (const node of this.peers.values()) {
      node.pc.close();
      node.audioEl.srcObject = null;
    }
    this.peers.clear();
    if (this.localStream) {
      for (const t of this.localStream.getTracks()) {
        t.stop();
      }
      this.localStream = null;
    }
    this.isMicEnabled = false;
    this.statusLabel = 'Mic tắt';
  }
}

export const voiceDeadZoneService = new VoiceDeadZoneService();
