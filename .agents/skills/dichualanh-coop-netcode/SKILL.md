---
name: dichualanh-coop-netcode
description: >-
  Use when building or debugging 1-4P online Co-op rooms, invite links, Async World Traffic
  Heatmaps, WebRTC voice/camera bursts, or Web Audio dead-zone signal filtering for Đi Chữa Lành.
---

# Co-op Netcode, WebRTC Burst & Dead-Zone Voice Pipeline

## Split Synchronization Model
1. **Authoritative Actions (`@dichualanh/shared` on Cloudflare Durable Objects / PartyKit):** Packing/stealing suitcase items, spending group funds, cutting in line, toggling home switches, and friendly-fire damage MUST execute on the room server via deterministic reducers (`~2–5 KB/s/room`) to prevent duplicate spending race conditions.
2. **Local 60fps Ragdoll Polish:** Broadcast compact `(x, y, facing, actionEvent)` snapshots at `15–20 Hz` and interpolate spring walk cycles, knockback bounces, and flying sandals locally on each client.

## Battery, Bandwidth & Dead-Zone Guardrails
- **Live Camera Burst Only:** During normal movement, display periodic static face snapshots (`160x160`). Activate continuous P2P WebRTC video streams ONLY during the `15–20s` Check-in photo window.
- **Async World Traffic:** Aggregate anonymous room counts per destination into a `crowdDensity (0.0–1.0)` value to spawn AI queues instead of running expensive MMO hubs.
- **Web Audio Dead-Zone Filter:** Route P2P voice audio through `GainNode` (2D proximity falloff) and `BiquadFilterNode` (`bandpass ~1100 Hz` + intermittent packet dropout on `'E'`, mute beyond `220px` radius on `'NO_SERVICE'`).
