const socket = io();

const roomCodeDiv = document.getElementById('roomCode');
const shareLinkInput = document.getElementById('shareLink');
const copyBtn = document.getElementById('copyBtn');
const playersCountDiv = document.getElementById('playersCount');
const lastWinnerNameDiv = document.getElementById('lastWinnerName');
const playersList = document.getElementById('playersList');

// Получаем код комнаты из sessionStorage
const roomCode = sessionStorage.getItem('roomCode');

const qrDiv = document.getElementById('qr');
const qrLink = document.getElementById('qrLink');

if (!roomCode) {
    // Если кода нет, возвращаемся на главную
    window.location.href = 'index.html';
} else {
    // Отображаем код комнаты
    roomCodeDiv.textContent = roomCode;

    // Формируем ссылку для входа
    const shareUrl = `${window.location.origin}/index.html?room=${roomCode}`;
    shareLinkInput.value = shareUrl;

    // Формируем ссылку для QR-кода (на player.html с параметром code)
    const playerUrl = `${window.location.origin}/player.html?code=${roomCode}`;
    
    // Генерируем QR-код
    qrDiv.innerHTML = ''; // Очищаем перед генерацией
    new QRCode(qrDiv, {
        text: playerUrl,
        width: 320,
        height: 320
    });
    
    // Устанавливаем текстовую ссылку
    qrLink.href = playerUrl;
    qrLink.textContent = playerUrl;

    // Копирование ссылки
    copyBtn.addEventListener('click', () => {
        shareLinkInput.select();
        document.execCommand('copy');
        copyBtn.textContent = 'Скопировано!';
        setTimeout(() => {
            copyBtn.textContent = 'Копировать';
        }, 2000);
    });

    // Подключаемся к комнате как host
    socket.emit('join-room', { roomCode, role: 'host' });
}

// Обработка обновлений комнаты
socket.on('roomUpdate', ({ playersCount, lastWinnerName, locked, players }) => {
    playersCountDiv.textContent = playersCount;
    lastWinnerNameDiv.textContent = lastWinnerName || '—';
    
    // Полностью перерисовываем список игроков (через запятую)
    if (players && players.length > 0) {
        playersList.textContent = players.join(', ');
    } else {
        playersList.textContent = '';
    }
});

socket.on('room-joined', ({ roomCode: joinedRoomCode }) => {
    console.log('Host joined room:', joinedRoomCode);
});

socket.on('room-error', ({ message }) => {
    alert(message);
    window.location.href = 'index.html';
});

