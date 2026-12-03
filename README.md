<p align="center">
  <img src="web-flasher/aethermesh-logo.svg" width="108" height="108" alt="AetherMesh logo">
</p>

# AetherMesh

> **On hold (December 2026).** AetherMesh is paused for the foreseeable future
> and is not being actively developed. The code, the published firmware and the
> [web flasher](https://silentwolf75.github.io/AetherMesh/) stay up as they are,
> but no new releases, fixes or support are planned. In my own field testing,
> messages between nodes were often not delivered, so don't rely on it for
> anything that matters. The newest builds are in the `v1.3.4-beta.3`
> pre-release; the last Stable release is `v1.3.1`. If you want a LoRa mesh that
> works today, look at [Meshtastic](https://meshtastic.org) or
> [MeshCore](https://github.com/meshcore-dev/MeshCore).

AetherMesh is a LoRa mesh networking project with custom node firmware, an
Android companion app, and a browser-based firmware flasher. A phone connects to
a nearby node over Bluetooth LE, then that node relays messages and telemetry
across the long-range LoRa mesh.

```text
Android app <-> BLE <-> AetherMesh node <-> LoRa mesh <-> AetherMesh nodes
```

## Current Highlights

- Peer-to-peer LoRa mesh with broadcast, direct messages, route discovery, and
  expiring packet deduplication, congestion-aware forwarding, and bounded
  reliable delivery retries.
- Live two-way traceroute with per-hop RSSI/SNR and route learning from the
  observed forward and return paths.
- Android app with Chats, Nodes, Map, Settings, diagnostics, firmware updates,
  channel controls, and background BLE service support.
- Encrypted chat secrets stored outside the SQLite database, salted PBKDF2 key
  derivation for new encrypted messages, and authenticated AES-GCM payloads.
- Per-node identity keys (X25519 for agreement, Ed25519 for signed
  announcements), generated on the node and kept across firmware updates. Direct
  messages are sealed to the recipient's key with ChaCha20-Poly1305, so relays
  carry ciphertext they cannot read. Keys are trusted on first use: a key that
  changes is reported in the app rather than accepted silently, with fingerprints
  to compare in person.
- Shared protobuf wire format across Android, BLE, and LoRa packets.
- BLE configuration for radio settings, GPS/position behavior, node naming,
  security keys, and device preferences.
- Firmware update flows from the app: ESP32-S3 boards use chunked BLE OTA
  `.bin` updates, while RAK boards can enter Nordic DFU for `.zip` updates.
- Browser flasher for first-time setup and recovery, published through GitHub
  Pages and bundled by GitHub Actions with artifact size and SHA-256 checks.
- Color T-Deck interface with hardware keyboard input and multiple full-screen
  status pages.
- Initial Elecrow CrowPanel 3.5 TFT target with SX1262 LoRa, BLE, OTA, and
  centered color dashboard output.

## Supported Hardware

| Board | Platform | Notes |
|-------|----------|-------|
| Heltec WiFi LoRa 32 V4 | ESP32-S3 | Default firmware target; OLED UI, GPS support, BLE OTA, USB/web flashing |
| Heltec WiFi LoRa 32 V3 | ESP32-S3 | Firmware target with OLED UI and USB/web flashing |
| LILYGO T-Deck | ESP32-S3 | Color screen UI, keyboard input, SX1262 LoRa, USB/web flashing |
| Elecrow CrowPanel Advance 3.5 TFT | ESP32-S3 | Initial CrowPanel firmware target with ILI9488 color UI and SX1262 LoRa |
| RAK WisBlock RAK4631 | nRF52840 | SX1262 LoRa, WisBlock GPS support, Nordic DFU update path |
| RAK3401 1W | nRF52840 | High-power RAK variant using the RAK4631 target base |
| RAK19026 | nRF52840 | WisBlock display and power-management target with UF2 web flashing |
| LILYGO T-Echo | nRF52840 | T-Echo firmware target and web flasher UF2 flow |
| SenseCAP Card Tracker T1000-E | nRF52840 | LR1110 LoRa + AG3335 GPS; UF2 / Nordic DFU (`seeed_t1000_e`) |

## Repository Layout

| Path | What it is |
|------|------------|
| `app/` | Android companion app built with Kotlin and Jetpack Compose |
| `firmware/` | PlatformIO C++ firmware for ESP32-S3 and nRF52840 nodes |
| `proto/` | Protocol Buffer definitions shared by app and firmware |
| `web-flasher/` | GitHub Pages USB/UF2 firmware flasher |
| `web/` | ESP Web Tools style installer assets |
| `docs/` | Flashing notes, OTA notes, and development history |
| `tools/` | Helper scripts for staging firmware artifacts |

## Android App

The app is the day-to-day control surface for the mesh:

- Connects to nearby AetherMesh nodes over BLE and keeps the link alive in a
  foreground service.
- Sends and receives mesh chat messages.
- Shows known nodes, routes, telemetry, battery state, firmware versions, and
  GPS/map positions.
- Keeps configured network names synchronized while preserving explicit local
  aliases, using full 32-bit node identities throughout the app database.
- Runs direct one-hop range tests with delayed-reply tracking and signal data
  from both ends of the radio link.
- Applies radio, GPS, channel, security, and device settings over BLE.
- Updates firmware wirelessly once a node already has an OTA-capable build.

Build with Android Studio or the Gradle wrapper:

```bash
cd app
./gradlew :app:assembleDebug
./gradlew :app:installDebug
```

Create `app/local.properties` with your Android SDK path if Android Studio has
not already created it:

```properties
sdk.dir=/path/to/Android/Sdk
```

## Firmware

Firmware is built with PlatformIO.

```bash
cd firmware
pio run -e heltec_v4
pio run -e heltec_v4 -t upload
pio device monitor
```

Current PlatformIO environments:

```text
heltec_v4
heltec_v3
rak4631
rak3401_1w
rak19026
lilygo_t_echo
lilygo_t_deck
elecrow_crowpanel_35
seeed_t1000_e
```

The firmware includes LoRa transport, routing, BLE GATT services, telemetry,
GPS handling, board-specific display support, battery reporting, settings
storage, and firmware update control.

## Web Flasher

The web flasher is intended for first-time setup and recovery:

[https://silentwolf75.github.io/AetherMesh/](https://silentwolf75.github.io/AetherMesh/)

It supports the current target list in the UI:

- Heltec V4 and Heltec V3 as merged ESP32-S3 USB images.
- LILYGO T-Deck as a merged ESP32-S3 USB image.
- Elecrow CrowPanel 3.5 TFT as a merged ESP32-S3 USB image.
- RAK4631, RAK3401 1W, RAK19026, LILYGO T-Echo, and SenseCAP T1000-E as nRF52 UF2 drag-and-drop builds.

GitHub Actions builds the firmware and Android APK, writes a flasher manifest,
verifies target parity and deterministic mesh scenarios, records artifact
SHA-256 hashes, and deploys `web-flasher/` to GitHub Pages.

Useful local release checks:

```bash
python tools/validate_release_targets.py
python -m unittest tools.test_mesh_simulator tools.test_write_firmware_manifest tools.test_hardware_qualification
node tools/check_web_flasher.js
```

For local testing:

```bash
cd web-flasher
python -m http.server 8000
```

Then open `http://localhost:8000` in desktop Chrome, Edge, or another browser
with Web Serial support.

## BLE GATT Contract

| Item | UUID |
|------|------|
| Service | `a75e0001-8b01-4475-bf7d-9477b83e7953` |
| TX, phone to node | `a75e0002-8b01-4475-bf7d-9477b83e7953` |
| RX, node to phone | `a75e0003-8b01-4475-bf7d-9477b83e7953` |

Nodes advertise as `AetherMesh-XXXX`, where `XXXX` is the lower 16 bits of the
node ID in hex. Packets on BLE and LoRa are protobuf-encoded `MeshPacket`
messages.

## Regenerating Protobuf Code

The shared wire format lives in `proto/mesh.proto`.

- Android regenerates Kotlin classes automatically during Gradle builds.
- Firmware uses committed nanopb C files. After changing `mesh.proto`, run:

```bash
cd proto
python generate_proto.py
```

That writes `firmware/src/mesh.pb.c` and `firmware/src/mesh.pb.h`.

## Flashing Notes

- The first OTA-capable build must be installed over USB. A node that does not
  already include the OTA receiver cannot receive an OTA update.
- After that first bootstrap, Heltec/ESP32-S3 boards can update from the app
  using a `.bin` firmware file.
- RAK boards use their bootloader DFU path and a `.zip` package from the
  Android app.
- RAK4631, RAK3401 1W, RAK19026, T-Echo, and T1000-E can be installed from the web flasher with UF2
  drag-and-drop builds.
- Heltec, T-Deck, and CrowPanel ESP32-S3 targets can be installed from the web
  flasher with merged USB images.
- Do not flash firmware for one board family onto another board family.
- Verify published files against `SHA256SUMS.txt`; the web flasher performs the
  same size and SHA-256 validation automatically.

## Firmware Channels

Two channels, both deliberate publications. Each verifies a published SHA-256
before anything is written to a board.

| Channel | What it is | Where it comes from |
| --- | --- | --- |
| Stable | Tested on hardware | GitHub releases that are not pre-releases |
| Beta | Published on purpose to be tested, not yet qualified | GitHub pre-releases |

Pick a channel in the app under firmware updates, or in the browser flasher.
There is no continuous "tip" channel: an automatic build of whatever last landed
is not something to hand a radio in the field. Stable never serves a beta and
beta never serves a stable version, and neither falls back to the other — an empty
channel reports itself empty, which is better than quietly installing something
you did not choose. A local `.bin` or `.zip` can always be flashed directly.

Maintainers publish a beta with the `Publish beta pre-release` workflow (CI must
pass; the tag must contain `-beta.`) and a stable release with
`Prepare qualified stable release`, which additionally requires hardware
qualification evidence for the exact commit.

## Release Trust

The public workflow produces SHA-256 checksums, verifies every browser download,
and publishes GitHub build-provenance attestations. It produces a release-signed
Android APK when maintainer-owned signing secrets are configured and labels the
fallback debug build otherwise. ESP32 BLE OTA validates SHA-256 before finalizing
an update. See `docs/SECURE-RELEASES.md`; no private production key is stored in
this repository.

## Status

On hold since December 2026: see the note at the top of this page. The Heltec,
RAK, T-Echo, T1000-E, T-Deck, and CrowPanel targets all build and are in the
repository. The hardware qualification described in
`docs/HARDWARE-VALIDATION.md` was never completed for the `v1.3.4` betas, so
none of them was promoted to Stable.

## Contributors

AetherMesh is created and maintained by **William Lovell**, developed with the
assistance of several AI coding collaborators across the project's lifetime:

- **Antigravity** (Google) — early architecture and initial firmware/app work.
- **ChatGPT** (OpenAI) — firmware, app, and web-flasher development.
- **Claude** (Anthropic) — firmware, app, and infrastructure development.

> Note: GitHub's auto-generated Contributors graph reflects commit authorship
> and only lists linked GitHub accounts. This section credits the AI tools used,
> which don't have GitHub accounts of their own.
