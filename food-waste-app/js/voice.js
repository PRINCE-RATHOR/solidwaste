// js/voice.js

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;
let voiceBtn = null;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = function() {
        isListening = true;
        updateUI(true);
        if (window.playClickSound) window.playClickSound();
    };

    recognition.onend = function() {
        // Only trigger UI update if it wasn't a deliberate stop
        if(isListening) {
            // Restart automatically if intended to stay continuous
            try { recognition.start(); } catch(e){}
        } else {
            updateUI(false);
        }
    };

    recognition.onresult = function(event) {
        const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
        console.log("Voice Command Received: ", transcript);
        processCommand(transcript);
    };

    recognition.onerror = function(event) {
        console.error("Speech Recognition Error", event.error);
        if (event.error === 'not-allowed') {
            isListening = false;
            updateUI(false, "Mic Denied");
        }
    };
} else {
    console.warn("Speech Recognition API not supported in this browser.");
}

function updateUI(active, errorMsg = null) {
    if(!voiceBtn) voiceBtn = document.getElementById('voice-toggle');
    if(!voiceBtn) return;
    
    if (active) {
        voiceBtn.innerHTML = '🎙️ <span class="pulse-dot"></span>';
        voiceBtn.classList.add('listening');
    } else {
        voiceBtn.innerHTML = errorMsg ? '🚫' : '🎤';
        voiceBtn.classList.remove('listening');
    }
}

function toggleVoice() {
    if (!SpeechRecognition) {
        alert("Voice commands require Chrome or Edge.");
        return;
    }
    
    if (isListening) {
        isListening = false;
        recognition.stop();
        if (window.playClickSound) window.playClickSound();
    } else {
        try {
            recognition.start();
        } catch(e) {
            console.error("Already started");
        }
    }
}

function processCommand(cmd) {
    if (cmd.includes("dark mode")) {
        document.documentElement.setAttribute('data-theme', 'dark');
        const themeToggle = document.getElementById('theme-toggle');
        if(themeToggle) themeToggle.innerText = '☀️';
        gsap.to('.cursor-dot', { backgroundColor: '#ffffff', duration: 0.5 });
        if (window.playHoverSound) window.playHoverSound();
    } 
    else if (cmd.includes("light mode")) {
        document.documentElement.setAttribute('data-theme', 'light');
        const themeToggle = document.getElementById('theme-toggle');
        if(themeToggle) themeToggle.innerText = '🌙';
        gsap.to('.cursor-dot', { backgroundColor: '#000000', duration: 0.5 });
        if (window.playHoverSound) window.playHoverSound();
    }
    else if (cmd.includes("open map") || cmd.includes("report")) {
        if(typeof barba !== 'undefined') barba.go('plastic-impact.html');
    }
    else if (cmd.includes("scroll down") || cmd.includes("go down")) {
        if(typeof lenis !== 'undefined') {
            lenis.scrollTo(window.innerHeight * 1.5, { duration: 2 });
        } else {
            window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
        }
    }
    else if (cmd.includes("home") || cmd.includes("go back")) {
        if(typeof barba !== 'undefined') barba.go('index.html');
    }
}

window.toggleVoice = toggleVoice;
