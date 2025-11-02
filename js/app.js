/* 
==================================================
    Archivo: app.js
    Autor: Kevin del Jesus González Maas
    Descripción: Lógica principal del juego "Escapa de Hitler".
    Funcionalidades: movimiento, colisiones, puntuación, modales, audio, etc.
    Fecha: Octubre 2025
==================================================
*/

// --- Aquí agarro todos los elementos del HTML que necesito manipular ---
const player = document.getElementById('player');
const hitler = document.getElementById('hitler');
const gameArea = document.getElementById('game-area');

// Paneles principales de la interfaz
const header = document.querySelector('header');
const settingsPanel = document.getElementById('settings-panel');
const playersPanel = document.getElementById('players-panel');

// Todos los inputs y botones de la configuración
const playerSpeedSlider = document.getElementById('player-speed');
const hitlerSpeedSlider = document.getElementById('hitler-speed');
const bgColorPicker = document.getElementById('bg-color');
const startButton = document.getElementById('start-button'); 
const clearColorButton = document.getElementById('clear-color-button');

// Los 'select' de música y sus audios
const musicSelect = document.getElementById('music-select');
const song1 = document.getElementById('song1');
const song2 = document.getElementById('song2');
const song3 = document.getElementById('song3');
const song4 = document.getElementById('song4');
const song5 = document.getElementById('song5');

// Los 'span' donde muestro el tiempo
const currentTimeDisplay = document.getElementById('current-time');
const highScoreDisplay = document.getElementById('high-score');

// El 'select' para la imagen de fondo
const bgImageSelect = document.getElementById('bg-image-select');

// Todos los modales (ventanas emergentes)
const modalOverlay = document.getElementById('modal-overlay'); // El fondo oscuro
const warningModal = document.getElementById('warning-modal');
const continueButton = document.getElementById('continue-button');
const cancelButton = document.getElementById('cancel-button');

const gameOverModal = document.getElementById('game-over-modal');
const gameOverMessage = document.getElementById('game-over-message');
const restartButton = document.getElementById('restart-button');

const legendModal = document.getElementById('legend-modal');
const startLegendButton = document.getElementById('start-legend-button');

// Los botones para moverme en el celular
const mobileControls = document.getElementById('mobile-controls');
const moveUpButton = document.getElementById('move-up');
const moveDownButton = document.getElementById('move-down');
const moveLeftButton = document.getElementById('move-left');
const moveRightButton = document.getElementById('move-right');

// --- Detector de Móvil ---
// Con esto sé si la pantalla es pequeña (móvil) o grande (PC)
const isMobile = window.innerWidth <= 767;

// --- Aquí guardo el estado del juego (variables globales) ---
let playerPosition = { x: 100, y: 100 }; // Posición inicial del jugador
let hitlerPosition = { x: 300, y: 300 }; // Posición inicial de Hitler
let playerSpeed = 40; // Velocidad del jugador (la jalo del slider)
let hitlerSpeed = 1; // Velocidad de Hitler (también del slider)
let isGameRunning = false; // Bandera para saber si el juego empezó
let playerSize = 50; // Tamaño del jugador (lo ajusto si es móvil)
const hitlerSize = 50; // Tamaño de Hitler

// --- Variables para el tiempo y la puntuación ---
let gameTimerInterval = null; // Aquí guardo el 'setInterval' para poder pararlo
let startTime = 0; // Para guardar cuándo empezó el juego
// Saco el mejor tiempo del localStorage; si no hay, empiezo en 0
let highScore = localStorage.getItem('hitlerHighScore') ? parseFloat(localStorage.getItem('hitlerHighScore')) : 0;

// --- Lógica de Movimiento ---
// Esta función la uso tanto para las teclas como para los botones del móvil
function movePlayer(direction) {
    if (!isGameRunning) return; // Si el juego no está corriendo, no me muevo
    let newX = playerPosition.x;
    let newY = playerPosition.y;
    // Actualizo la posición según la dirección
    switch (direction) {
        case 'up': newY -= playerSpeed; break;
        case 'down': newY += playerSpeed; break;
        case 'left': newX -= playerSpeed; break;
        case 'right': newX += playerSpeed; break;
    }
    
    // Esto es para que el jugador no se salga de los bordes del área de juego
    playerPosition.x = Math.max(0, Math.min(gameArea.clientWidth - playerSize, newX));
    playerPosition.y = Math.max(0, Math.min(gameArea.clientHeight - playerSize, newY));
    
    // Aplico la nueva posición al CSS
    updatePosition();
}

