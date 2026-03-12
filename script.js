// --- KONFIGURASI ---
const DOMAIN = "@fonsvitae-1.sch.id";
const FINAL_KEYWORD = "PINTAR";
let timeLeft = 300, timerInterval, diffFound = 0;

// --- AUDIO ---
const bgm = document.getElementById('bgm');
const sfxCorrect = document.getElementById('sfx-correct');
const sfxWrong = document.getElementById('sfx-wrong');

// --- MODAL POP-UP (Ganti Alert) ---
const customModal = document.getElementById('custom-modal');
function showCustomModal(title, message, onContinue = null) {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-message').innerHTML = message;
    const btnLanjut = document.getElementById('modal-continue-btn');
    const btnTutup = document.getElementById('modal-close-btn');

    if (onContinue) {
        btnLanjut.style.display = 'block';
        btnLanjut.onclick = () => { closeCustomModal(); onContinue(); };
        btnTutup.style.display = 'none';
    } else {
        btnLanjut.style.display = 'none';
        btnTutup.style.display = 'block';
        btnTutup.onclick = closeCustomModal;
    }
    customModal.classList.add('active');
}
function closeCustomModal() { customModal.classList.remove('active'); }

// --- LOGIN & VALIDASI ---
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.toLowerCase();
    const usedEmails = JSON.parse(localStorage.getItem('used_emails') || "[]");
    
    if (usedEmails.includes(email)) {
        showCustomModal("Gagal", "Email ini sudah pernah digunakan!");
        return;
    }
    if (!email.endsWith(DOMAIN)) {
        showCustomModal("Gagal", "Gunakan email @fonsvitae-1.sch.id");
        return;
    }
    startGame();
});

// --- GAME ENGINE ---
function startGame() {
    document.getElementById('login-screen').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');
    bgm.play();
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('timer').innerText = Math.floor(timeLeft/60) + ":" + (timeLeft%60).toString().padStart(2, '0');
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            showCustomModal("Waktu Habis!", "Game berakhir.", () => location.reload());
        }
    }, 1000);
    loadPuzzle(1);
}

// --- LEVEL LOGIC ---
function loadPuzzle(num) {
    const container = document.getElementById('puzzle-content');
    container.innerHTML = "";
    document.getElementById('progress-text').innerText = `${num}/3`;

    if (num === 1) {
        container.innerHTML = `<h3>Puzzle 1: Memory Match</h3><div class="memory-grid" id="grid"></div>`;
        const items = ['🍎','🍎','🍌','🍌','🍇','🍇','🍒','🍒','🍍','🍍','🥝','🥝','🍉','🍉','🍋','🍋','🍓','🍓','🍑','🍑','🥥','🥥','🥑','🥑'].sort(() => 0.5 - Math.random());
        const grid = document.getElementById('grid');
        let flipped = [];
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';
            card.onclick = function() {
                if(this.classList.contains('flipped') || flipped.length >= 2) return;
                this.classList.add('flipped'); this.innerText = item; flipped.push(this);
                if(flipped.length === 2) {
                    if(flipped[0].innerText === flipped[1].innerText) {
                        flipped = [];
                        if(document.querySelectorAll('.flipped').length === items.length) 
                            showCustomModal("Hebat!", "Puzzle 1 Selesai! Petunjuk: <b>PI</b>", () => loadPuzzle(2));
                    } else {
                        setTimeout(() => { flipped.forEach(c => {c.classList.remove('flipped'); c.innerText=""}); flipped=[]; }, 800);
                    }
                }
            };
            grid.appendChild(card);
        });
    } else if (num === 2) {
        diffFound = 0;
        container.innerHTML = `
            <h3>Cari 5 Perbedaan!</h3>
            <div class="diff-container" style="position:relative; display:inline-block;">
                <img src="assets/diff-game.png" style="width:100%;">
                <div class="hotspot" style="position:absolute; top:8%; left:54%; width:8%; height:10%;" onclick="foundDiff(this)"></div>
                <div class="hotspot" style="position:absolute; top:22%; left:70%; width:8%; height:10%;" onclick="foundDiff(this)"></div>
                <div class="hotspot" style="position:absolute; top:58%; left:78%; width:8%; height:10%;" onclick="foundDiff(this)"></div>
                <div class="hotspot" style="position:absolute; top:80%; left:60%; width:8%; height:10%;" onclick="foundDiff(this)"></div>
                <div class="hotspot" style="position:absolute; top:40%; left:90%; width:8%; height:8%;" onclick="foundDiff(this)"></div>
            </div>`;
    } else if (num === 3) {
        const list = [{ emo: "🍚 + 🍗", ans: "NASI AYAM" },
            { emo: "📱 + 🔋", ans: "BATERAI HP/BATERAI HANDPHONE" },
            { emo: "📚 + 🏫", ans: "BELAJAR DI SEKOLAH/BUKU PELAJARAN" },
            { emo: "⚽ + 🏃", ans: "MAIN BOLA/SEPAKBOLA/BERMAIN BOLA" },
            { emo: "🍳 + 🥚", ans: "MASAK TELUR" },
            { emo: "🎸 + 🎤", ans: "KONSER MUSIK" },
            { emo: "☀️ + 🏖️", ans: "LIBURAN KE PANTAI/PANTAI PANAS/PANAS PANTAI" }];
        const sel = list[Math.floor(Math.random() * list.length)];
        container.innerHTML = `<h3>Tebak Emoji</h3><div style="font-size:3rem; margin: 20px 0;">${sel.emo}</div><input type="text" id="emoji-ans" placeholder="Jawaban..."><button onclick="checkEmoji('${sel.ans}')" class="btn-main">Kirim</button>`;
    }
}

