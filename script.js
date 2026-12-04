/* ==========================================================================
   ELA FESTIVAL BROADCAST DECK — MASTER INTERACTION & PHYSICS ENGINE
   ========================================================================== */

// 1. College Event Data Stream (What the Tuner Dial Scans)
const EVENT_STATIONS = [
  {
    freq: "104.2 MHZ",
    code: "FEST-2026",
    name: "SPRING CARNIVAL & SOUNDCLASH",
    date: "MAR 28 • MAIN QUAD",
    status: "TICKETS LIVE",
    headline: "Phase 1 lineup dropped: 12 student bands and guest headliners across 2 stages."
  },
  {
    freq: "98.5 MHZ",
    code: "HACK-09",
    name: "36HR COUNCIL CODE SPRINT",
    date: "APR 12 • INNOVATION LAB",
    status: "REGISTRATION OPEN",
    headline: "Over $5,000 in bounties for civic campus apps, UI design, and creative tech."
  },
  {
    freq: "91.1 MHZ",
    code: "NIGHT-CULT",
    name: "ANNUAL ACOUSTIC SUNSET",
    date: "MAY 04 • AMPHITHEATER",
    status: "SEATS LIMITED",
    headline: "Open mic entries are now reviewed. Stage logistics volunteer slots available."
  },
  {
    freq: "108.0 MHZ",
    code: "ELECTIONS",
    name: "COUNCIL GENERAL ASSEMBLY",
    date: "MAY 20 • CENTRAL AUDITORIUM",
    status: "MANDATORY ATTENDANCE",
    headline: "Manifesto reading and executive portfolio voting for the incoming academic term."
  }
];

// 2. Hardware Sound Synthesizer (Native Web Audio — No MP3 downloads)
class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Crisp mechanical spring-switch snap
  playSwitchClick(isOn) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    // Metallic impact pulse
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isOn ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isOn ? 1800 : 1200, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.04);
    
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);

    // Deep chassis thud
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(140, now);
    subOsc.frequency.exponentialRampToValueAtTime(30, now + 0.06);

    subGain.gain.setValueAtTime(0.3, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.06);
  }

  // Rotary tick sound for dial notches
  playDialTick() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(850, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.015);
    
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.015);
  }
}

const sound = new SoundEngine();

// 3. Spring-Physics Hanging Cord Engine
class PullCordPhysics {
  constructor(canvas, handle, onTrigger) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.handle = handle;
    this.onTrigger = onTrigger;

    // Anchor point at top lamp socket
    this.anchorX = 45;
    this.anchorY = 0;
    
    // Physics variables
    this.restingLength = 140;
    this.currentY = this.restingLength;
    this.targetY = this.restingLength;
    this.velocityY = 0;
    this.stiffness = 0.18;
    this.damping = 0.82;
    
    this.isDragging = false;
    this.dragStartY = 0;
    this.pullThreshold = 80;
    this.hasTriggeredThisPull = false;

