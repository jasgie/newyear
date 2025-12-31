/* ==========================================================================
   New Year Countdown Player - TV Edition
   Main JavaScript Application
   ========================================================================== */

/* ==========================================================================
   CONFIGURATION - Default values (can be overridden via Admin Panel)
   ========================================================================== */

/**
 * Default target date/time for the countdown
 * Format: 'YYYY-MM-DDTHH:MM:SS' (local timezone)
 * Default: January 1, 2026 at midnight local time
 */
const DEFAULT_TARGET_DATE = '2026-01-01T00:00:00';

/**
 * Default seconds before midnight to start playing the video
 * Default: 30 seconds before T-0
 */
const DEFAULT_VIDEO_TRIGGER_SECONDS = 30;

/**
 * Default enable or disable video feature entirely
 * Set to false for countdown-only mode
 */
const DEFAULT_ENABLE_VIDEO = true;

/**
 * Default seconds before midnight to start playing audio
 * Default: 30 seconds before T-0
 */
const DEFAULT_AUDIO_TRIGGER_SECONDS = 30;

/**
 * Default enable or disable audio feature
 */
const DEFAULT_ENABLE_AUDIO = true;

/**
 * Default cursor hide timeout in milliseconds
 * Default: 3000ms (3 seconds)
 */
const DEFAULT_CURSOR_HIDE_TIMEOUT = 3000;

/**
 * Default celebration message
 */
const DEFAULT_CELEBRATION_MESSAGE = 'HAPPY NEW YEAR!';

/**
 * Default celebration year text
 */
const DEFAULT_CELEBRATION_YEAR = '2026';

/**
 * localStorage key for settings
 */
const STORAGE_KEY = 'newYearCountdownSettings';

/* ==========================================================================
   DOM Element References
   ========================================================================== */
const elements = {
    // Admin panel
    adminToggle: document.getElementById('admin-toggle'),
    adminPanel: document.getElementById('admin-panel'),
    adminClose: document.getElementById('admin-close'),
    adminSave: document.getElementById('admin-save'),
    adminReset: document.getElementById('admin-reset'),
    adminFullscreen: document.getElementById('admin-fullscreen'),
    adminStatus: document.getElementById('admin-status'),
    
    // Admin inputs - Video
    targetDate: document.getElementById('target-date'),
    targetTime: document.getElementById('target-time'),
    enableVideo: document.getElementById('enable-video'),
    videoTrigger: document.getElementById('video-trigger'),
    adminVideoInput: document.getElementById('admin-video-input'),
    adminVideoStatus: document.getElementById('admin-video-status'),
    
    // Admin inputs - Audio
    enableAudio: document.getElementById('enable-audio'),
    audioTrigger: document.getElementById('audio-trigger'),
    adminAudioInput: document.getElementById('admin-audio-input'),
    adminAudioStatus: document.getElementById('admin-audio-status'),
    
    // Admin inputs - Display
    celebrationMessage: document.getElementById('celebration-message'),
    celebrationYear: document.getElementById('celebration-year'),
    cursorTimeout: document.getElementById('cursor-timeout'),
    
    // Overlays
    soundOverlay: document.getElementById('sound-overlay'),
    
    // Video controls (legacy, now hidden)
    videoControls: document.getElementById('video-controls'),
    videoInput: document.getElementById('video-input'),
    videoStatus: document.getElementById('video-status'),
    
    // Countdown display
    countdownContainer: document.getElementById('countdown-container'),
    days: document.getElementById('days'),
    hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'),
    seconds: document.getElementById('seconds'),
    targetInfo: document.getElementById('target-info'),
    
    // Video player
    video: document.getElementById('countdown-video'),
    
    // Audio player
    audio: document.getElementById('countdown-audio'),
    
    // Final countdown overlay
    finalCountdown: document.getElementById('final-countdown'),
    finalCountdownNumber: document.getElementById('final-countdown-number'),
    
    // Celebration
    celebration: document.getElementById('celebration'),
    celebrationH1: document.querySelector('.celebration-text h1'),
    newYearText: document.getElementById('new-year-text'),
    fireworksCanvas: document.getElementById('fireworks-canvas'),
    
    // Status
    wakeLockStatus: document.getElementById('wake-lock-status')
};

/* ==========================================================================
   Application Configuration (loaded from localStorage or defaults)
   ========================================================================== */
