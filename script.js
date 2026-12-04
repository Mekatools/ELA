/* ==========================================================================
   ELA FESTIVAL ROAD — INTERACTIVE PHYSICS & DYNAMIC CHROMATIC ENGINE
   ========================================================================== */

// 1. Procedural Audio Synthesizer (Zero External MP3s)
class TactileAudio {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) this.ctx = new AudioContextClass();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Heavy mechanical switch snap (*CLACK*)
  playSwitchSnap(isIgniting) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // High metallic ping
    const ping = this.ctx.createOscillator();
    const pingGain = this.ctx.createGain();
    ping.type = isIgniting ? 'triangle' : 'sine';
    ping.frequency.setValueAtTime(isIgniting ? 1600 : 900, now);
    ping.frequency.exponentialRampToValueAtTime(120, now + 0.05);

    pingGain.gain.setValueAtTime(0.4, now);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    ping.connect(pingGain);
    pingGain.connect(this.ctx.destination);
    ping.start(now);
    ping.stop(now + 0.05);

    // Deep structural chassis thud
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(150, now);
    sub.frequency.exponentialRampToValueAtTime(40, now + 0.08);

    subGain.gain.setValueAtTime(0.35, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    sub.connect(subGain);
    subGain.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.08);
  }

  // Soft tactile card rustle / paper tap
  playCardTap() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.03);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
  }
}

const audio = new TactileAudio();

// 2. Solitary Hanging Pull-Cord Physics Engine
class SolitaryCordRig {
  constructor(canvas, handle, onIgnite) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.handle = handle;
    this.onIgnite = onIgnite;

    this.anchorX = 45;
    this.anchorY = 0; // Drops directly from the very top viewport edge
    this.restingLength = 130;
    this.currentY = this.restingLength;
    this.targetY = this.restingLength;
    this.velocityY = 0;
    this.stiffness = 0.16;
    this.damping = 0.84;

    this.isDragging = false;
    this.dragStartY = 0;
    this.pullThreshold = 75;
    this.hasTriggered = false;