// --- LOGIKA GAME ---
window.foundDiff = function(el) {
    if (el.getAttribute('data-found') === 'true') return;
    el.setAttribute('data-found', 'true');
    diffFound++; sfxCorrect.play();
    const check = document.createElement('div'); check.className = 'check-mark'; check.innerHTML = "✓";
    check.style.top = el.style.top; check.style.left = el.style.left;
    el.parentElement.appendChild(check);
    if(diffFound >= 5) showCustomModal("Luar Biasa!", "Puzzle 2 Selesai! Petunjuk: <b>NT</b>", () => loadPuzzle(3));
};

window.checkEmoji = function(ans) {
    const uAns = document.getElementById('emoji-ans').value.toUpperCase();
    const isCorrect = ans.includes('/') ? ans.split('/').includes(uAns) : uAns === ans;
    if (isCorrect) {
        sfxCorrect.play();
        showCustomModal("Benar!", `Petunjuk Terakhir: <b>AR</b><br>Masukkan Kata Kunci Akhir:<br><input type="text" id="final-key-input" style="width:100%; margin-top:10px; padding:8px;">`, () => {
            if(document.getElementById('final-key-input').value.toUpperCase() === FINAL_KEYWORD) endGame(true);
            else showCustomModal("Salah!", "Kata kunci salah! Ingat petunjuk yang dikumpulkan.");
        });
    } else { sfxWrong.play(); showCustomModal("Salah!", "Coba perhatikan emojinya lagi."); }
};

function kirimSkorKeDatabase(name, kelas, email, score) {
    const GOOGLE_FORM_URL = "https://docs.google.com/forms/u/0/d/e/1FAIpQLSdiTSm9wJ2xoOrhc93vUE22fbgTEakO4GsL_yaGw8BXApmArg/formResponse"; 
    
    // Gunakan URLSearchParams alih-alih FormData
    const params = new URLSearchParams();
    params.append("entry.1863034098", name);  // Cek ulang ID ini
    params.append("entry.985187158", kelas); 
    params.append("entry.58634947", email); 
    params.append("entry.704172773", score); 
    
    fetch(GOOGLE_FORM_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params.toString()
    }).then(() => console.log("Data berhasil dikirim via URLSearchParams!"));
}

// --- FUNGSI ENDGAME GABUNGAN (Cukup satu saja!) ---
function endGame(isWin) {
    clearInterval(timerInterval);
    bgm.pause();
    bgm.currentTime = 0;

    if (isWin) {
        const name = document.getElementById('nickname').value;
        const kelas = document.getElementById('class-input').value; // Harus 'class-input'
        const email = document.getElementById('email').value.toLowerCase();
        const score = 500 + (timeLeft * 5);
        
        // 1. Kirim ke Database
        kirimSkorKeDatabase(name, kelas, email, score);
        
        // 2. Simpan ke LocalStorage & Update Leaderboard
        let board = JSON.parse(localStorage.getItem('brain_rush_scores') || "[]");
        board.push({ name: name, score: score });
        board.sort((a, b) => b.score - a.score);
        localStorage.setItem('brain_rush_scores', JSON.stringify(board.slice(0, 5)));
        
        // 3. Tampilkan di layar
        document.getElementById('res-score').innerText = `Skor Kamu: ${score}`;
        document.getElementById('leaderboard-body').innerHTML = board.map((item, i) => 
            `<tr><td>${i+1}</td><td>${item.name}</td><td>${item.score}</td></tr>`
        ).join('');
        
        // 4. Pindah Layar
        document.getElementById('game-screen').classList.remove('active');
        document.getElementById('result-screen').classList.add('active');

        // Di dalam fungsi endGame(isWin)
const leaderboardBody = document.getElementById('leaderboard-body');
if (leaderboardBody) {
    leaderboardBody.innerHTML = board.map((item, i) => 
        `<tr><td>${i+1}</td><td>${item.name}</td><td>${item.score}</td></tr>`
    ).join('');
}
    }
}