let config = {
    targetDate: DEFAULT_TARGET_DATE,
    videoTriggerSeconds: DEFAULT_VIDEO_TRIGGER_SECONDS,
    enableVideo: DEFAULT_ENABLE_VIDEO,
    audioTriggerSeconds: DEFAULT_AUDIO_TRIGGER_SECONDS,
    enableAudio: DEFAULT_ENABLE_AUDIO,
    cursorHideTimeout: DEFAULT_CURSOR_HIDE_TIMEOUT,
    celebrationMessage: DEFAULT_CELEBRATION_MESSAGE,
    celebrationYear: DEFAULT_CELEBRATION_YEAR
};

/* ==========================================================================
   Application State
   ========================================================================== */
const state = {
    targetTime: null, // Will be set from config
    soundEnabled: false,
    videoLoaded: false,
    videoPlayed: false,
    videoTriggered: false,
    audioLoaded: false,
    audioTriggered: false,
    countdownComplete: false,
    finalCountdownActive: false, // Track if final countdown overlay is showing
    wakeLock: null,
    cursorTimeout: null,
    countdownInterval: null,
    adminOpen: false,
    fireworksAnimationId: null
};

/* ==========================================================================
   Initialization
   ========================================================================== */

/**
 * Initialize the application
 */
function init() {
    // Load saved settings from localStorage
    loadSettings();
    
    // Apply configuration
    applyConfiguration();
    
    // Display target date info
    displayTargetInfo();
    
    // Set up event listeners
    setupEventListeners();
    
    // Set up admin panel event listeners
    setupAdminPanel();
    
    // Request wake lock
    requestWakeLock();
    
    // Start countdown
    startCountdown();
    
    // Set up cursor auto-hide
    setupCursorHide();
    
    console.log('🎉 New Year Countdown Player initialized');
    console.log(`📅 Target: ${new Date(config.targetDate).toLocaleString()}`);
    console.log(`🎬 Video enabled: ${config.enableVideo}`);
    console.log(`⏱️ Video trigger: T-${config.videoTriggerSeconds} seconds`);
}

/**
 * Load settings from localStorage
 */
function loadSettings() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            config = { ...config, ...parsed };
            console.log('📂 Settings loaded from localStorage');
        }
    } catch (error) {
        console.warn('⚠️ Could not load settings from localStorage:', error);
    }
}

/**
 * Save settings to localStorage
 */
function saveSettings() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
        console.log('💾 Settings saved to localStorage');
    } catch (error) {
        console.error('❌ Could not save settings:', error);
    }
}

/**
 * Apply configuration to the app
 */
function applyConfiguration() {
    // Set target time from config
    state.targetTime = new Date(config.targetDate).getTime();
    
    // Set celebration message
    if (elements.celebrationH1) {
        elements.celebrationH1.textContent = config.celebrationMessage;
    }
    
    // Set celebration year text from config (not auto-calculated)
    elements.newYearText.textContent = config.celebrationYear;
    
    // Populate admin panel inputs with current config
    populateAdminInputs();
}

/**
 * Populate admin panel inputs with current configuration
 */
function populateAdminInputs() {
    const targetDate = new Date(config.targetDate);
    
    // Format date as YYYY-MM-DD for input
    const dateStr = targetDate.toISOString().split('T')[0];
    elements.targetDate.value = dateStr;
    
    // Format time as HH:MM for input
    const hours = String(targetDate.getHours()).padStart(2, '0');
    const minutes = String(targetDate.getMinutes()).padStart(2, '0');
    elements.targetTime.value = `${hours}:${minutes}`;
    
    // Video settings
    elements.enableVideo.checked = config.enableVideo;
    elements.videoTrigger.value = config.videoTriggerSeconds;
    
    // Audio settings
    elements.enableAudio.checked = config.enableAudio;
    elements.audioTrigger.value = config.audioTriggerSeconds;
    
    // Display settings
    elements.celebrationMessage.value = config.celebrationMessage;
    elements.celebrationYear.value = config.celebrationYear;
    elements.cursorTimeout.value = config.cursorHideTimeout / 1000;
}

/**
 * Display target date information
 */
function displayTargetInfo() {
    const targetDate = new Date(config.targetDate);
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    elements.targetInfo.textContent = `Counting down to ${targetDate.toLocaleDateString(undefined, options)}`;
}

/* ==========================================================================
   Admin Panel
   ========================================================================== */

/**
 * Set up admin panel event listeners
 */
