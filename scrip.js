const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const levelDisplay = document.getElementById('level');
const bar = document.getElementById('bar');
const statusText = document.getElementById('status');

let isPaused = false;

pauseBtn.addEventListener('click', () => {
    isPaused = !isPaused; 
    pauseBtn.innerText = isPaused ? "Reanudar" : "Pausar";
    pauseBtn.style.background = isPaused ? "#00ff88" : "#64748b";
    statusText.innerText = isPaused ? "Lectura congelada" : "Midiendo...";
});

startBtn.addEventListener('click', async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        statusText.innerText = "Midiendo...";

        function update() {
            if (!isPaused) {
                analyser.getByteFrequencyData(dataArray);
                let sum = 0;
                for (let i = 0; i < dataArray.length; i++) {
                    sum += dataArray[i];
                }
                let average = sum / dataArray.length;
                let db = Math.round(average); 

                levelDisplay.innerText = db;
                bar.style.width = Math.min(db * 1.5, 100) + "%";
                
                if(db > 70) levelDisplay.style.color = "#ff4757";
                else if(db > 40) levelDisplay.style.color = "#ffa502";
                else levelDisplay.style.color = "#00ff88";
            }

            requestAnimationFrame(update);
        }

        update();

    } catch (err) {
        alert("Error: " + err.message);
    }
});