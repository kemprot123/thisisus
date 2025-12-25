const lobbyMusic = document.getElementById('musicLobby');
const mainMusic = document.getElementById('musicMain');

// 1. Star Effect (Tetap Ringan untuk HP)
const canvas = document.getElementById('starCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let stars = [];
for(let i=0; i<80; i++) {
    stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5,
        speed: Math.random() * 0.2
    });
}

function animate() {
    ctx.clearRect(0,0, canvas.width, canvas.height);
    ctx.fillStyle = "#ff85a2";
    stars.forEach(s => {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI*2);
        ctx.fill();
        s.y += s.speed;
        if(s.y > canvas.height) s.y = 0;
    });
    requestAnimationFrame(animate);
}
animate();

// 2. Transisi Logic (Fetch ke Python)
async function handleLogin() {
    const user = document.getElementById('username').value.toLowerCase();
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({username: user})
        });

        if(response.ok) {
            lobbyMusic.play();
            switchScreen('login-screen', 'riddle-screen');
        } else {
            alert("Username tidak dikenal...");
        }
    } catch (e) { alert("Server belum jalan, Yal!"); }
}

async function handleUnlock() {
    const pass = document.getElementById('password').value.toLowerCase();
    try {
        const response = await fetch('/api/unlock', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({password: pass})
        });

        if(response.ok) {
            lobbyMusic.pause();
            // Cinematic Music Entry
            mainMusic.volume = 0;
            mainMusic.play();
            let v = 0;
            let fade = setInterval(() => {
                if(v < 0.5) { v += 0.05; mainMusic.volume = v; }
                else clearInterval(fade);
            }, 200);

            switchScreen('riddle-screen', 'dashboard');
            setTimeout(() => showTab('letter'), 600);
        } else {
            alert("Jawaban salah, coba ingat lagu Hindia.");
        }
    } catch (e) { alert("Koneksi gagal."); }
}

// 3. Tab Dashboard dengan Animasi Smooth
function showTab(type, btn) {
    if(btn) {
        document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }
    
    const display = document.getElementById('display-content');
    display.classList.remove('fade-in'); // Reset animasi
    display.style.opacity = '0';
    
    setTimeout(() => {
        let html = "";
        if(type === 'letter') {
            html = `
                <h2 class="pink-text fade-in">Untuk Bintangku,</h2>
                <p class="fade-in" style="margin-top:15px; line-height:1.8;">
                    Sebenarnya aku sudah lama ingin bilang ini... di tengah hiruk pikuk kuliah Teknik Elektro, 
                    kamu itu satu-satunya 'refresh rate' yang bikin hariku tidak lag. <br><br>
                    Terima kasih sudah ada. Kamu lebih dari sekadar kode yang rapi.
                </p>`;
        } else if(type === 'gallery') {
            html = `
                <h2 class="fade-in">Memories</h2>
                <div class="mobile-card fade-in" style="width:100%; padding:10px;">
                    <img src="/static/foto_bean.jpg" style="width:100%; border-radius:15px;" alt="Bean">
                </div>`;
        } else {
            html = `
                <h2 class="pink-text fade-in">Reply? 💌</h2>
                <textarea id="reply-text" class="fade-in" placeholder="Tulis sesuatu untukku..." 
                    style="width:100%; height:120px; margin-top:10px; background:rgba(255,255,255,0.1); 
                    border:1px solid var(--pink-main); color:white; border-radius:15px; padding:15px;"></textarea>
                <button class="primary-btn fade-in" style="margin-top:15px;" onclick="sendMessage()">Kirim Pesan</button>
            `;
        }
        display.innerHTML = html;
        display.classList.add('fade-in'); // Trigger animasi baru
        display.style.opacity = '1';
    }, 300);
}

// Fungsi bantu transisi layar
function switchScreen(from, to) {
    const f = document.getElementById(from);
    const t = document.getElementById(to);
    f.style.opacity = '0';
    f.style.transform = 'translateY(-20px)';
    setTimeout(() => {
        f.classList.add('hidden');
        t.classList.remove('hidden');
        setTimeout(() => {
            t.style.opacity = '1';
            t.style.transform = 'translateY(0)';
        }, 50);
    }, 500);
}

async function sendMessage() {
    const msg = document.getElementById('reply-text').value;
    if(!msg) return alert("Pesan tidak boleh kosong...");

    const response = await fetch('/api/save-message', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ message: msg })
    });

    if(response.ok) {
        document.getElementById('display-content').innerHTML = `
            <div class="fade-in" style="text-align:center; padding:20px;">
                <h2 class="pink-text">Terkirim! 💌</h2>
                <p>Terima kasih ya sudah mau merespons. Have a nice day!</p>
            </div>
        `;
    }
}