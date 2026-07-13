// Game State
const state = {
    energy: 0,
    totalEnergy: 0,
    totalClicks: 0,
    clickPower: 1,
    energyPerSec: 0,
    timePlayed: 0,
    soundEnabled: true,
    particlesEnabled: true,
    upgrades: {
        click: [
            { id: 'c1', name: 'Plasma Thruster', desc: 'Accelerates particles. +1 energy per click.', cost: 15, count: 0, power: 1, type: 'click', icon: '🚀', baseCost: 15, multiplier: 1.15 },
            { id: 'c2', name: 'Quantum Capacitor', desc: 'Stores subatomic energy. +5 energy per click.', cost: 100, count: 0, power: 5, type: 'click', icon: '🔋', baseCost: 100, multiplier: 1.15 },
            { id: 'c3', name: 'Dark Matter Infuser', desc: 'Infuses core with dark power. +25 per click.', cost: 1100, count: 0, power: 25, type: 'click', icon: '🌌', baseCost: 1100, multiplier: 1.16 },
            { id: 'c4', name: 'Singularity Compressor', desc: 'Crushes space-time. +150 per click.', cost: 12000, count: 0, power: 150, type: 'click', icon: '🌀', baseCost: 12000, multiplier: 1.18 },
            { id: 'c5', name: 'Cosmic Engine', desc: 'Harnesses stellar energy. +1,000 per click.', cost: 130000, count: 0, power: 1000, type: 'click', icon: '☄️', baseCost: 130000, multiplier: 1.20 }
        ],
        auto: [
            { id: 'a1', name: 'Drone Harvester', desc: 'Automated plasma gathering. +0.1 EPS.', cost: 15, count: 0, eps: 0.1, type: 'auto', icon: '🛸', baseCost: 15, multiplier: 1.15 },
            { id: 'a2', name: 'Fusion Reactor', desc: 'Fuses hydrogen nuclei. +1.0 EPS.', cost: 100, count: 0, eps: 1.0, type: 'auto', icon: '⚛️', baseCost: 100, multiplier: 1.15 },
            { id: 'a3', name: 'Solar Collector Array', desc: 'Harnesses sunlight. +8.0 EPS.', cost: 1100, count: 0, eps: 8.0, type: 'auto', icon: '☀️', baseCost: 1100, multiplier: 1.16 },
            { id: 'a4', name: 'Dyson Swarm Fragment', desc: 'Orbital energy array. +47.0 EPS.', cost: 12000, count: 0, eps: 47.0, type: 'auto', icon: '🕸️', baseCost: 12000, multiplier: 1.18 },
            { id: 'a5', name: 'Wormhole Generator', desc: 'Extracts energy from void. +260 EPS.', cost: 130000, count: 0, eps: 260.0, type: 'auto', icon: '🕳️', baseCost: 130000, multiplier: 1.20 },
            { id: 'a6', name: 'Dimensional Extractor', desc: 'Siphons outer universe. +1,400 EPS.', cost: 1400000, count: 0, eps: 1400.0, type: 'auto', icon: '🔮', baseCost: 1400000, multiplier: 1.22 }
        ]
    },
    achievements: [
        { id: 'clicks_10', title: 'First Spark', desc: 'Click 10 times.', condition: s => s.totalClicks >= 10, icon: '⚡', unlocked: false },
        { id: 'clicks_100', title: 'Lightning Speed', desc: 'Click 100 times.', condition: s => s.totalClicks >= 100, icon: '💥', unlocked: false },
        { id: 'clicks_1000', title: 'Hyperactive', desc: 'Click 1,000 times.', condition: s => s.totalClicks >= 1000, icon: '✨', unlocked: false },
        { id: 'energy_100', title: 'Charged Up', desc: 'Collect 100 total plasma.', condition: s => s.totalEnergy >= 100, icon: '🔋', unlocked: false },
        { id: 'energy_10k', title: 'Nebula Harvester', desc: 'Collect 10,000 total plasma.', condition: s => s.totalEnergy >= 10000, icon: '🌌', unlocked: false },
        { id: 'energy_1m', title: 'Supernova', desc: 'Collect 1,000,000 total plasma.', condition: s => s.totalEnergy >= 1000000, icon: '🪐', unlocked: false },
        { id: 'eps_10', title: 'Automation Age', desc: 'Reach 10 EPS.', condition: s => s.energyPerSec >= 10, icon: '🤖', unlocked: false },
        { id: 'eps_1000', title: 'Cosmic Overlord', desc: 'Reach 1,000 EPS.', condition: s => s.energyPerSec >= 1000, icon: '👑', unlocked: false },
        { id: 'buy_all', title: 'Master Collector', desc: 'Own at least 1 of every upgrade type.', condition: s => {
            const hasAllClick = s.upgrades.click.every(u => u.count > 0);
            const hasAllAuto = s.upgrades.auto.every(u => u.count > 0);
            return hasAllClick && hasAllAuto;
        }, icon: '🏆', unlocked: false }
    ]
};