function setupAdminPanel() {
    // Toggle admin panel
    elements.adminToggle.addEventListener('click', toggleAdminPanel);
    elements.adminClose.addEventListener('click', closeAdminPanel);
    
    // Save and reset buttons
    elements.adminSave.addEventListener('click', saveAdminSettings);
    elements.adminReset.addEventListener('click', resetToDefaults);
    elements.adminFullscreen.addEventListener('click', toggleFullscreen);
    
    // Video file selection in admin panel
    elements.adminVideoInput.addEventListener('change', handleAdminVideoSelect);
    
    // Audio file selection in admin panel
    elements.adminAudioInput.addEventListener('change', handleAdminAudioSelect);
    
    // Close panel when clicking outside
    elements.adminPanel.addEventListener('click', (e) => {
        if (e.target === elements.adminPanel) {
            closeAdminPanel();
        }
    });
}

/**
 * Toggle admin panel visibility
 */
function toggleAdminPanel() {
    if (state.adminOpen) {
        closeAdminPanel();
    } else {
        openAdminPanel();
    }
}

/**
 * Open admin panel
 */
function openAdminPanel() {
    state.adminOpen = true;
    elements.adminPanel.classList.remove('hidden');
    populateAdminInputs();
    clearAdminStatus();
}

/**
 * Close admin panel
 */
function closeAdminPanel() {
    state.adminOpen = false;
    elements.adminPanel.classList.add('hidden');
}

/**
 * Handle video selection in admin panel
 */
function handleAdminVideoSelect(event) {
    const file = event.target.files[0];
    
    if (!file) {
        return;
    }
    
    // Validate file type
    if (!file.type.startsWith('video/')) {
        elements.adminVideoStatus.textContent = '❌ Please select a valid video file';
        elements.adminVideoStatus.classList.remove('loaded');
        return;
    }
    
    // Create object URL for the video
    const videoURL = URL.createObjectURL(file);
    elements.video.src = videoURL;
    
    // Update state and UI
    state.videoLoaded = true;
    state.videoTriggered = false; // Reset so video can be triggered again
    elements.adminVideoStatus.textContent = `✅ ${file.name}`;
    elements.adminVideoStatus.classList.add('loaded');
    
    console.log(`🎬 Video loaded: ${file.name}`);
}

/**
 * Handle audio selection in admin panel
 */
function handleAdminAudioSelect(event) {
    const file = event.target.files[0];
    
    if (!file) {
        return;
    }
    
    // Validate file type
    if (!file.type.startsWith('audio/')) {
        elements.adminAudioStatus.textContent = '❌ Please select a valid audio file';
        elements.adminAudioStatus.classList.remove('loaded');
        return;
    }
    
    // Create object URL for the audio
    const audioURL = URL.createObjectURL(file);
    elements.audio.src = audioURL;
    
    // Update state and UI
    state.audioLoaded = true;
    state.audioTriggered = false; // Reset so audio can be triggered again
    elements.adminAudioStatus.textContent = `✅ ${file.name}`;
    elements.adminAudioStatus.classList.add('loaded');
    
    console.log(`🎵 Audio loaded: ${file.name}`);
}

/**
 * Save admin panel settings
 */
function saveAdminSettings() {
    try {
        // Get values from inputs
        const dateValue = elements.targetDate.value;
        const timeValue = elements.targetTime.value;
        
        if (!dateValue || !timeValue) {
            showAdminStatus('Please set both date and time', 'error');
            return;
        }
        
        // Combine date and time
        const newTargetDate = `${dateValue}T${timeValue}:00`;
        
        // Validate date is in the future
        const targetTime = new Date(newTargetDate).getTime();
        if (targetTime <= Date.now()) {
            showAdminStatus('Target date must be in the future', 'error');
            return;
        }
        
        // Update config
        config.targetDate = newTargetDate;
        config.enableVideo = elements.enableVideo.checked;
        config.videoTriggerSeconds = parseInt(elements.videoTrigger.value) || DEFAULT_VIDEO_TRIGGER_SECONDS;
        config.enableAudio = elements.enableAudio.checked;
        config.audioTriggerSeconds = parseInt(elements.audioTrigger.value) || DEFAULT_AUDIO_TRIGGER_SECONDS;
        config.celebrationMessage = elements.celebrationMessage.value || DEFAULT_CELEBRATION_MESSAGE;
        config.celebrationYear = elements.celebrationYear.value || DEFAULT_CELEBRATION_YEAR;
        config.cursorHideTimeout = (parseInt(elements.cursorTimeout.value) || 3) * 1000;
        
        // Save to localStorage
        saveSettings();
        
        // Apply changes
        applyConfiguration();
        displayTargetInfo();
        
        // Reset countdown state for new target
        state.countdownComplete = false;
        state.videoTriggered = false;
        state.audioTriggered = false;
        state.targetTime = targetTime;
        
        // Restart countdown if it was stopped
        if (!state.countdownInterval) {
            startCountdown();
        }
        
        // Hide celebration if it was showing
        elements.celebration.classList.add('hidden');
        elements.countdownContainer.classList.remove('hidden');
        
        showAdminStatus('Settings saved successfully! ✅', 'success');
        
        // Close panel after short delay
        setTimeout(() => {
            closeAdminPanel();
        }, 1500);
        
    } catch (error) {
        console.error('❌ Error saving settings:', error);
        showAdminStatus('Error saving settings', 'error');
    }
}