// Este es el listener para las teclas (WASD y flechas)
window.addEventListener('keydown', (event) => {
    if (!isGameRunning) return; // Solo funciona si el juego está activo
    let keyHandled = false;
    let direction = null;
    switch (event.key) {
        case 'ArrowUp': case 'w': case 'W':
            direction = 'up'; keyHandled = true; break;
        case 'ArrowDown': case 's': case 'S':
            direction = 'down'; keyHandled = true; break;
        case 'ArrowLeft': case 'a': case 'A':
            direction = 'left'; keyHandled = true; break;
        case 'ArrowRight': case 'd': case 'D':
            direction = 'right'; keyHandled = true; break;
    }
    if (direction) { movePlayer(direction); } // Llamo a mi función de mover
    if (keyHandled) { event.preventDefault(); } // Para que la página no se mueva (scroll)
});

// --- Funciones de Música ---
// Esta la uso para parar todas las canciones y resetearlas
function stopMusic() {
    song1.pause(); song1.currentTime = 0; 
    song2.pause(); song2.currentTime = 0;
    song3.pause(); song3.currentTime = 0;
    song4.pause(); song4.currentTime = 0;
    song5.pause(); song5.currentTime = 0;
}

// Esta función para la música anterior y pone la nueva que elegí
function playMusic() {
    stopMusic(); 
    const selectedSong = musicSelect.value; // Veo cuál está seleccionada
    // Y le doy play a la correcta
    if (selectedSong === 'song1') { song1.play(); }
    else if (selectedSong === 'song2') { song2.play(); }
    else if (selectedSong === 'song3') { song3.play(); }
    else if (selectedSong === 'song4') { song4.play(); }
    else if (selectedSong === 'song5') { song5.play(); }
}

// --- Funciones del Juego ---
// Esta es la "IA" de Hitler, es simple
function moveHitler() {
    // Si la X de Hitler es menor que la del jugador, la aumento (se mueve a la derecha)
    if (hitlerPosition.x < playerPosition.x) { hitlerPosition.x += hitlerSpeed; }
    // Si es mayor, la bajo (se mueve a la izquierda)
    else if (hitlerPosition.x > playerPosition.x) { hitlerPosition.x -= hitlerSpeed; }
    // Lo mismo para Y (arriba/abajo)
    if (hitlerPosition.y < playerPosition.y) { hitlerPosition.y += hitlerSpeed; }
    else if (hitlerPosition.y > playerPosition.y) { hitlerPosition.y -= hitlerSpeed; }
    
    updatePosition(); // Aplico la nueva posición
    checkCollision(); // Reviso si me atrapó
}

// Esta función actualiza el CSS (la llamo cada vez que algo se mueve)
function updatePosition() {
    // Uso 'transform' porque es más rápido para el navegador
    player.style.transform = `translate(${playerPosition.x}px, ${playerPosition.y}px)`;
    hitler.style.transform = `translate(${hitlerPosition.x}px, ${hitlerPosition.y}px)`;
}

// --- Funciones de Temporizador y Puntuación ---
// Para poner los marcadores en 0 al inicio o al reiniciar
function initializeScoreboard() {
    highScoreDisplay.textContent = highScore.toFixed(1) + 's';
    currentTimeDisplay.textContent = '0.0s';
}

// Inicia el contador de tiempo
function startTimer() {
    startTime = Date.now(); // Guardo el momento exacto en que empezó
    currentTimeDisplay.textContent = '0.0s'; 
    if (gameTimerInterval) { clearInterval(gameTimerInterval); } // Limpio el anterior por si acaso
    // Creo un intervalo que se ejecuta 10 veces por segundo
    gameTimerInterval = setInterval(() => {
        if (!isGameRunning) { clearInterval(gameTimerInterval); return; } // Si el juego para, el timer también
        const elapsedTime = (Date.now() - startTime) / 1000; // Calculo el tiempo transcurrido
        currentTimeDisplay.textContent = elapsedTime.toFixed(1) + 's'; // Lo muestro en pantalla
    }, 100); 
}

// Para el timer y guarda la puntuación
function stopTimerAndSaveScore() {
    if (gameTimerInterval) { clearInterval(gameTimerInterval); gameTimerInterval = null; }
    const finalTime = (Date.now() - startTime) / 1000; // El tiempo final
    currentTimeDisplay.textContent = finalTime.toFixed(1) + 's';
    // Si el tiempo final es mayor que mi récord
    if (finalTime > highScore) {
        highScore = finalTime; // Actualizo el récord
        localStorage.setItem('hitlerHighScore', highScore); // Lo guardo en el navegador
        highScoreDisplay.textContent = highScore.toFixed(1) + 's'; // Lo muestro
    }
    return finalTime; // Devuelvo el tiempo para el mensaje de "Game Over"
}