    this.resize();
    this.bindEvents();
    this.loop();
  }

  resize() {
    this.canvas.width = 90;
    this.canvas.height = 360;
  }

  bindEvents() {
    const startDrag = (clientY) => {
      sound.init();
      this.isDragging = true;
      this.dragStartY = clientY - (this.currentY - this.restingLength);
      this.hasTriggeredThisPull = false;
    };

    const moveDrag = (clientY) => {
      if (!this.isDragging) return;
      const rawDelta = clientY - this.dragStartY;
      const stretch = Math.max(0, Math.min(rawDelta, 140)); // Max stretch 140px
      this.targetY = this.restingLength + stretch;

      // Check trigger threshold
      if (stretch > this.pullThreshold && !this.hasTriggeredThisPull) {
        this.hasTriggeredThisPull = true;
        this.onTrigger();
      }
    };

    const endDrag = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.targetY = this.restingLength; // Snap back
    };

    // Mouse handlers
    this.handle.addEventListener('mousedown', (e) => startDrag(e.clientY));
    window.addEventListener('mousemove', (e) => moveDrag(e.clientY));
    window.addEventListener('mouseup', endDrag);

    // Touch handlers (Mobile support)
    this.handle.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) startDrag(e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) moveDrag(e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('touchend', endDrag);
  }

  updatePhysics() {
    if (!this.isDragging) {
      // Spring harmonic motion: F = -k * x
      const displacement = this.targetY - this.currentY;
      const springForce = displacement * this.stiffness;
      this.velocityY = (this.velocityY + springForce) * this.damping;
      this.currentY += this.velocityY;
    } else {
      this.currentY = this.targetY;
    }

    // Position the handle element
    this.handle.style.top = `${this.currentY}px`;
  }

  renderBeads() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const totalBeads = 18;
    const startY = this.anchorY;
    const endY = this.currentY;

    // Draw individual metallic brass beads
    for (let i = 0; i <= totalBeads; i++) {
      const progress = i / totalBeads;
      const beadY = startY + (endY - startY) * progress;
      
      // Slight pendulum natural sag
      const sagX = Math.sin(progress * Math.PI) * 1.5;
      const beadX = this.anchorX + sagX;

      // Bead drop shadow
      this.ctx.beginPath();
      this.ctx.arc(beadX + 1, beadY + 1, 2.8, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      this.ctx.fill();

      // Brass gradient bead
      const grad = this.ctx.createRadialGradient(
        beadX - 1, beadY - 1, 0.5,
        beadX, beadY, 3
      );
      grad.addColorStop(0, '#FFF1C5');
      grad.addColorStop(0.5, '#D4A853');
      grad.addColorStop(1, '#664C1B');

      this.ctx.beginPath();
      this.ctx.arc(beadX, beadY, 2.6, 0, Math.PI * 2);
      this.ctx.fillStyle = grad;
      this.ctx.fill();
    }
  }

  loop() {
    this.updatePhysics();
    this.renderBeads();
    requestAnimationFrame(() => this.loop());
  }
}