/**
 * Reset settings to defaults
 */
function resetToDefaults() {
    config = {
        targetDate: DEFAULT_TARGET_DATE,
        videoTriggerSeconds: DEFAULT_VIDEO_TRIGGER_SECONDS,
        enableVideo: DEFAULT_ENABLE_VIDEO,
        audioTriggerSeconds: DEFAULT_AUDIO_TRIGGER_SECONDS,
        enableAudio: DEFAULT_ENABLE_AUDIO,
        cursorHideTimeout: DEFAULT_CURSOR_HIDE_TIMEOUT,
        celebrationMessage: DEFAULT_CELEBRATION_MESSAGE,
        celebrationYear: DEFAULT_CELEBRATION_YEAR
    };
    
    // Clear localStorage
    localStorage.removeItem(STORAGE_KEY);
    
    // Apply defaults
    applyConfiguration();
    displayTargetInfo();
    
    // Reset video
    state.videoLoaded = false;
    state.videoTriggered = false;
    elements.video.src = '';
    elements.adminVideoStatus.textContent = 'No video selected';
    elements.adminVideoStatus.classList.remove('loaded');
    
    // Reset audio
    state.audioLoaded = false;
    state.audioTriggered = false;
    elements.audio.src = '';
    elements.adminAudioStatus.textContent = 'No audio selected';
    elements.adminAudioStatus.classList.remove('loaded');
    
    // Reset countdown
    state.countdownComplete = false;
    state.targetTime = new Date(config.targetDate).getTime();
    
    // Restart countdown
    if (!state.countdownInterval) {
        startCountdown();
    }
    
    // Hide celebration
    elements.celebration.classList.add('hidden');
    elements.countdownContainer.classList.remove('hidden');
    
    showAdminStatus('Settings reset to defaults', 'success');
}

/**
 * Show admin status message
 */
function showAdminStatus(message, type) {
    elements.adminStatus.textContent = message;
    elements.adminStatus.className = 'admin-status ' + type;
}

/**
 * Clear admin status message
 */
function clearAdminStatus() {
    elements.adminStatus.textContent = '';
    elements.adminStatus.className = 'admin-status';
}

/* ==========================================================================
   Event Listeners
   ========================================================================== */

/**
 * Set up all event listeners
 */
function setupEventListeners() {
    // Sound enable overlay click
    elements.soundOverlay.addEventListener('click', enableSound);
    
    // Video file selection
    elements.videoInput.addEventListener('change', handleVideoSelect);
    
    // Video events
    elements.video.addEventListener('ended', handleVideoEnded);
    elements.video.addEventListener('error', handleVideoError);
    
    // Visibility change (for wake lock management)
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeydown);
}

/**
 * Enable sound after user interaction
 */
function enableSound() {
    state.soundEnabled = true;
    elements.soundOverlay.classList.add('hidden');
    
    // If video is playing, unmute it
    if (state.videoLoaded && elements.video.paused === false) {
        elements.video.muted = false;
    }
    
    // If audio is playing, unmute it
    if (state.audioLoaded && elements.audio.paused === false) {
        elements.audio.muted = false;
    }
    
    console.log('🔊 Sound enabled');
}

/**
 * Handle video file selection
 * @param {Event} event - File input change event
 */
function handleVideoSelect(event) {
    const file = event.target.files[0];
    
    if (!file) {
        return;
    }
    
    // Validate file type
    if (!file.type.startsWith('video/')) {
        elements.videoStatus.textContent = '❌ Please select a valid video file';
        return;
    }
    
    // Create object URL for the video
    const videoURL = URL.createObjectURL(file);
    elements.video.src = videoURL;
    
    // Update state and UI
    state.videoLoaded = true;
    elements.videoStatus.textContent = `✅ Loaded: ${file.name}`;
    
    console.log(`🎬 Video loaded: ${file.name}`);
}