// --- Lógica de Colisión (Círculo vs Círculo) ---
// Aquí reviso si los dos personajes chocaron
function checkCollision() {
    if (!isGameRunning) return;

    // Saco el radio y centro de Hitler
    const hitlerRadius = hitlerSize / 2;
    const hitlerCenterX = hitlerPosition.x + hitlerRadius;
    const hitlerCenterY = hitlerPosition.y + hitlerRadius;

    // Saco el radio y centro del jugador
    const playerRadius = playerSize / 2;
    const playerCenterX = playerPosition.x + playerRadius;
    const playerCenterY = playerPosition.y + playerRadius;

    // Calculo la distancia entre los centros (usando Pitágoras)
    const dx = hitlerCenterX - playerCenterX;
    const dy = hitlerCenterY - playerCenterY;
    const distanceSquared = (dx * dx) + (dy * dy); // Lo dejo al cuadrado para no usar raíz cuadrada (más rápido)

    // Sumo los radios
    const sumRadii = hitlerRadius + playerRadius;
    const sumRadiiSquared = sumRadii * sumRadii; // También al cuadrado

    // Si la distancia al cuadrado es menor que la suma de radios al cuadrado, ¡chocaron!
    if (distanceSquared < sumRadiiSquared) {
        isGameRunning = false; // Paro el juego
        stopMusic(); // Paro la música
        const finalTime = stopTimerAndSaveScore(); // Guardo el tiempo
        // Muestro el mensaje de "Game Over" con el tiempo que duró
        gameOverMessage.textContent = `¡Y te aniquilo! Duraste ${finalTime.toFixed(1)} segundos.`;
        
        // Si estoy en móvil, oculto todo lo del juego para que solo se vea el modal
        if(isMobile) {
            header.style.display = 'none';
            gameArea.style.display = 'none';
            mobileControls.style.display = 'none';
        }
        
        // Muestro el modal de "Game Over"
        modalOverlay.style.display = 'block';
        gameOverModal.style.display = 'block';
    }
}

// --- Listeners de Configuración (los sliders y selectores) ---
// Cuando muevo el slider de velocidad del jugador, actualizo mi variable
playerSpeedSlider.addEventListener('input', (event) => { playerSpeed = parseInt(event.target.value); });
// Igual para la velocidad de Hitler
hitlerSpeedSlider.addEventListener('input', (event) => { hitlerSpeed = parseFloat(event.target.value); });

// Cuando elijo un color
bgColorPicker.addEventListener('input', (event) => {
    gameArea.style.backgroundColor = event.target.value; // Lo aplico al área de juego
    bgImageSelect.disabled = true; // Desactivo el selector de imagen
    bgImageSelect.value = 'none'; // Lo reseteo
    gameArea.style.backgroundImage = 'none'; // Quito la imagen de fondo
    clearColorButton.style.display = 'inline-block'; // Muestro el botón 'X' para limpiar
});

// Cuando le pico al botón 'X' del color
clearColorButton.addEventListener('click', () => {
    clearColorButton.style.display = 'none'; // Oculto el botón 'X'
    bgImageSelect.disabled = false; // Activo el selector de imagen
    bgColorPicker.disabled = false; // Activo el selector de color
    bgColorPicker.value = '#f0f0f0'; // Reseteo el color al gris por defecto
    gameArea.style.backgroundColor = '#f0f0f0'; // Aplico el gris
    gameArea.style.backgroundImage = 'none'; // Me aseguro que no haya imagen
    bgImageSelect.value = 'none'; // Reseteo el 'select' de imagen
});

// Si cambio la música mientras juego, llamo a mi función
musicSelect.addEventListener('change', () => { if (isGameRunning) { playMusic(); } });

// Cuando elijo una imagen de fondo
bgImageSelect.addEventListener('change', (event) => {
    const selectedImage = event.target.value;
    if (selectedImage === 'none') {
        gameArea.style.backgroundImage = 'none'; // Si es 'ninguna', la quito
        bgColorPicker.disabled = false; // Y activo el selector de color
    } else {
        gameArea.style.backgroundImage = `url(${selectedImage})`; // Si elegí una, la pongo
        bgColorPicker.disabled = true; // Y desactivo el selector de color
        clearColorButton.style.display = 'none'; // Y oculto el botón 'X'
    }
});

// --- Bucle Principal del Juego ---
// Esta es la función que se llama en bucle
function gameLoop() {
    if (!isGameRunning) return; // Si el juego se paró, el bucle termina
    moveHitler(); // Muevo a Hitler
    requestAnimationFrame(gameLoop); // Le pido al navegador que vuelva a llamar a esta función (esto es mejor que un setInterval)
}