// Web Audio API Sound Synthesizer
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function playClickSound() {
    if (!state.soundEnabled) return;
    initAudio();
    if (!audioCtx) return;

    try {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.type = 'sine';
        // Laser chirpy pitch drop
        const baseFreq = 300 + Math.random() * 100;
        osc.frequency.setValueAtTime(baseFreq, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.08);
        
        gainNode.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
        console.warn("Audio Context failed to play sound.", e);
    }
}

function playBuySound() {
    if (!state.soundEnabled) return;
    initAudio();
    if (!audioCtx) return;

    try {
        const now = audioCtx.currentTime;
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc1.type = 'triangle';
        osc2.type = 'sine';
        
        // Happy cyber chime chord (C4 then G4 then C5)
        osc1.frequency.setValueAtTime(261.63, now); // C4
        osc1.frequency.setValueAtTime(392.00, now + 0.08); // G4
        osc1.frequency.setValueAtTime(523.25, now + 0.16); // C5
        
        osc2.frequency.setValueAtTime(523.25, now);
        osc2.frequency.setValueAtTime(783.99, now + 0.08);
        osc2.frequency.setValueAtTime(1046.50, now + 0.16);

        gainNode.gain.setValueAtTime(0.08, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        
        osc1.start();
        osc2.start();
        osc1.stop(now + 0.4);
        osc2.stop(now + 0.4);
    } catch (e) {
        console.warn("Audio Context failed to play chime.", e);
    }
}

function playUnlockSound() {
    if (!state.soundEnabled) return;
    initAudio();
    if (!audioCtx) return;

    try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(329.63, now); // E4
        osc.frequency.setValueAtTime(440.00, now + 0.08); // A4
        osc.frequency.setValueAtTime(554.37, now + 0.16); // C#5
        osc.frequency.setValueAtTime(659.25, now + 0.24); // E5

        // Lowpass filter to make it warmer/cooler
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, now);
        
        osc.disconnect(gainNode);
        osc.connect(filter);
        filter.connect(gainNode);

        gainNode.gain.setValueAtTime(0.06, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

        osc.start();
        osc.stop(now + 0.55);
    } catch (e) {
        console.warn("Audio error", e);
    }
}

// Particle System
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
}

window.addEventListener('resize', resizeCanvas);
// Run shortly after load to get proper dimensions
setTimeout(resizeCanvas, 100);

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 4;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.radius = 2 + Math.random() * 3;
        this.alpha = 1;
        this.decay = 0.015 + Math.random() * 0.02;
        this.color = Math.random() > 0.5 ? '#00f0ff' : '#ff0055';
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.98; // Friction
        this.vy *= 0.98;
        this.alpha -= this.decay;
    }

    draw(context) {
        context.save();
        context.globalAlpha = this.alpha;
        context.shadowBlur = 10;
        context.shadowColor = this.color;
        context.fillStyle = this.color;
        context.beginPath();
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        context.fill();
        context.restore();
    }
}

