const socket = io();

// DOM Elements
const standSelect = document.getElementById('standSelect');
const gateDensityPercentage = document.getElementById('gateDensityPercentage');
const foodWaitTime = document.getElementById('foodWaitTime');
const restroomIndicator = document.getElementById('restroomIndicator');
const restroomStatusText = document.getElementById('restroomStatusText');
const gateMessage = document.getElementById('gateMessage');

// Match Pulse Elements
const matchPulseBanner = document.getElementById('matchPulseBanner');
const countdownTimer = document.getElementById('countdownTimer');

// Admin Elements
const btnFlashSync = document.getElementById('btnFlashSync');
const btnTimeout = document.getElementById('btnTimeout');
const flashOverlay = document.getElementById('flashOverlay');

// Helper function to format time (seconds to MM:SS)
function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

// 1. Initial Connection & Stand Selection
socket.on('connect', () => {
    console.log('Connected to CricSync Server');
    // Join default stand
    socket.emit('join_stand', standSelect.value);
});

standSelect.addEventListener('change', (e) => {
    console.log(`Switching view to ${e.target.value}`);
    socket.emit('join_stand', e.target.value);
    
    // Reset UI briefly while loading
    gateDensityPercentage.innerText = '--%';
    foodWaitTime.innerText = '--';
    restroomIndicator.className = 'status-indicator status-unknown';
    restroomStatusText.innerText = 'Updating...';
});

// 2. Handle Local Stand Updates
socket.on('local_update', (data) => {
    console.log('Received local update:', data);

    // Update Gate Density
    gateDensityPercentage.innerText = `${data.gateDensity}%`;
    if(data.gateDensity > 80) {
        gateMessage.innerText = "High congestion. Use alternate exits.";
        gateMessage.style.color = "var(--status-red)";
    } else {
        gateMessage.innerText = "Flow is normal.";
        gateMessage.style.color = "var(--text-muted)";
    }

    // Update Food Wait
    foodWaitTime.innerText = data.foodWait;

    // Update Restroom Status
    restroomIndicator.className = 'status-indicator'; // reset
    if (data.restroom === 'Green') {
        restroomIndicator.classList.add('status-green');
        restroomStatusText.innerText = 'Low Wait';
    } else if (data.restroom === 'Yellow') {
        restroomIndicator.classList.add('status-yellow');
        restroomStatusText.innerText = 'Moderate Wait';
    } else {
        restroomIndicator.classList.add('status-red');
        restroomStatusText.innerText = 'High Occupancy';
    }
});

// 3. Handle Global Match Pulse (Timeouts)
socket.on('match_pulse', (data) => {
    if (data.active) {
        matchPulseBanner.classList.remove('hidden');
        countdownTimer.innerText = formatTime(data.remaining);
    } else {
        matchPulseBanner.classList.add('hidden');
    }
});

// 4. Handle Flash Sync Light Show
socket.on('flash_sync', (data) => {
    console.log(`Initiating flash sync: ${data.pattern} for ${data.duration}ms`);
    flashOverlay.classList.add('flashing');
    
    // Optional: Vibrate if supported
    if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 200]);
    }

    // Stop after duration
    setTimeout(() => {
        flashOverlay.classList.remove('flashing');
        flashOverlay.style.opacity = '0';
    }, data.duration);
});

// 5. Admin Emits (For Demo)
btnFlashSync.addEventListener('click', () => {
    socket.emit('trigger_flash_sync');
});

btnTimeout.addEventListener('click', () => {
    socket.emit('trigger_timeout');
});
