# Changelog

All notable changes to **AUREOLE — Meadowlark Atomic Exposition · Threshold Pavilion** are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Buildup visibility

Give the buildup aperture a faint steady teal field under its expanding glow. The onset of excitation now stays visible even at the dimmest part of the pulse.

### Stage appearance — 2026-11-30

Reduce the centre glow while the address is pending. The outer pulse still signals readiness. On local Chrome the original aperture luminance check moved from 45.3 to 41.3 (required below 45), and all 104 original checks passed.

### Shared verification dependencies — 2026-11-08

- Removed duplicate `puppeteer-core`, `pngjs` declarations in favor of the repository's locked development tools. Existing package commands and non-dependency metadata are unchanged; install the shared tools with `npm ci --ignore-scripts` at the repository root before browser verification.
- Adopted the exact npm-generated manifest and lockfile emitted by hosted run `42510716794`, job `128822957920`, after byte-count and SHA-256 verification. This candidate passed a clean install, installed-tree check, native CommonJS/ES-module resolution and a full audit with zero findings. The wider candidate job failed on other targets; this entry records only this exhibit's successful candidate.
- The existing original-suite aperture-luminance and stage-distance pixel failures remain FAIL; no predicate or runtime asset was changed. Historical operator disposition is preserved.

### Shared preview consolidation — 2026-11-08

**Performed by:** Codex maintenance session.

- Replaced the private static handler with shared loopback-only preview after
  real HTTP asset/security qualification and paired original-stage visual review.
  Preserves default port 8733, `PORT`, and synchronous `startServer(port)` / `PORT`
  exports; private files receive 403, POST 405, malformed escapes 400.
- Client assets and original 104 predicates remain unchanged. Historical/shared
  run `42509607423` reports 103/104 and 102/104, respectively. The pending `<45`
  and stage-pair `≥25` pixel failures remain recorded, including the earlier run
  where both failed in both modes. README records exact current measurements.
- This is infrastructure equivalence with diagnosed baseline failures, not full
  functional acceptance. Original operator history is preserved; release HOLD.

**Built by:** Claude Sonnet 5 (keyboard-focus / reduced-motion CSS) and Claude Fable 5.1 (every other item), in catalog-wide maintenance commits of 2026-09-04. Entry backfilled 2026-09-04 by Claude Fable 5.1 from the commit diffs. Version number left unchanged; whether any item warrants a bump is for operator review.

### Added
- Keyboard focus indicators: `:focus-visible` outlines (2px, 3px offset) in `--turq` on the `.iso` isotope keys, `#discharge`, `#shutter` and the `#corner` buttons; in `--cream` on the `.preset` cards; and in `--coral` on `#excite` and `#guideClose`. Added alongside the existing hover rules; no existing rule altered.

### Changed
- `version.json` restructured to the catalog's common shape: `version`, `model` and `built` at top level, with `name`, `folder` and `status` preserved verbatim under a `meta` object. The stray `port` key (local dev-server environment data) was removed. Version value unchanged.
- Test harness `test/run-tests.mjs`: the hardcoded Chrome candidate list (Windows, Linux and macOS paths) was replaced by `resolveChrome()`, which takes `CHROME_PATH` or `PUPPETEER_EXECUTABLE_PATH`, falls back to puppeteer's own `executablePath()`, and otherwise fails with an explicit error naming `CHROME_PATH`. No absolute local path remains in the harness. Harness only; runtime unchanged.

## [1.0.0] - 2026-09-02

**Built by:** Claude Fable 5.1 (`claude-fable-5-1`). Reasoning level: not observable from inside the build session, so not recorded rather than guessed.

**Status:** confirmed by direct operator hands-on testing (2026-09-02) — see "Verified" below.

### Verified
- Direct operator testing (2026-09-02) confirmed the build works as intended, end to end. This confirmation is the operator's own hands-on testing, not the build's automated self-test; the harness results listed under "Added" supported it but do not stand in for it.

### Added
- **Atompunk register, digital-native.** Midnight-teal ground with turquoise, coral, and butter-cream glow; Googie starburst selector, boomerang outline, cantilevered console wedge, asterisk ornaments. Flat fill, stroke, and glow only — no simulated chrome, Bakelite, or metal anywhere. Deliberately distinct from the retro build's charcoal-and-green-phosphor storage-oscilloscope console in both palette and concept.
- **Bohr-shell ring as a working instrument.** Seven concentric shells (K–Q) each carry an orbiting electron at its own rate and sense. Seating an isotope makes the next shell hunt (electron races, orbit wobbles, resonance arc sweeps, meter climbs) then capture (starburst pop, shell lights, nucleus gains a dot, seat tile fills, manifest lamp lights, spectrograph line appears).
- **Original lock mechanism:** resonance hunt → capture, hand pace ≈1.3 s per shell (measured 1.26–1.31 s), cam pace ≈0.6 s per shell.
- **Three-stage excitation:** buildup (2.3 s shell contraction, electron acceleration, swelling nucleus, T− countdown, theremin glide with rising noise), breakthrough (0.7 s cream flash with coral rays, sixteen starburst spikes, noise burst plus chord), sustained open (rotating conic corona with outward sparks, breathing halo, detuned hum, faster Geiger ticks). Aperture luminance on the verified run: pending 44 · buildup 72 · breakthrough 221 · active 176 (every pair ≥ 25 apart).
- **No auto-fire.** Seven seated shells leave the console pending; only EXCITE proceeds. Verified as a negative case with real events (2.5 s hold after the seventh capture, by hand and by cam).
- **DISCHARGE always reachable:** from pending, mid-cam (cancels remaining stops), mid-buildup (never reaches breakthrough), and from an open threshold. Two full dial → discharge → redial cycles verified with hit-tested events.
- **Lead Shutter** interlock, released by default; engaged, it refuses captures, cams, and excitation with a blinking warning, red-flashing shells, and a buzzer, and the warning stays visible until release.
- **Five preset cams** (quick-dial) with an in-universe justification (pre-cut tuning profiles; the servo runs to each stop without hunting but cannot skip one). Verified: 7 shells in 4.07 s vs 8.9 s by hand, every step ≥ 0.5 s apart, mid-sequence screenshot with three seated and one hunting. One dark cam (MOONGLOW COURT) collapses after breakthrough with no answering resonance.
- **Rapid-input queue:** clicks faster than the hunt are queued through the normal validation path and seat in order; duplicates and out-of-turn cams are refused with a visible reason.
- **Coupled readouts:** spectrograph strip, shell manifest lamps, countdown, resonance meter, Exposition Standard Time clock, hyperfine cycle counter, shell energy, threshold flux, teletype log.
- **Procedural Web Audio:** Geiger-tick ambient, theremin hunt glide, capture ping, servo whirr, buildup glide and noise bed, breakthrough burst and chord, open hum, discharge sweep and relay clack, refusal buzzer, dark-route sag.
- **Viewport fit** via a JS-computed bare `--fit` custom property; `transform` verified applied at 1920×1080 (`--fit` 1) and 3840×2160 (`--fit` 2). Corner chrome lives outside the scaled stage. Global `[hidden]{display:none!important}` reset.
- **Puppeteer verification harness** (`npm test`): 104 checks with hit-tested real pointer events, externally timed captures, screenshot-based aperture metrics, and 15 named screenshots.

### Known issues
- None found by the automated harness or by the operator's hands-on testing (2026-09-02).