function spawnParticles(x, y) {
    if (!state.particlesEnabled) return;
    const count = 12 + Math.floor(Math.random() * 10);
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(x, y));
    }
}

function updateAndDrawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter(p => p.alpha > 0);
    particles.forEach(p => {
        p.update();
        p.draw(ctx);
    });
    requestAnimationFrame(updateAndDrawParticles);
}
requestAnimationFrame(updateAndDrawParticles);

// Number Formatting (Short notation e.g., 1k, 1M, 1B)
function formatNumber(num) {
    if (num === 0) return '0';
    if (num < 1000) {
        // If it's a float, keep 1 decimal place. If it's int, keep 0.
        return num % 1 === 0 ? num.toString() : num.toFixed(1);
    }
    const suffixes = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp'];
    const i = Math.floor(Math.log10(num) / 3);
    const formatted = (num / Math.pow(10, i * 3)).toFixed(2);
    // Remove trailing zeros in decimal
    return parseFloat(formatted) + ' ' + suffixes[i];
}

// UI elements
const elEnergy = document.getElementById('energy-count');
const elEps = document.getElementById('energy-sec');
const elClickPower = document.getElementById('click-power-stat');
const elTotalClicks = document.getElementById('total-clicks-stat');
const elTimePlayed = document.getElementById('time-stat');
const elPlasmaCore = document.getElementById('plasma-core');
const elPlasmaContainer = document.getElementById('plasma-container');
const elShopContent = document.getElementById('shop-content');
const elTabClick = document.getElementById('tab-click');
const elTabAuto = document.getElementById('tab-auto');
const elOverlaySettings = document.getElementById('overlay-settings');
const elOverlayAchievements = document.getElementById('overlay-achievements');

let activeTab = 'click';

// Click logic
elPlasmaContainer.addEventListener('mousedown', (e) => {
    initAudio();
    playClickSound();

    // Visual feedback
    elPlasmaCore.classList.remove('core-pulse');
    void elPlasmaCore.offsetWidth; // Trigger reflow to restart anim
    elPlasmaCore.classList.add('core-pulse');

    // Click power gain
    state.energy += state.clickPower;
    state.totalEnergy += state.clickPower;
    state.totalClicks++;

    // Spawning floaters and particles relative to canvas
    const canvasRect = canvas.getBoundingClientRect();
    const clickX = e.clientX - canvasRect.left;
    const clickY = e.clientY - canvasRect.top;

    spawnParticles(clickX, clickY);
    createFloatingText(e.clientX, e.clientY, `+${formatNumber(state.clickPower)}`);
    
    checkAchievements();
    updateUI();
});

// Floating Text Spawner
function createFloatingText(clientX, clientY, text) {
    const floater = document.createElement('div');
    floater.className = 'floating-text';
    floater.innerText = text;
    floater.style.left = `${clientX}px`;
    floater.style.top = `${clientY}px`;
    document.body.appendChild(floater);

    // Random slight rotation
    const rotation = (Math.random() - 0.5) * 20;
    floater.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;

    setTimeout(() => {
        floater.remove();
    }, 800);
}

// Tabs switching
elTabClick.addEventListener('click', () => {
    activeTab = 'click';
    elTabClick.classList.add('active');
    elTabAuto.classList.remove('active');
    renderShop();
});

elTabAuto.addEventListener('click', () => {
    activeTab = 'auto';
    elTabAuto.classList.add('active');
    elTabClick.classList.remove('active');
    renderShop();
});