/**
 * Handle video playback ended
 */
function handleVideoEnded() {
    console.log('🎬 Video playback ended');
    // Video stays visible, countdown continues over it
}

/**
 * Handle video loading error
 * @param {Event} event - Error event
 */
function handleVideoError(event) {
    console.error('❌ Video error:', event);
    elements.videoStatus.textContent = '❌ Error loading video';
    state.videoLoaded = false;
}

/**
 * Handle visibility change for wake lock management
 */
function handleVisibilityChange() {
    if (document.visibilityState === 'visible') {
        requestWakeLock();
    }
    // Wake lock is automatically released when tab is hidden
}

/**
 * Handle keyboard shortcuts
 * @param {KeyboardEvent} event - Keyboard event
 */
function handleKeydown(event) {
    // S key for settings/admin panel toggle
    if ((event.key === 's' || event.key === 'S') && !event.ctrlKey && !event.metaKey) {
        toggleAdminPanel();
        return;
    }
    
    // R key to exit celebration and return to countdown
    if ((event.key === 'r' || event.key === 'R') && state.countdownComplete) {
        exitCelebration();
        return;
    }
    
    // F key for fullscreen toggle
    if (event.key === 'f' || event.key === 'F') {
        toggleFullscreen();
    }
    
    // Escape to close admin panel, exit celebration, or enable sound
    if (event.key === 'Escape') {
        if (state.adminOpen) {
            closeAdminPanel();
        } else if (state.countdownComplete) {
            exitCelebration();
        } else if (!elements.soundOverlay.classList.contains('hidden')) {
            enableSound();
        }
    }
    
    // Space to enable sound (if not in admin panel)
    if (event.key === ' ' && !state.soundEnabled && !state.adminOpen) {
        event.preventDefault();
        enableSound();
    }
}

/**
 * Exit celebration screen and return to countdown/settings
 */
function exitCelebration() {
    // Stop fireworks animation
    stopFireworks();
    
    // Hide celebration
    elements.celebration.classList.add('hidden');
    
    // Show countdown and admin toggle
    elements.countdownContainer.classList.remove('hidden');
    elements.adminToggle.classList.remove('hidden');
    
    // Reset countdown state
    state.countdownComplete = false;
    state.videoTriggered = false;
    state.audioTriggered = false;
    state.finalCountdownActive = false;
    
    // Hide video and stop playback
    elements.video.classList.remove('active');
    elements.video.pause();
    elements.video.currentTime = 0;
    
    // Stop audio playback
    elements.audio.pause();
    elements.audio.currentTime = 0;
    
    // Restart countdown (will show 00:00:00:00 if past target)
    if (!state.countdownInterval) {
        startCountdown();
    }
    
    console.log('🔙 Exited celebration mode');
}

/* ==========================================================================
   Countdown Logic
   ========================================================================== */

/**
 * Start the countdown timer
 * Uses Date.now() for drift-proof timing
 */
function startCountdown() {
    // Initial update
    updateCountdown();
    
    // Update every second using setInterval
    // Timing is drift-proof because we recalculate from Date.now() each tick
    state.countdownInterval = setInterval(updateCountdown, 1000);
}

/**
 * Update countdown display
 * Recalculates remaining time from current time to prevent drift
 */
function updateCountdown() {
    const now = Date.now();
    const remaining = state.targetTime - now;
    
    // Check if countdown is complete
    if (remaining <= 0) {
        handleCountdownComplete();
        return;
    }
    
    // Calculate time units
    const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
    
    // Update display with zero-padding
    elements.days.textContent = String(days).padStart(2, '0');
    elements.hours.textContent = String(hours).padStart(2, '0');
    elements.minutes.textContent = String(minutes).padStart(2, '0');
    elements.seconds.textContent = String(seconds).padStart(2, '0');
    
    // Check if video/audio should be triggered
    const secondsRemaining = Math.floor(remaining / 1000);
    checkVideoTrigger(secondsRemaining);
    checkAudioTrigger(secondsRemaining);
    
    // Check if final countdown overlay should be shown
    checkFinalCountdown(secondsRemaining);
}

/**
 * Check if video should start playing
 * @param {number} secondsRemaining - Seconds until target time
 */
