const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const levelDisplay = document.getElementById('level');
const bar = document.getElementById('bar');
const statusText = document.getElementById('status');

let isPaused = false;
let audioContext;
let analyser;
let dataArray;

// Ajuste de calibración aproximado para micrófonos estándar
const CALIBRATION_OFFSET = 90; 

pauseBtn.addEventListener('click', () => {
    isPaused = !isPaused; 
    pauseBtn.innerText = isPaused ? "Reanudar" : "Pausar";
    pauseBtn.style.background = isPaused ? "#00ff88" : "#64748b";
    statusText.innerText = isPaused ? "Lectura congelada" : "Midiendo...";
});

startBtn.addEventListener('click', async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        const source = audioContext.createMediaStreamSource(stream);
        analyser = audioContext.createAnalyser();
        
        // fftSize de 2048 para una captura de tiempo estable
        analyser.fftSize = 2048; 
        source.connect(analyser);

        // Usamos Float32Array para capturar amplitudes reales (-1 a 1)
        dataArray = new Float32Array(analyser.frequencyBinCount);
        
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'inline-block';
        statusText.innerText = "Midiendo...";

        function update() {
            if (!isPaused) {
                // Capturamos la onda en el dominio del tiempo
                analyser.getFloatTimeDomainData(dataArray);

                // 1. Cálculo de RMS (Energía real de la señal)
                let sumSquares = 0;
                for (let i = 0; i < dataArray.length; i++) {
                    sumSquares += dataArray[i] * dataArray[i];
                }
                let rms = Math.sqrt(sumSquares / dataArray.length);

                // 2. Conversión a Decibelios (Logarítmico)
                // 1e-6 evita el error de logaritmo de cero en silencio absoluto
                let db = 20 * Math.log10(rms + 1e-6);

                // 3. Aplicar offset para valores positivos (aprox. 30dB - 100dB)
                let finalDb = Math.round(db + CALIBRATION_OFFSET);
                
                // Limitar el rango visual
                if (finalDb < 0) finalDb = 0;
                if (finalDb > 120) finalDb = 120;

                // Actualizar Interfaz
                levelDisplay.innerText = finalDb;
                bar.style.width = Math.min(finalDb, 100) + "%";
                
                // Colores dinámicos
                if(finalDb > 85) {
                    levelDisplay.style.color = "#ff4757"; 
                    bar.style.background = "#ff4757";
                } else if(finalDb > 55) {
                    levelDisplay.style.color = "#ffa502";
                    bar.style.background = "#ffa502";
                } else {
                    levelDisplay.style.color = "#00ff88";
                    bar.style.background = "#00ff88";
                }
            }
            requestAnimationFrame(update);
        }

        update();

    } catch (err) {
        alert("Error al acceder al micrófono: " + err.message);
    }
});