// 4. Main Controller Initialization
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const cordCanvas = document.getElementById('cordCanvas');
  const pullHandle = document.getElementById('pullHandle');
  const lightCone = document.getElementById('lightCone');
  
  let isPoweredOn = false;

  // Toggle Room Illumination
  const togglePower = () => {
    isPoweredOn = !isPoweredOn;
    sound.playSwitchClick(isPoweredOn);

    if (isPoweredOn) {
      root.classList.remove('power-off');
      root.classList.add('power-on');
      pullHandle.setAttribute('aria-label', 'Pull cord to switch to dark mode');
    } else {
      root.classList.remove('power-on');
      root.classList.add('power-off');
      pullHandle.setAttribute('aria-label', 'Pull cord to turn on lights');
    }
  };

  // Initialize Cord Physics
  if (cordCanvas && pullHandle) {
    new PullCordPhysics(cordCanvas, pullHandle, togglePower);
  }

  // 5. Dynamic Light Cast Following Mouse
  window.addEventListener('pointermove', (e) => {
    if (!isPoweredOn) return;
    const normX = (e.clientX / window.innerWidth) * 100;
    // Subtly shift radial light center to create dynamic physical shadows
    lightCone.style.background = `radial-gradient(
      circle 900px at ${normX}% 60px,
      transparent 0%,
      rgba(6, 7, 9, 0.15) 55%,
      rgba(6, 7, 9, 0.94) 92%
    )`;
  });

  // 6. Rotary Knob Event Tuner
  const knob = document.getElementById('rotaryKnob');
  const freqIndicator = document.getElementById('freqIndicator');
  const eventCode = document.getElementById('eventCode');
  const eventName = document.getElementById('eventName');
  const eventDate = document.getElementById('eventDate');
  const eventStatus = document.getElementById('eventStatus');
  const feedHeadline = document.getElementById('feedHeadline');

  let activeIndex = 0;
  let knobAngle = 0;
  let isDraggingKnob = false;
  let lastPointerAngle = 0;

  function updateStation(index) {
    if (index === activeIndex) return;
    activeIndex = index;
    sound.playDialTick();

    const data = EVENT_STATIONS[index];
    freqIndicator.textContent = data.freq;
    eventCode.textContent = data.code;
    eventName.textContent = data.name;
    eventDate.textContent = data.date;
    eventStatus.textContent = data.status;
    feedHeadline.textContent = data.headline;
    knob.setAttribute('aria-valuenow', index);
  }

  function getAngle(e) {
    const rect = knob.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
  }

  if (knob) {
    const onStart = (e) => {
      sound.init();
      isDraggingKnob = true;
      lastPointerAngle = getAngle(e);
    };

    const onMove = (e) => {
      if (!isDraggingKnob) return;
      const currentAngle = getAngle(e);
      let delta = currentAngle - lastPointerAngle;

      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;

      knobAngle += delta;
      lastPointerAngle = currentAngle;
      knob.style.transform = `rotate(${knobAngle}deg)`;

      // Map rotation to 4 event stations (every 90 degrees)
      const normalized = Math.floor(((knobAngle % 360) + 360) / 90) % 4;
      updateStation(normalized);
    };

    const onEnd = () => {
      isDraggingKnob = false;
    };

    knob.addEventListener('mousedown', onStart);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onEnd);

    knob.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onEnd);
  }

  // 7. Live 60 FPS CRT Oscilloscope Waveform
  const scopeCanvas = document.getElementById('scopeCanvas');
  const sliderHype = document.getElementById('sliderHype');
  const sliderBass = document.getElementById('sliderBass');
  const valHype = document.getElementById('valHype');
  const valBass = document.getElementById('valBass');
  const valLights = document.getElementById('valLights');
  const sliderLights = document.getElementById('sliderLights');

  if (scopeCanvas) {
    const ctx = scopeCanvas.getContext('2d');
    let phase = 0;

    function renderScope() {
      scopeCanvas.width = scopeCanvas.clientWidth;
      scopeCanvas.height = scopeCanvas.clientHeight;

      const w = scopeCanvas.width;
      const h = scopeCanvas.height;
      const mid = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Grid dots
      ctx.fillStyle = 'rgba(0, 245, 212, 0.08)';
      for (let x = 0; x < w; x += 16) {
        for (let y = 0; y < h; y += 12) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }

      // Read live faders for waveform amplitude and frequency
      const hype = sliderHype ? parseInt(sliderHype.value, 10) : 78;
      const bass = sliderBass ? parseInt(sliderBass.value, 10) : 92;
      const amp = (bass / 100) * (mid * 0.7);
      const freq = 0.03 + (hype / 100) * 0.05;

      // Glow beam line
      ctx.beginPath();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#00F5D4';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#00F5D4';

      for (let x = 0; x < w; x++) {
        const y = mid + Math.sin(x * freq + phase) * amp * Math.cos((x * 0.01) + phase * 0.5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += 0.05;
      requestAnimationFrame(renderScope);
    }

    renderScope();
  }

  // Fader Input Listeners
  if (sliderHype && valHype) {
    sliderHype.addEventListener('input', () => { valHype.textContent = `${sliderHype.value}%`; });
  }
  if (sliderBass && valBass) {
    sliderBass.addEventListener('input', () => { valBass.textContent = `${sliderBass.value}%`; });
  }
  if (sliderLights && valLights) {
    sliderLights.addEventListener('input', () => { valLights.textContent = `${sliderLights.value}%`; });
  }

  // 8. VIP Admit Pass Dispenser (Peak Interaction)
  const btnPass = document.getElementById('btnPass');
  const printTray = document.getElementById('printTray');

  if (btnPass && printTray) {
    btnPass.addEventListener('click', () => {
      sound.init();
      sound.playSwitchClick(true);
      printTray.classList.toggle('ejected');
    });
  }

  // 9. Master Rocker Switch
  const rocker = document.getElementById('rockerSwitch');
  if (rocker) {
    rocker.addEventListener('click', () => {
      sound.init();
      const isActive = rocker.classList.toggle('active');
      rocker.setAttribute('aria-checked', isActive);
      sound.playSwitchClick(isActive);
    });
  }
});