function checkVideoTrigger(secondsRemaining) {
    // Skip if video is disabled, not loaded, or already triggered
    if (!config.enableVideo || !state.videoLoaded || state.videoTriggered) {
        return;
    }
    
    // Trigger video at specified seconds before midnight
    if (secondsRemaining <= config.videoTriggerSeconds && secondsRemaining > 0) {
        triggerVideo();
    }
}

/**
 * Trigger video playback
 */
function triggerVideo() {
    state.videoTriggered = true;
    
    // Show video
    elements.video.classList.add('active');
    
    // Start muted if sound not enabled, otherwise with sound
    elements.video.muted = !state.soundEnabled;
    
    // Play video
    elements.video.play()
        .then(() => {
            console.log('🎬 Video playback started');
            state.videoPlayed = true;
        })
        .catch((error) => {
            console.error('❌ Video playback failed:', error);
            // If autoplay fails, try muted
            elements.video.muted = true;
            elements.video.play().catch(e => console.error('❌ Muted playback also failed:', e));
        });
}

/**
 * Check if audio should start playing
 * @param {number} secondsRemaining - Seconds until target time
 */
function checkAudioTrigger(secondsRemaining) {
    // Skip if audio is disabled, not loaded, or already triggered
    if (!config.enableAudio || !state.audioLoaded || state.audioTriggered) {
        return;
    }
    
    // Trigger audio at specified seconds before midnight
    if (secondsRemaining <= config.audioTriggerSeconds && secondsRemaining > 0) {
        triggerAudio();
    }
}

/**
 * Trigger audio playback
 */
function triggerAudio() {
    state.audioTriggered = true;
    
    // Start muted if sound not enabled, otherwise with sound
    elements.audio.muted = !state.soundEnabled;
    
    // Play audio
    elements.audio.play()
        .then(() => {
            console.log('🎵 Audio playback started');
        })
        .catch((error) => {
            console.error('❌ Audio playback failed:', error);
            // If autoplay fails, try muted (won't hear it but prevents error)
            elements.audio.muted = true;
            elements.audio.play().catch(e => console.error('❌ Muted audio playback also failed:', e));
        });
}

/**
 * Check if final countdown overlay should be shown
 * Shows a big countdown number when audio or video triggers
 * @param {number} secondsRemaining - Seconds until target time
 */
function checkFinalCountdown(secondsRemaining) {
    // Determine the maximum trigger time (whichever is earlier - audio or video)
    let triggerTime = 0;
    
    if (config.enableAudio && state.audioLoaded) {
        triggerTime = Math.max(triggerTime, config.audioTriggerSeconds);
    }
    
    if (config.enableVideo && state.videoLoaded) {
        triggerTime = Math.max(triggerTime, config.videoTriggerSeconds);
    }
    
    // If no media is loaded/enabled, don't show final countdown
    if (triggerTime === 0) {
        return;
    }
    
    // Show final countdown when within trigger window
    if (secondsRemaining <= triggerTime && secondsRemaining > 0) {
        if (!state.finalCountdownActive) {
            showFinalCountdown();
        }
        // Update the countdown number
        elements.finalCountdownNumber.textContent = secondsRemaining;
    } else if (state.finalCountdownActive && secondsRemaining > triggerTime) {
        // Hide if we're not in the final countdown window anymore
        hideFinalCountdown();
    }
}

/**
 * Show the final countdown overlay
 */
function showFinalCountdown() {
    state.finalCountdownActive = true;
    elements.finalCountdown.classList.remove('hidden');
    // Hide the background countdown display
    elements.countdownContainer.classList.add('hidden');
    console.log('⏱️ Final countdown overlay activated');
}

/**
 * Hide the final countdown overlay
 */
function hideFinalCountdown() {
    state.finalCountdownActive = false;
    elements.finalCountdown.classList.add('hidden');
    // Show the background countdown display again
    elements.countdownContainer.classList.remove('hidden');
    console.log('⏱️ Final countdown overlay hidden');
}

/**
 * Handle countdown completion (T-0)
 */
function handleCountdownComplete() {
    if (state.countdownComplete) {
        return;
    }
    
    state.countdownComplete = true;
    
    // Stop countdown interval
    if (state.countdownInterval) {
        clearInterval(state.countdownInterval);
        state.countdownInterval = null;
    }
    
    console.log('🎉 HAPPY NEW YEAR!');
    
    // Hide countdown, video controls, admin toggle, and final countdown overlay
    elements.countdownContainer.classList.add('hidden');
    elements.videoControls.classList.add('hidden');
    elements.adminToggle.classList.add('hidden');
    hideFinalCountdown();
    
    // Show celebration
    elements.celebration.classList.remove('hidden');
    
    // Start fireworks animation
    startFireworks();
    
    // Optional: Fade out video after a delay
    setTimeout(() => {
        elements.video.classList.remove('active');
    }, 3000);
}