// Rendering Upgrades Shop
function renderShop() {
    elShopContent.innerHTML = '';
    const list = state.upgrades[activeTab];

    list.forEach(upg => {
        const itemCard = document.createElement('div');
        itemCard.className = `shop-item ${state.energy >= upg.cost ? '' : 'disabled'}`;
        itemCard.id = `item-${upg.id}`;
        
        let powerDesc = '';
        if (upg.type === 'click') {
            powerDesc = `+${upg.power} energy/click`;
        } else {
            powerDesc = `+${upg.eps} EPS`;
        }

        itemCard.innerHTML = `
            <div class="item-icon">${upg.icon}</div>
            <div class="item-info">
                <div class="item-name">${upg.name}</div>
                <div class="item-desc">${upg.desc} (${powerDesc})</div>
                <div class="item-cost">
                    ${formatNumber(upg.cost)} <span>plasma</span>
                </div>
            </div>
            <div class="item-count">${upg.count}</div>
        `;

        itemCard.addEventListener('click', () => {
            buyUpgrade(upg);
        });

        elShopContent.appendChild(itemCard);
    });
}

// Purchase Upgrade Logic
function buyUpgrade(upg) {
    if (state.energy >= upg.cost) {
        state.energy -= upg.cost;
        upg.count++;
        upg.cost = Math.floor(upg.baseCost * Math.pow(upg.multiplier, upg.count));
        
        playBuySound();
        recalculateStats();
        checkAchievements();
        renderShop();
        updateUI();
    }
}

// Re-calculate CPS and Click Power
function recalculateStats() {
    // Click power
    let bonusClick = 1;
    state.upgrades.click.forEach(u => {
        bonusClick += u.count * u.power;
    });
    state.clickPower = bonusClick;

    // EPS (Energy per second)
    let bonusEps = 0;
    state.upgrades.auto.forEach(u => {
        bonusEps += u.count * u.eps;
    });
    state.energyPerSec = bonusEps;
}

// Check and unlock Achievements
function checkAchievements() {
    state.achievements.forEach(ach => {
        if (!ach.unlocked && ach.condition(state)) {
            ach.unlocked = true;
            playUnlockSound();
            showAchievementToast(ach);
        }
    });
}

