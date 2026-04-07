// js/charts.js

Chart.defaults.color = '#86868b'; 
Chart.defaults.font.family = "'Inter', sans-serif";

class SimulationEngine {
    constructor() {
        this.baselineWaste = 3.5;
        this.projectionYears = 10;
    }

    calculate(input) {
        const { delivery, plastic, recycle, drivers = {} } = input;
        let dMod = delivery / 100;
        let pMod = plastic / 100;
        let rMod = recycle / 200;

        if (drivers.aiOpt || input.aiOpt) { dMod *= 0.7; pMod *= 0.95; }
        if (drivers.ecoPack || input.ecoPack) { pMod *= 0.3; rMod *= 1.4; }
        if (drivers.policy || input.policy) { rMod = Math.min(1, rMod + 0.45); dMod *= 0.95; }

        const growthRate = 1 + dMod;
        const netImpactFactor = pMod - rMod;
        const lineData = [this.baselineWaste];
        for (let i = 1; i <= this.projectionYears; i++) {
            let prev = lineData[i - 1];
            let next = prev * growthRate + (netImpactFactor * 0.4);
            lineData.push(Math.max(0.1, next));
        }

        const peakWaste = lineData[this.projectionYears];
        const score = Math.max(0, Math.min(100, 100 - (peakWaste * 6) + (recycle * 0.4) - (plastic * 0.1)));
        
        return {
            lineData,
            peakWaste: peakWaste.toFixed(2),
            score: score.toFixed(1),
            plasticVol: (peakWaste * pMod).toFixed(2),
            recycleVol: (peakWaste * rMod).toFixed(2),
            trend: (((peakWaste - 3.5) / 3.5) * 100).toFixed(1),
            radar: [Math.min(100, 30+delivery), Math.min(100, 20+plastic*0.8), Math.min(100, 100-(recycle*2)), Math.max(10, plastic), Math.max(5, 100-parseFloat(score))],
            composition: [plastic, 30, Math.max(10, 100 - plastic - 30)]
        };
    }

    getNeuralAnalysis(data, input) {
        const score = parseFloat(data.score);
        if (score > 85) return "OPTIMAL: Circular economy adoption is neutralizing 80% of projected plastic growth trends.";
        if (score > 70) return "STABLE: Advanced recycling infrastructure is effectively mitigating logistical expansion.";
        if (input.plastic > 85 && input.recycle < 15) return "CRITICAL: High plastic dependency driving exponential landfill pressure.";
        return "ANALYZING: Processing variables to generate intelligent material trajectory...";
    }
}

const engine = new SimulationEngine();
const instances = { simMain: null, simBar: null, simPie: null, simRadar: null, homeMonitor: null, homeLab: null };

const initCharts = () => {
    Object.keys(instances).forEach(k => { if (instances[k]) { instances[k].destroy(); instances[k] = null; } });
    if (document.getElementById('simChart')) initMainDashboard();
    if (document.getElementById('homeMonitorChart')) initHomeMonitor();
    if (document.getElementById('labChart')) initHomeLab();
};