/* ==========================================================================
   Wake Lock API
   ========================================================================== */

/**
 * Request wake lock to prevent screen sleep
 */
async function requestWakeLock() {
    // Check if Wake Lock API is supported
    if (!('wakeLock' in navigator)) {
        elements.wakeLockStatus.textContent = '⚠️ Wake Lock not supported';
        console.warn('⚠️ Wake Lock API not supported in this browser');
        return;
    }
    
    try {
        state.wakeLock = await navigator.wakeLock.request('screen');
        elements.wakeLockStatus.textContent = '🔒 Screen wake lock active';
        elements.wakeLockStatus.classList.add('active');
        
        // Listen for wake lock release
        state.wakeLock.addEventListener('release', () => {
            elements.wakeLockStatus.textContent = '🔓 Wake lock released';
            elements.wakeLockStatus.classList.remove('active');
            console.log('🔓 Wake lock released');
        });
        
        console.log('🔒 Wake lock acquired');
    } catch (error) {
        console.error('❌ Wake lock request failed:', error);
        elements.wakeLockStatus.textContent = '⚠️ Wake lock failed';
    }
}

/* ==========================================================================
   Cursor Auto-Hide
   ========================================================================== */

/**
 * Set up cursor auto-hide functionality
 */
function setupCursorHide() {
    showCursor();
    
    document.addEventListener('mousemove', showCursor);
    document.addEventListener('mousedown', showCursor);
    document.addEventListener('touchstart', showCursor);
}

/**
 * Show cursor and reset hide timer
 */
function showCursor() {
    document.body.classList.remove('cursor-hidden');
    
    // Clear existing timeout
    if (state.cursorTimeout) {
        clearTimeout(state.cursorTimeout);
    }
    
    // Set new timeout to hide cursor
    state.cursorTimeout = setTimeout(() => {
        document.body.classList.add('cursor-hidden');
    }, config.cursorHideTimeout);
}

/* ==========================================================================
   Fullscreen Toggle
   ========================================================================== */

/**
 * Toggle fullscreen mode
 */
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen()
            .then(() => console.log('📺 Entered fullscreen'))
            .catch((error) => console.error('❌ Fullscreen request failed:', error));
    } else {
        document.exitFullscreen()
            .then(() => console.log('📺 Exited fullscreen'))
            .catch((error) => console.error('❌ Exit fullscreen failed:', error));
    }
}

/* ==========================================================================
   Fireworks Animation
   ========================================================================== */

// Fireworks configuration
const fireworksConfig = {
    particleCount: 150,        // Particles per explosion (increased from 100)
    gravity: 0.04,             // Gravity pull on particles (slightly less for longer hang time)
    friction: 0.985,           // Air friction (less friction for longer particle life)
    explosionSpeed: 10,        // Initial explosion velocity (increased from 8)
    hueVariation: 40,          // Color variation range (more colorful)
    launchInterval: 400,       // Ms between automatic launches (faster - was 800)
    trailLength: 5             // Trail particle count (longer trails)
};

// Particle arrays
let particles = [];
let rockets = [];

/**
 * Firework Particle class
 */
class Particle {
    constructor(x, y, hue, isRocket = false) {
        this.x = x;
        this.y = y;
        this.hue = hue;
        this.isRocket = isRocket;
        
        if (isRocket) {
            // Rocket going up
            this.vx = (Math.random() - 0.5) * 2;
            this.vy = -(Math.random() * 4 + 8);
            this.alpha = 1;
            this.decay = 0.015;
            this.size = 3;
        } else {
            // Explosion particle
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * fireworksConfig.explosionSpeed;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.alpha = 1;
            this.decay = 0.01 + Math.random() * 0.02;
            this.size = Math.random() * 3 + 1;
        }
        
        this.trail = [];
    }
    
    update() {
        // Store trail position
        this.trail.push({ x: this.x, y: this.y, alpha: this.alpha });
        if (this.trail.length > fireworksConfig.trailLength) {
            this.trail.shift();
        }
        
        // Apply physics
        this.vx *= fireworksConfig.friction;
        this.vy *= fireworksConfig.friction;
        this.vy += fireworksConfig.gravity;
        
        this.x += this.vx;
        this.y += this.vy;
        
        this.alpha -= this.decay;
        
        return this.alpha > 0;
    }
    
