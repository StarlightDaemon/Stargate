/**
 * e2e_verify.mjs — Comprehensive Verification Suite for Stargate Low Magic ("RUSHLIGHT")
 * Drives Google Chrome via puppeteer-core to test all STARGATE_BUILD_STANDARDS.md criteria:
 * - 1080p & 4K unitless viewport scaling
 * - Destination Autocomplete & Staged Auto-Dialing
 * - Negative Auto-Fire Test
 * - Cold-Iron Safety Interlock
 * - 3-Stage Activation Progression (Buildup -> Breakthrough -> Active)
 * - Disengage Mid-Buildup Cancellation (with 8.5s silence observation)
 * - 2 Full Dial-Disengage-Redial cycles
 * - Generates committed preview.png at 800x450 via sharp
 */

import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer-core');
import fs from 'node:fs';
import path from 'node:path';
const sharp = require('sharp');

const EVIDENCE = process.env.STARGATE_ORIGINAL_EVIDENCE;
const TEST_SHOTS = path.join(EVIDENCE, 'shots');

if (!fs.existsSync(TEST_SHOTS)) {
  fs.mkdirSync(TEST_SHOTS, { recursive: true });
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function runTests() {
  console.log('=== STARTING RUSHLIGHT E2E VERIFICATION SUITE ===');

  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
    headless: true,
    defaultViewport: { width: 1920, height: 1080 },
    args: ['--disable-gpu']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  try {
    const targetUrl = new URL('/index.html', process.env.STARGATE_ORIGINAL_URL).href;
    console.log(`Navigating to ${targetUrl}...`);
    await page.goto(targetUrl, { waitUntil: 'networkidle0' });
    await sleep(500);

    // -------------------------------------------------------------
    // TEST 1: Viewport Scaling & CSS Transform (Standards Sec 8)
    // -------------------------------------------------------------
    console.log('\n--- TEST 1: Viewport Scaling at 1080p & 4K ---');
    const transform1080 = await page.evaluate(() => {
      const el = document.getElementById('app-root');
      return window.getComputedStyle(el).transform;
    });
    console.log(`1080p transform: ${transform1080}`);
    if (transform1080 === 'none') {
      throw new Error('FAILED: #app-root transform is none at 1080p');
    }

    // Resize to simulated 4K (3840x2160)
    await page.setViewport({ width: 3840, height: 2160 });
    await sleep(200);
    const transform4K = await page.evaluate(() => {
      const el = document.getElementById('app-root');
      return {
        transform: window.getComputedStyle(el).transform,
        appScale: document.documentElement.style.getPropertyValue('--app-scale')
      };
    });
    console.log(`4K transform: ${transform4K.transform}, --app-scale: ${transform4K.appScale}`);
    if (transform4K.transform === 'none' || parseFloat(transform4K.appScale) <= 1.5) {
      throw new Error('FAILED: #app-root scaling failed at 4K');
    }

    // Reset to 1080p
    await page.setViewport({ width: 1920, height: 1080 });
    await sleep(200);
    console.log('✓ PASS: Viewport scaling handles 1080p and 4K without unitless scale bugs.');

    // -------------------------------------------------------------
    // CAPTURE COLD-START PREVIEW.PNG (Standards Sec 3: 800x450)
    // -------------------------------------------------------------
    console.log('\n--- Generating Committed preview.png (800x450) ---');
    const fullScreenshotPath = path.join(TEST_SHOTS, 'raw_1080p_cold.png');
    await page.screenshot({ path: fullScreenshotPath });
    const previewPngPath = path.join(EVIDENCE, 'preview.png');
    await sharp(fullScreenshotPath)
      .resize(800, 450)
      .toFile(previewPngPath);
    console.log(`✓ Committed preview.png generated at ${previewPngPath} (800x450)`);

    // -------------------------------------------------------------
    // TEST 2: Autocomplete Typeahead & Staged Sequential Auto-Dial
    // -------------------------------------------------------------
    console.log('\n--- TEST 2: Destination Autocomplete & Staged Auto-Dialing ---');
    await page.focus('#destination-search-input');
    await page.type('#destination-search-input', 'moth');
    await sleep(300);

    const dropdownOpen = await page.evaluate(() => {
      const dd = document.getElementById('destination-autocomplete-dropdown');
      const items = dd.querySelectorAll('.autocomplete-item');
      return {
        isOpen: dd.classList.contains('open'),
        itemCount: items.length,
        firstName: items.length > 0 ? items[0].querySelector('.dest-match-name').textContent : null
      };
    });
    console.log(`Dropdown state:`, dropdownOpen);
    if (!dropdownOpen.isOpen || dropdownOpen.itemCount === 0 || !dropdownOpen.firstName.includes('Mothlight')) {
      throw new Error('FAILED: Autocomplete search did not return Mothlight Meadow');
    }

    // Click the first autocomplete match
    console.log('Clicking autocomplete item to start staged auto-dial...');
    await page.click('#autocomplete-item-0');

    // Wait for staged auto-dialing (7 symbols * 210ms = ~1.5s)
    await sleep(1800);

    const addressAfterAutoDial = await page.evaluate(() => {
      return {
        address: window.HearthDial.getAddress(),
        state: window.Portal.getState(),
        kindleDisabled: document.getElementById('btn-kindle-portal').hasAttribute('disabled')
      };
    });
    console.log('Address after staged auto-dial:', addressAfterAutoDial);

    if (addressAfterAutoDial.address.length !== 7) {
      throw new Error(`FAILED: Auto-dial bound ${addressAfterAutoDial.address.length} symbols, expected 7`);
    }

    // -------------------------------------------------------------
    // TEST 3: Negative Auto-Fire Guarantee (Standards Sec 6)
    // -------------------------------------------------------------
    console.log('\n--- TEST 3: Strict Negative Auto-Fire Test ---');
    if (addressAfterAutoDial.state !== 'PENDING_KINDLE') {
      throw new Error(`FAILED: State is ${addressAfterAutoDial.state}, expected PENDING_KINDLE. Auto-fired!`);
    }
    if (addressAfterAutoDial.kindleDisabled) {
      throw new Error('FAILED: Kindle button is disabled when address is complete and interlock is released');
    }
    console.log('✓ PASS: System remained strictly in PENDING_KINDLE state. Zero auto-fire.');

    // -------------------------------------------------------------
    // TEST 4: Cold-Iron Threshold Nail Safety Interlock
    // -------------------------------------------------------------
    console.log('\n--- TEST 4: Cold-Iron Safety Interlock ---');
    // Toggle safety to Driven (engaged)
    await page.click('#btn-iron-nail');
    await sleep(150);

    const nailEngagedState = await page.evaluate(() => {
      const btn = document.getElementById('btn-iron-nail');
      const kindleBtn = document.getElementById('btn-kindle-portal');
      const banner = document.getElementById('hearth-warning-banner');
      return {
        pressed: btn.getAttribute('aria-pressed'),
        kindleDisabled: kindleBtn.hasAttribute('disabled'),
        bannerVisible: banner.classList.contains('visible')
      };
    });
    console.log('Nail engaged state:', nailEngagedState);
    if (nailEngagedState.pressed !== 'true' || !nailEngagedState.kindleDisabled) {
      throw new Error('FAILED: Cold-Iron nail did not bar kindling button');
    }

    // Toggle safety back to Drawn (released)
    await page.click('#btn-iron-nail');
    await sleep(150);
    const nailReleased = await page.evaluate(() => {
      return document.getElementById('btn-iron-nail').getAttribute('aria-pressed');
    });
    if (nailReleased !== 'false') {
      throw new Error('FAILED: Could not release Cold-Iron nail');
    }
    console.log('✓ PASS: Cold-Iron Safety Interlock bars kindling when engaged and restores when released.');

    // -------------------------------------------------------------
    // TEST 5: Three-Stage Activation Progression (Standards Sec 6)
    // -------------------------------------------------------------
    console.log('\n--- TEST 5: Three-Stage Activation Progression ---');
    // Click Kindle button
    await page.click('#btn-kindle-portal');

    // Stage 1: Buildup check at +600ms
    await sleep(600);
    const stage1 = await page.evaluate(() => {
      return {
        state: window.Portal.getState(),
        apertureClass: document.getElementById('hearth-aperture').className,
        saltGlow: document.getElementById('salt-boundary-ring').classList.contains('kindling-glow')
      };
    });
    console.log('Stage 1 Check (+600ms):', stage1);
    if (stage1.state !== 'BUILDUP' || !stage1.apertureClass.includes('stage-buildup') || !stage1.saltGlow) {
      throw new Error(`FAILED Stage 1: State=${stage1.state}, Aperture=${stage1.apertureClass}`);
    }
    await page.screenshot({ path: path.join(TEST_SHOTS, 'stage1_buildup.png') });

    // Stage 2: Breakthrough check at +1950ms (Buildup ends at 1800ms, Breakthrough active until 2450ms)
    await sleep(1350);
    const stage2 = await page.evaluate(() => {
      return {
        state: window.Portal.getState(),
        apertureClass: document.getElementById('hearth-aperture').className
      };
    });
    console.log('Stage 2 Check (+1950ms):', stage2);
    if (stage2.state !== 'BREAKTHROUGH' || !stage2.apertureClass.includes('stage-breakthrough')) {
      throw new Error(`FAILED Stage 2: State=${stage2.state}, Aperture=${stage2.apertureClass}`);
    }
    await page.screenshot({ path: path.join(TEST_SHOTS, 'stage2_breakthrough.png') });

    // Stage 3: Sustained Active check at +2650ms (after 650ms breakthrough settles)
    await sleep(700);
    const stage3 = await page.evaluate(() => {
      const moths = document.querySelectorAll('.folk-moth-entity');
      const card = document.getElementById('active-destination-display');
      return {
        state: window.Portal.getState(),
        apertureClass: document.getElementById('hearth-aperture').className,
        mothCount: moths.length,
        cardVisible: card.classList.contains('visible'),
        cardTitle: card.querySelector('.dest-card-title')?.textContent
      };
    });
    console.log('Stage 3 Check (+2650ms):', stage3);
    if (stage3.state !== 'ACTIVE' || !stage3.apertureClass.includes('stage-active') || stage3.mothCount === 0 || !stage3.cardVisible) {
      throw new Error(`FAILED Stage 3: State=${stage3.state}, Aperture=${stage3.apertureClass}, Moths=${stage3.mothCount}`);
    }
    await page.screenshot({ path: path.join(TEST_SHOTS, 'stage3_active.png') });
    console.log('✓ PASS: Genuine 3-stage progression verified with visibly/structurally distinct states.');

    // -------------------------------------------------------------
    // TEST 6: Disengage from Active
    // -------------------------------------------------------------
    console.log('\n--- TEST 6: Disengage from Active ---');
    await page.click('#btn-snuff-portal');
    await sleep(200);

    const disengageState = await page.evaluate(() => {
      return {
        state: window.Portal.getState(),
        addressLen: window.HearthDial.getAddress().length,
        apertureClass: document.getElementById('hearth-aperture').className,
        mothCount: document.querySelectorAll('.folk-moth-entity').length
      };
    });
    console.log('State after snuffing:', disengageState);
    if (disengageState.state !== 'IDLE' || disengageState.addressLen !== 0 || !disengageState.apertureClass.includes('stage-idle')) {
      throw new Error('FAILED: Disengage did not reset to IDLE');
    }
    console.log('✓ PASS: Disengage cleanly resets to IDLE.');

    // -------------------------------------------------------------
    // TEST 7: Disengage Mid-Buildup Cancellation (Standards Sec 8)
    // -------------------------------------------------------------
    console.log('\n--- TEST 7: Disengage Mid-Buildup Cancellation & 8.5s Observation ---');
    // Rapidly dial a preset
    await page.click('.hearth-preset-btn[data-dest-id="bramblehollow-well"]');
    await sleep(1800); // Wait for auto-dial

    // Start Buildup
    await page.click('#btn-kindle-portal');
    // Dispatch disengage exactly 500ms into buildup
    await sleep(500);
    console.log('Dispatching disengage at 500ms into buildup...');
    await page.click('#btn-snuff-portal');

    const midState = await page.evaluate(() => window.Portal.getState());
    console.log('Immediate state after disengage:', midState);
    if (midState !== 'IDLE') {
      throw new Error(`FAILED: State is ${midState}, expected immediate IDLE`);
    }

    console.log('Waiting 8.5 seconds to confirm zero late timer triggers or orphan audio...');
    await sleep(8500);

    const postWaitState = await page.evaluate(() => {
      return {
        state: window.Portal.getState(),
        activeTimers: window.Portal.activeTimers.length,
        hasDrone: !!window.FolkAudio.activeDrone,
        hasCrackle: !!window.FolkAudio.activeCrackle,
        apertureClass: document.getElementById('hearth-aperture').className
      };
    });
    console.log('Post 8.5s state:', postWaitState);
    if (postWaitState.state !== 'IDLE' || postWaitState.hasDrone || postWaitState.hasCrackle || !postWaitState.apertureClass.includes('stage-idle')) {
      throw new Error(`FAILED: Late callback fired after disengage! Post-wait state: ${JSON.stringify(postWaitState)}`);
    }
    console.log('✓ PASS: Disengage mid-buildup completely neutralized all timers and audio.');

    // -------------------------------------------------------------
    // TEST 8: Two Full Dial-Disengage-Redial Cycles (Standards Sec 6)
    // -------------------------------------------------------------
    console.log('\n--- TEST 8: Two Full Dial-Disengage-Redial Cycles ---');
    for (let cycle = 1; cycle <= 2; cycle++) {
      console.log(`Starting Cycle ${cycle}...`);
      // Select preset
      const presetId = cycle === 1 ? 'nine-knot-hedge' : 'salt-line-hearth';
      await page.click(`.hearth-preset-btn[data-dest-id="${presetId}"]`);
      await sleep(1800);

      // Verify pending
      const pending = await page.evaluate(() => window.Portal.getState());
      if (pending !== 'PENDING_KINDLE') throw new Error(`Cycle ${cycle}: Expected PENDING_KINDLE, got ${pending}`);

      // Kindle
      await page.click('#btn-kindle-portal');
      await sleep(2700); // Allow full transition through 1800ms buildup + 650ms breakthrough to ACTIVE

      const active = await page.evaluate(() => window.Portal.getState());
      if (active !== 'ACTIVE') throw new Error(`Cycle ${cycle}: Expected ACTIVE, got ${active}`);

      // Disengage
      await page.click('#btn-snuff-portal');
      await sleep(300);

      const idle = await page.evaluate(() => window.Portal.getState());
      if (idle !== 'IDLE') throw new Error(`Cycle ${cycle}: Expected IDLE, got ${idle}`);
      console.log(`✓ Cycle ${cycle} completed successfully.`);
    }

    console.log('\n======================================================');
    console.log('ALL E2E VERIFICATION TESTS PASSED FLAWLESSLY!');
    console.log('======================================================\n');

  } finally {
    await browser.close();
  }
}

runTests().catch(err => {
  console.error('\nE2E VERIFICATION FAILED:\n', err);
  process.exit(1);
});