const initMainDashboard = () => {
    let simState = { delivery: 10, plastic: 80, recycle: 15, aiOpt: false, ecoPack: false, policy: false };
    
    instances.simMain = new Chart('simChart', {
        type: 'line',
        data: { labels: ['24','25','26','27','28','29','30','31','32','33','34'], datasets: [{ data: [], label: 'Impact', borderColor: '#FF453A', borderWidth: 3, tension: 0.4, fill: true, backgroundColor: 'rgba(255, 69, 58, 0.05)' }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { min: 0 } } }
    });

    if (document.getElementById('simBarChart')) instances.simBar = new Chart('simBarChart', {
        type: 'bar',
        data: { labels: ['Pack','Sub','Bio'], datasets: [{ data: [], backgroundColor: ['#FF453A', '#FF9F0A', '#32D74B'], borderRadius: 6 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    if (document.getElementById('simPieChart')) instances.simPie = new Chart('simPieChart', {
        type: 'doughnut',
        data: { labels: ['P','F','O'], datasets: [{ data: [], backgroundColor: ['#FF453A', '#0A84FF', '#FF9F0A'], borderWidth: 0 }] },
        options: { responsive: true, maintainAspectRatio: false, cutout: '78%', plugins: { legend: { display: false } } }
    });

    if (document.getElementById('simRadarChart')) instances.simRadar = new Chart('simRadarChart', {
        type: 'radar',
        data: { labels: ['C','W','L','T','E'], datasets: [{ data: [], backgroundColor: 'rgba(255, 69, 58, 0.15)', borderColor: '#FF453A' }] },
        options: { responsive: true, maintainAspectRatio: false, scales: { r: { ticks: { display: false } } }, plugins: { legend: { display: false } } }
    });

    const updateDashboard = (animate = false) => {
        const res = engine.calculate(simState);
        const color = parseFloat(res.score) > 70 ? '#32D74B' : (parseFloat(res.score) > 40 ? '#FF9F0A' : '#FF453A');
        const mode = animate ? undefined : 'none';

        gsap.to('#hero-counter', { innerText: res.peakWaste, duration: 0.5, snap: { innerText: 0.01 } });
        gsap.to('#score-impact', { innerText: res.score, duration: 0.5 });
        gsap.to('#score-plastic', { innerText: res.plasticVol + 'M', duration: 0.5 });
        gsap.to('#score-recycle', { innerText: res.recycleVol + 'M', duration: 0.5 });

        const trendEl = document.getElementById('trend-indicator');
        if (trendEl) {
            const val = parseFloat(res.trend);
            trendEl.innerText = (val > 0 ? '+' : '') + val + '% vs Base';
            trendEl.style.color = val > 0 ? '#FF453A' : '#32D74B';
        }

        const insight = document.getElementById('insight-main'); 
        if (insight) insight.innerText = engine.getNeuralAnalysis(res, simState);

        if (instances.simMain) { instances.simMain.data.datasets[0].data = res.lineData; instances.simMain.data.datasets[0].borderColor = color; instances.simMain.update(mode); }
        if (instances.simBar) { 
            instances.simBar.data.datasets[0].data = [simState.plastic, 25, 100 - simState.plastic - 25]; 
            instances.simBar.update(mode); 
        }
        if (instances.simPie) { instances.simPie.data.datasets[0].data = res.composition; instances.simPie.update(mode); }
        if (instances.simRadar) { instances.simRadar.data.datasets[0].data = res.radar; instances.simRadar.data.datasets[0].borderColor = color; instances.simRadar.update(mode); }
    };

    ['delivery', 'plastic', 'recycle'].forEach(id => {
        document.getElementById(`slider-${id}`)?.addEventListener('input', (e) => {
            simState[id] = parseInt(e.target.value);
            if (document.getElementById(`val-${id}`)) document.getElementById(`val-${id}`).innerText = (id==='delivery'?'+':'')+simState[id]+'%';
            updateDashboard(false); if (window.playSliderTick) window.playSliderTick();
        });
    });

    document.querySelectorAll('.driver-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const d = btn.getAttribute('data-driver'); simState[d] = !simState[d];
            btn.classList.toggle('active', simState[d]);
            if (window.playClickSound) window.playClickSound();
            updateDashboard(true);
        });
    });

    document.getElementById('btn-run')?.addEventListener('click', () => { if (window.playClickSound) window.playClickSound(); updateDashboard(true); });
    document.getElementById('btn-reset')?.addEventListener('click', () => {
        simState = { delivery: 10, plastic: 80, recycle: 15, aiOpt: false, ecoPack: false, policy: false };
        document.querySelectorAll('.driver-toggle').forEach(b => b.classList.remove('active'));
        updateDashboard(true);
    });

    updateDashboard(true);
};

const initHomeMonitor = () => {
    let homeState = { delivery: 50, plastic: 80, recycle: 15 };
    instances.homeMonitor = new Chart('homeMonitorChart', {
        type: 'line',
        data: { datasets: [{ data: Array.from({length:20},(_,i)=>({x:i,y:50+Math.random()*10})), borderColor: '#3b82f6', borderWidth: 2, fill: true, tension:0.4 }] },
        options: { responsive: true, maintainAspectRatio: false, animation: { duration: 0 }, scales: { x: { type: 'linear', display: false }, y: { min: 0, max: 120 } }, plugins: { legend: { display: false } } }
    });

    const interval = setInterval(() => {
        if (!instances.homeMonitor) { clearInterval(interval); return; }
        const d = instances.homeMonitor.data.datasets[0].data; d.push({ x: d.length, y: Math.max(10, Math.min(110, d[d.length-1].y + (Math.random()-0.5)*15)) }); if (d.length > 30) d.shift();
        instances.homeMonitor.update('none');
    }, 4000);

    ['delivery', 'plastic', 'recycle'].forEach(id => {
        document.getElementById(`home-slider-${id}`)?.addEventListener('input', (e) => {
            homeState[id] = parseInt(e.target.value);
            if (document.getElementById(`home-val-${id}`)) document.getElementById(`home-val-${id}`).innerText = homeState[id] > 70 ? 'High' : (homeState[id] > 30 ? 'Med' : 'Low');
        });
    });
};

const initHomeLab = () => {
    let labState = { delivery: 15, plastic: 85, recycle: 10 };
    instances.homeLab = new Chart('labChart', {
        type: 'line',
        data: { labels: ['24','26','28','30','32','34'], datasets: [{ data: [], borderColor: '#3b82f6', borderWidth: 3, tension:0.4 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    const updateLab = () => {
        const res = engine.calculate(labState);
        if(document.getElementById('lab-val-score')) document.getElementById('lab-val-score').innerText = res.score;
        if(document.getElementById('lab-val-waste')) document.getElementById('lab-val-waste').innerText = res.peakWaste + 'M T';
        if(document.getElementById('lab-insight-text')) document.getElementById('lab-insight-text').innerText = engine.getNeuralAnalysis(res, labState);
        if(instances.homeLab) { instances.homeLab.data.datasets[0].data = [res.lineData[0], res.lineData[2], res.lineData[4], res.lineData[6], res.lineData[8], res.lineData[10]]; instances.homeLab.update(); }
    };

    ['delivery', 'plastic', 'recycle'].forEach(id => {
        document.getElementById(`lab-slider-${id}`)?.addEventListener('input', (e) => {
            labState[id] = parseInt(e.target.value);
            if(document.getElementById(`lab-txt-${id}`)) document.getElementById(`lab-txt-${id}`).innerText = (id==='delivery'?'+':'')+labState[id]+'%';
            updateLab(); if (window.playSliderTick) window.playSliderTick();
        });
    });

    document.getElementById('btn-lab-run')?.addEventListener('click', () => { if (window.playClickSound) window.playClickSound(); updateLab(); });
    updateLab();
};

window.initCharts = initCharts;
window.addEventListener('load', () => { if (!window.barba && typeof initCharts === 'function') initCharts(); });