    draw(ctx) {
        // Draw trail
        for (let i = 0; i < this.trail.length; i++) {
            const t = this.trail[i];
            const trailAlpha = (i / this.trail.length) * t.alpha * 0.5;
            ctx.beginPath();
            ctx.arc(t.x, t.y, this.size * 0.5, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${this.hue}, 100%, 60%, ${trailAlpha})`;
            ctx.fill();
        }
        
        // Draw main particle
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        
        if (this.isRocket) {
            ctx.fillStyle = `hsla(${this.hue}, 100%, 70%, ${this.alpha})`;
        } else {
            // Add glow effect
            const gradient = ctx.createRadialGradient(
                this.x, this.y, 0,
                this.x, this.y, this.size * 2
            );
            gradient.addColorStop(0, `hsla(${this.hue}, 100%, 70%, ${this.alpha})`);
            gradient.addColorStop(0.5, `hsla(${this.hue}, 100%, 50%, ${this.alpha * 0.5})`);
            gradient.addColorStop(1, `hsla(${this.hue}, 100%, 30%, 0)`);
            ctx.fillStyle = gradient;
            ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
        }
        
        ctx.fill();
    }
}

/**
 * Create explosion at given coordinates
 */
function createExplosion(x, y) {
    const hue = Math.random() * 360;
    
    for (let i = 0; i < fireworksConfig.particleCount; i++) {
        const particleHue = hue + (Math.random() - 0.5) * fireworksConfig.hueVariation;
        particles.push(new Particle(x, y, particleHue, false));
    }
}

/**
 * Launch a new rocket
 */
function launchRocket(canvas) {
    const x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
    const y = canvas.height;
    const hue = Math.random() * 360;
    
    rockets.push(new Particle(x, y, hue, true));
}

/**
 * Start fireworks animation
 */
function startFireworks() {
    const canvas = elements.fireworksCanvas;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Clear particle arrays
    particles = [];
    rockets = [];
    
    // Last launch time
    let lastLaunch = 0;
    
    // Animation loop
    function animate(timestamp) {
        // Clear with fade effect for trails
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Launch rockets periodically
        if (timestamp - lastLaunch > fireworksConfig.launchInterval) {
            launchRocket(canvas);
            // Launch 2-4 rockets at a time for more intensity
            if (Math.random() > 0.3) {
                launchRocket(canvas);
            }
            if (Math.random() > 0.5) {
                launchRocket(canvas);
            }
            if (Math.random() > 0.7) {
                launchRocket(canvas);
            }
            lastLaunch = timestamp;
        }
        
        // Update and draw rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
            const rocket = rockets[i];
            
            // Check if rocket should explode (slowed down or reached peak)
            if (rocket.vy >= -2 || rocket.y < canvas.height * 0.2) {
                createExplosion(rocket.x, rocket.y);
                rockets.splice(i, 1);
            } else if (rocket.update()) {
                rocket.draw(ctx);
            } else {
                rockets.splice(i, 1);
            }
        }
        
        // Update and draw particles
        for (let i = particles.length - 1; i >= 0; i--) {
            if (particles[i].update()) {
                particles[i].draw(ctx);
            } else {
                particles.splice(i, 1);
            }
        }
        
        // Continue animation
        state.fireworksAnimationId = requestAnimationFrame(animate);
    }
    
    // Start animation
    state.fireworksAnimationId = requestAnimationFrame(animate);
    
    // Initial burst of fireworks
    for (let i = 0; i < 10; i++) {
        setTimeout(() => {
            createExplosion(
                Math.random() * canvas.width * 0.6 + canvas.width * 0.2,
                Math.random() * canvas.height * 0.4 + canvas.height * 0.2
            );
        }, i * 150);
    }
    
    console.log('🎆 Fireworks started');
}

/**
 * Stop fireworks animation
 */
function stopFireworks() {
    if (state.fireworksAnimationId) {
        cancelAnimationFrame(state.fireworksAnimationId);
        state.fireworksAnimationId = null;
    }
    
    // Clear canvas
    const canvas = elements.fireworksCanvas;
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    
    // Clear particle arrays
    particles = [];
    rockets = [];
    
    console.log('🎆 Fireworks stopped');
}

/* ==========================================================================
   Start Application
   ========================================================================== */

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