// Display Achievement Toast
function showAchievementToast(ach) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <div class="toast-icon">${ach.icon}</div>
        <div>
            <div class="toast-title">Achievement Unlocked!</div>
            <div class="toast-desc"><strong>${ach.title}</strong>: ${ach.desc}</div>
        </div>
    `;
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 4500);
}

// Update basic text nodes in UI
function updateUI() {
    elEnergy.innerText = formatNumber(state.energy);
    elEps.innerText = `${formatNumber(state.energyPerSec)} EPS`;
    elClickPower.innerText = `+${formatNumber(state.clickPower)}`;
    elTotalClicks.innerText = state.totalClicks;
    
    // Format play time
    const mins = Math.floor(state.timePlayed / 60);
    const secs = Math.floor(state.timePlayed % 60);
    elTimePlayed.innerText = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

    // Enable/disable shop items based on current energy
    const items = elShopContent.querySelectorAll('.shop-item');
    items.forEach(item => {
        const id = item.id.replace('item-', '');
        let upg = state.upgrades.click.find(u => u.id === id) || state.upgrades.auto.find(u => u.id === id);
        if (upg) {
            if (state.energy >= upg.cost) {
                item.classList.remove('disabled');
            } else {
                item.classList.add('disabled');
            }
        }
    });
}

// Save & Load state
function saveGame() {
    const saveData = {
        energy: state.energy,
        totalEnergy: state.totalEnergy,
        totalClicks: state.totalClicks,
        timePlayed: state.timePlayed,
        upgrades: {
            click: state.upgrades.click.map(u => ({ id: u.id, count: u.count, cost: u.cost })),
            auto: state.upgrades.auto.map(u => ({ id: u.id, count: u.count, cost: u.cost }))
        },
        achievements: state.achievements.map(a => ({ id: a.id, unlocked: a.unlocked })),
        soundEnabled: state.soundEnabled,
        particlesEnabled: state.particlesEnabled
    };
    localStorage.setItem('cosmic_clicker_save', JSON.stringify(saveData));
}

function loadGame() {
    const saved = localStorage.getItem('cosmic_clicker_save');
    if (!saved) return;
    try {
        const data = JSON.parse(saved);
        state.energy = data.energy || 0;
        state.totalEnergy = data.totalEnergy || 0;
        state.totalClicks = data.totalClicks || 0;
        state.timePlayed = data.timePlayed || 0;
        state.soundEnabled = data.soundEnabled !== undefined ? data.soundEnabled : true;
        state.particlesEnabled = data.particlesEnabled !== undefined ? data.particlesEnabled : true;

        // Load upgrades
        if (data.upgrades) {
            if (data.upgrades.click) {
                data.upgrades.click.forEach(savedUpg => {
                    const upg = state.upgrades.click.find(u => u.id === savedUpg.id);
                    if (upg) {
                        upg.count = savedUpg.count;
                        upg.cost = savedUpg.cost;
                    }
                });
            }
            if (data.upgrades.auto) {
                data.upgrades.auto.forEach(savedUpg => {
                    const upg = state.upgrades.auto.find(u => u.id === savedUpg.id);
                    if (upg) {
                        upg.count = savedUpg.count;
                        upg.cost = savedUpg.cost;
                    }
                });
            }
        }

        // Load achievements
        if (data.achievements) {
            data.achievements.forEach(savedAch => {
                const ach = state.achievements.find(a => a.id === savedAch.id);
                if (ach) {
                    ach.unlocked = savedAch.unlocked;
                }
            });
        }

        recalculateStats();
        // Update control inputs
        document.getElementById('sound-toggle').checked = state.soundEnabled;
        document.getElementById('particles-toggle').checked = state.particlesEnabled;
    } catch (e) {
        console.warn("Could not load save game data. Resetting...", e);
    }
}

function resetGame() {
    if (confirm("Are you sure you want to wipe all records and restart your cosmic journey?")) {
        localStorage.removeItem('cosmic_clicker_save');
        location.reload();
    }
}

// Game Core loop ticks (runs at 20 ticks per second for fluid rendering)
const ticksPerSec = 20;
setInterval(() => {
    // Idle generation added per tick
    if (state.energyPerSec > 0) {
        const added = state.energyPerSec / ticksPerSec;
        state.energy += added;
        state.totalEnergy += added;
        checkAchievements();
    }

    // Time ticker
    state.timePlayed += 1 / ticksPerSec;
    
    updateUI();
}, 1000 / ticksPerSec);

// Auto-save every 10 seconds
setInterval(saveGame, 10000);

// Modal Controls
window.openSettings = function() {
    elOverlaySettings.classList.add('active');
};

window.closeSettings = function() {
    elOverlaySettings.classList.remove('active');
};

window.openAchievements = function() {
    const listContainer = document.getElementById('achievements-list');
    listContainer.innerHTML = '';
    
    state.achievements.forEach(ach => {
        const card = document.createElement('div');
        card.className = `achievement-card ${ach.unlocked ? 'unlocked' : ''}`;
        card.innerHTML = `
            <div class="achievement-badge">${ach.unlocked ? ach.icon : '🔒'}</div>
            <div class="achievement-details">
                <h4>${ach.title}</h4>
                <p>${ach.desc}</p>
            </div>
        `;
        listContainer.appendChild(card);
    });

    elOverlayAchievements.classList.add('active');
};

window.closeAchievements = function() {
    elOverlayAchievements.classList.remove('active');
};

// UI Toggles
document.getElementById('sound-toggle').addEventListener('change', (e) => {
    state.soundEnabled = e.target.checked;
    saveGame();
});

document.getElementById('particles-toggle').addEventListener('change', (e) => {
    state.particlesEnabled = e.target.checked;
    saveGame();
});

document.getElementById('reset-btn').addEventListener('click', resetGame);

// Load game and initial render
loadGame();
recalculateStats();
renderShop();
updateUI();
