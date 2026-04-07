// js/audio.js

const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;
let ambientGain = null;
let isAudioEnabled = localStorage.getItem('ecoAudioEnabled') === 'true';

function getAudioContext() {
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}

function initAmbientHum() {
    const ctx = getAudioContext();
    const masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);
    ambientGain = masterGain;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 110;
    
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 111.5;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 300;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(ambientGain);
    
    osc1.start();
    osc2.start();
    
    ambientGain.gain.setValueAtTime(0, ctx.currentTime);
    if (isAudioEnabled) ambientGain.gain.setTargetAtTime(0.02, ctx.currentTime, 2);
}

function playHoverSound() {
    if (!isAudioEnabled) return;
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.1);
    g.gain.setValueAtTime(0.03, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
}

function playClickSound() {
    if (!isAudioEnabled) return;
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.1);
    g.gain.setValueAtTime(0.05, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
}

function playSliderTick() {
    if (!isAudioEnabled) return;
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, ctx.currentTime);
    g.gain.setValueAtTime(0.02, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.02);
}

function toggleAudio() {
    if (!audioCtx) initAmbientHum();
    isAudioEnabled = !isAudioEnabled;
    localStorage.setItem('ecoAudioEnabled', isAudioEnabled);
    const ctx = getAudioContext();
    const btn = document.getElementById('audio-toggle');
    
    if (isAudioEnabled) {
        if (ambientGain) ambientGain.gain.setTargetAtTime(0.02, ctx.currentTime, 1);
        if (btn) btn.innerHTML = '🔊';
        playClickSound();
    } else {
        if (ambientGain) ambientGain.gain.setTargetAtTime(0, ctx.currentTime, 0.5);
        if (btn) btn.innerHTML = '🔈';
    }
}

// Global Sync
window.playHoverSound = playHoverSound;
window.playClickSound = playClickSound;
window.playSliderTick = playSliderTick;
window.toggleAudio = toggleAudio;

// Auto-sync UI on load
document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('audio-toggle');
    if (btn) btn.innerHTML = isAudioEnabled ? '🔊' : '🔈';
});