// --- Listener del Botón de Inicio ---
startButton.addEventListener('click', () => {
    if (isGameRunning) return; // Si ya está corriendo, no hago nada

    // Lógica para la interfaz del móvil
    if (isMobile) {
        modalOverlay.style.display = 'none';
        settingsPanel.style.display = 'none'; // Oculto los ajustes
        header.style.display = 'flex'; // Muestro el header (marcador)
        gameArea.style.display = 'block'; // Muestro el juego
        mobileControls.style.display = 'grid'; // Muestro los controles
    } else {
        startButton.disabled = true; // En PC solo deshabilito el botón
    }

    isGameRunning = true; // ¡El juego empieza!
    if(!isMobile) startButton.disabled = true;
    startButton.textContent = 'En curso...';
    
    playMusic(); // Pongo la música
    startTimer(); // Inicio el tiempo
    gameArea.focus(); // Hago 'focus' en el área por si acaso (para las teclas)
    gameLoop(); // ¡Arranco el bucle del juego!
});

// Función para aplicar la configuración por defecto (la imagen de fondo)
function applyDefaultSettings() {
    // Leo el valor que tiene el 'select' de imagen (que puse en el HTML)
    const defaultImage = bgImageSelect.value; 
    if (defaultImage !== 'none') {
        gameArea.style.backgroundImage = `url(${defaultImage})`; // Aplico la imagen
        bgColorPicker.disabled = true; // Deshabilito el color
        clearColorButton.style.display = 'none';
    } else {
         bgColorPicker.disabled = false; // Si no hay imagen, habilito el color
    }
}

// --- Lógica de Modales (Lo que pasa al cargar la página) ---
window.addEventListener('load', () => {
    // Si es móvil, hago al jugador más pequeño
    if (isMobile) {
        playerSize = 35; 
    }
    
    applyDefaultSettings(); // Aplico la imagen de fondo por defecto

    // Muestro el primer modal (el de advertencia)
    modalOverlay.style.display = 'block';
    warningModal.style.display = 'block';
    
    if (!isMobile) {
        startButton.textContent = '¡Jugar!';
    }
});

// Cuando le doy a 'Continuar' en el modal de advertencia
continueButton.addEventListener('click', () => {
    warningModal.style.display = 'none'; // Oculto el de advertencia
    legendModal.style.display = 'block'; // Muestro el de la leyenda
});

// Cuando le doy a '¡Jugar!' en el modal de la leyenda
startLegendButton.addEventListener('click', () => {
    modalOverlay.style.display = 'none'; // Oculto el fondo oscuro
    legendModal.style.display = 'none'; // Oculto el modal
    
    // En móvil, en lugar de empezar, muestro los ajustes primero
    if (isMobile) {
        modalOverlay.style.display = 'block'; // Fondo oscuro
        settingsPanel.style.display = 'flex'; // Panel de ajustes
        startButton.textContent = '¡Confirmar y Jugar!'; 
    }
});

// Si le pican a 'Cancelar' en el primer modal
cancelButton.addEventListener('click', () => {
    modalOverlay.style.display = 'none';
    warningModal.style.display = 'none';
    
    // En móvil, lo mando a los ajustes también
    if (isMobile) {
        modalOverlay.style.display = 'block';
        settingsPanel.style.display = 'flex';
    }
    
    // Deshabilito el botón de jugar
    startButton.disabled = true;
    startButton.textContent = 'Juego cancelado';
});

// Cuando pierdo y le doy a 'Jugar de Nuevo'
restartButton.addEventListener('click', () => {
    modalOverlay.style.display = 'none';
    gameOverModal.style.display = 'none';

    // Lógica para móvil: oculto el juego y muestro los ajustes de nuevo
    if (isMobile) {
        modalOverlay.style.display = 'block';
        settingsPanel.style.display = 'flex';
        mobileControls.style.display = 'none';
    } else {
        startButton.disabled = false; // En PC solo activo el botón
    }
    
    // Reseteo las posiciones de los personajes
    playerPosition = { x: 100, y: 100 };
    hitlerPosition = { x: 300, y: 300 };
    updatePosition(); // Aplico las posiciones reseteadas

    // Reseteo el botón de inicio
    startButton.disabled = false;
    if (isMobile) {
        startButton.textContent = '¡Jugar de nuevo!';
    } else {
        startButton.textContent = '¡Jugar!';
    }
    
    // Reseteo los marcadores de tiempo
    initializeScoreboard();
});

// --- Controles Móviles ---
// Asigno la función movePlayer a cada botón
moveUpButton.addEventListener('click', () => movePlayer('up'));
moveDownButton.addEventListener('click', () => movePlayer('down'));
moveLeftButton.addEventListener('click', () => movePlayer('left'));
moveRightButton.addEventListener('click', () => movePlayer('right'));

// --- Estado Inicial ---
// Llamo a estas funciones al final para que los personajes
// aparezcan en su sitio y el marcador esté listo cuando carga la página.
updatePosition();
initializeScoreboard();