    this.resize();
    this.bindEvents();
    this.loop();
  }

  resize() {
    this.canvas.width = 90;
    this.canvas.height = 340;
  }

  bindEvents() {
    const onStart = (clientY) => {
      audio.init();
      this.isDragging = true;
      this.dragStartY = clientY - (this.currentY - this.restingLength);
      this.hasTriggered = false;
    };

    const onMove = (clientY) => {
      if (!this.isDragging) return;
      const stretch = Math.max(0, Math.min(clientY - this.dragStartY, 130));
      this.targetY = this.restingLength + stretch;

      if (stretch > this.pullThreshold && !this.hasTriggered) {
        this.hasTriggered = true;
        this.onIgnite();
      }
    };

    const onEnd = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.targetY = this.restingLength;
    };

    // Desktop Mouse Handlers
    this.handle.addEventListener('mousedown', (e) => onStart(e.clientY));
    window.addEventListener('mousemove', (e) => onMove(e.clientY));
    window.addEventListener('mouseup', onEnd);

    // Mobile Touch Handlers
    this.handle.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) onStart(e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) onMove(e.touches[0].clientY);
    }, { passive: true });

    window.addEventListener('touchend', onEnd);
  }

  updatePhysics() {
    if (!this.isDragging) {
      const displacement = this.targetY - this.currentY;
      const springForce = displacement * this.stiffness;
      this.velocityY = (this.velocityY + springForce) * this.damping;
      this.currentY += this.velocityY;
    } else {
      this.currentY = this.targetY;
    }

    this.handle.style.top = `${this.currentY}px`;
  }

  renderBeads() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const beadCount = 16;
    const startY = this.anchorY;
    const endY = this.currentY;

    for (let i = 0; i <= beadCount; i++) {
      const progress = i / beadCount;
      const beadY = startY + (endY - startY) * progress;
      
      // Subtle organic pendulum arc
      const arcOffset = Math.sin(progress * Math.PI) * 1.2;
      const beadX = this.anchorX + arcOffset;

      // Contact shadow
      this.ctx.beginPath();
      this.ctx.arc(beadX + 1, beadY + 1, 2.5, 0, Math.PI * 2);
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      this.ctx.fill();

      // Milled brass bead shading
      const grad = this.ctx.createRadialGradient(
        beadX - 0.8, beadY - 0.8, 0.4,
        beadX, beadY, 2.6
      );
      grad.addColorStop(0, '#FFF5D6');
      grad.addColorStop(0.45, '#D4AA55');
      grad.addColorStop(1, '#5C4419');

      this.ctx.beginPath();
      this.ctx.arc(beadX, beadY, 2.5, 0, Math.PI * 2);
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

// 3. Application Controller
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const cordCanvas = document.getElementById('cordCanvas');
  const pullHandle = document.getElementById('pullHandle');
  const road = document.getElementById('festivalRoad');
  const trackProgress = document.getElementById('trackProgress');
  const milestoneBtns = document.querySelectorAll('.milestone-btn');
  const roadStops = document.querySelectorAll('.road-stop');

  let isLightOn = false;

  // Illumination Toggle
  const toggleIgnition = () => {
    isLightOn = !isLightOn;
    audio.playSwitchSnap(isLightOn);

    if (isLightOn) {
      root.classList.remove('power-off');
      root.classList.add('power-on');
      pullHandle.setAttribute('aria-label', 'Pull cord to enter dark mode');
    } else {
      root.classList.remove('power-on');
      root.classList.add('power-off');
      pullHandle.setAttribute('aria-label', 'Pull cord downward to ignite the festival');
    }
  };

  // Start Cord Physics
  if (cordCanvas && pullHandle) {
    new SolitaryCordRig(cordCanvas, pullHandle, toggleIgnition);
  }

  // 4. Dynamic 4-Stage Chromatic Shifter
  const moodProgressMap = {
    gates: '12%',
    competitions: '38%',
    media: '65%',
    command: '100%'
  };

  const updateActiveStop = (stopId) => {
    document.body.setAttribute('data-mood', stopId);

    // Update bottom track milestone states
    milestoneBtns.forEach((btn) => {
      const isTarget = btn.getAttribute('data-target') === stopId;
      btn.classList.toggle('active', isTarget);
    });

    // Update progress bar length
    if (trackProgress && moodProgressMap[stopId]) {
      trackProgress.style.width = moodProgressMap[stopId];
    }
  };

  // Observe which festival stop is in view
  const stopObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const stopId = entry.target.getAttribute('data-stop');
        if (stopId) updateActiveStop(stopId);
      }
    });
  }, {
    root: road,
    threshold: 0.55
  });

  roadStops.forEach((stop) => stopObserver.observe(stop));

  // Milestone Click Handlers
  milestoneBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.init();
      audio.playCardTap();
      const target = btn.getAttribute('data-target');
      const targetEl = document.getElementById(`stop-${target}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', inline: 'start' });
      }
    });
  });

  // Enable trackpad / mouse horizontal wheel sliding on the road
  road.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      road.scrollLeft += e.deltaY;
    }
  }, { passive: false });

  // 5. Overhead Dangling Council Passes Interactions
  const passMounts = document.querySelectorAll('.member-pass-mount');
  passMounts.forEach((mount) => {
    mount.addEventListener('click', () => {
      audio.init();
      audio.playCardTap();
      // Interactive card spring lift
      mount.style.transform = 'translateY(14px) scale(1.08)';
      setTimeout(() => {
        mount.style.transform = '';
      }, 350);
    });
  });

  // 6. VIP Physical Pass Dispenser
  const btnClaimPass = document.getElementById('btnClaimPass');
  const ticketTray = document.getElementById('ticketTray');

  if (btnClaimPass && ticketTray) {
    btnClaimPass.addEventListener('click', () => {
      audio.init();
      audio.playSwitchSnap(true);
      ticketTray.classList.toggle('ejected');
    });

    // Clicking ticket dismisses it
    ticketTray.addEventListener('click', () => {
      audio.playCardTap();
      ticketTray.classList.remove('ejected');
    });
  }

  // 7. Live Festival Countdown Ticker
  const cntDays = document.getElementById('cntDays');
  const cntHours = document.getElementById('cntHours');
  const cntMins = document.getElementById('cntMins');

  let days = 24, hours = 14, mins = 32;
  setInterval(() => {
    mins--;
    if (mins < 0) {
      mins = 59;
      hours--;
      if (hours < 0) {
        hours = 23;
        days--;
      }
    }
    if (cntDays) cntDays.textContent = String(days).padStart(2, '0');
    if (cntHours) cntHours.textContent = String(hours).padStart(2, '0');
    if (cntMins) cntMins.textContent = String(mins).padStart(2, '0');
  }, 60000);
});
