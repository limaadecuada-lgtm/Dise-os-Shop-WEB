
// ============================================
// DISEÑOS SHOP - Premium Gaming Store
// JavaScript
// ============================================

// ===== THREE.JS PARTICLE SYSTEM =====
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.getElementById('canvas-container').appendChild(renderer.domElement);

// Create particles
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 2500;
const posArray = new Float32Array(particlesCount * 3);
const colorArray = new Float32Array(particlesCount * 3);
const sizeArray = new Float32Array(particlesCount);

for(let i = 0; i < particlesCount; i++) {
    const i3 = i * 3;
    posArray[i3] = (Math.random() - 0.5) * 60;
    posArray[i3 + 1] = (Math.random() - 0.5) * 60;
    posArray[i3 + 2] = (Math.random() - 0.5) * 60;

    // Purple/violet color palette
    colorArray[i3] = 0.5 + Math.random() * 0.5;
    colorArray[i3 + 1] = 0.1 + Math.random() * 0.4;
    colorArray[i3 + 2] = 0.7 + Math.random() * 0.3;

    sizeArray[i] = Math.random() * 0.08 + 0.02;
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
particlesGeometry.setAttribute('size', new THREE.BufferAttribute(sizeArray, 1));

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.06,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
});

const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

camera.position.z = 8;

// Mouse interaction
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
});

// Animation loop
let time = 0;
function animate() {
    requestAnimationFrame(animate);
    time += 0.001;

    targetX += (mouseX - targetX) * 0.02;
    targetY += (mouseY - targetY) * 0.02;

    particlesMesh.rotation.y += 0.0008 + targetX * 0.005;
    particlesMesh.rotation.x += 0.0004 + targetY * 0.005;

    // Wave effect
    const positions = particlesGeometry.attributes.position.array;
    for(let i = 0; i < particlesCount; i++) {
        const i3 = i * 3;
        positions[i3 + 1] += Math.sin(time + positions[i3] * 0.1) * 0.002;
    }
    particlesGeometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ===== MUSIC PLAYER - MULTI SONG =====
const playlist = [
    {
        title: 'Conteo',
        artist: 'Don Omar',
        file: 'assets/audio/conteo.mp3',
        icon: '🎵'
    },
    {
        title: 'Sur y Norte',
        artist: 'Don Omar',
        file: 'assets/audio/surynorte.mp3',
        icon: '🌎'
    },
    {
        title: 'Racismo',
        artist: 'Don Omar',
        file: 'assets/audio/racismo.mp3',
        icon: '🔥'
    }
];

let currentSongIndex = 0;
let audio = null;
let isPlaying = false;
let userInteracted = false;

function getCurrentSong() {
    return playlist[currentSongIndex];
}

function initAudio() {
    if (audio) {
        audio.pause();
        audio = null;
    }

    const song = getCurrentSong();
    console.log('[Audio] Cargando: ' + song.title + ' - ' + song.artist);

    audio = new Audio(song.file);
    audio.loop = true;
    audio.volume = 0.4;
    audio.preload = 'auto';

    audio.addEventListener('canplay', () => {
        console.log('[Audio] Listo: ' + song.title);
        updateMusicDisplay();
    });

    audio.addEventListener('playing', () => {
        console.log('[Audio] Reproduciendo: ' + song.title);
    });

    audio.addEventListener('pause', () => {
        console.log('[Audio] Pausado: ' + song.title);
    });

    audio.addEventListener('error', (e) => {
        console.error('[Audio] ERROR cargando ' + song.file + ':', e);
        const btn = document.getElementById('musicBtn');
        if (btn) btn.innerHTML = '❌';
        showNotification('❌ Error cargando: ' + song.title + '. Verifica que el archivo exista.');
    });

    audio.load();
}

function updateMusicDisplay() {
    const song = getCurrentSong();
    const titleEl = document.querySelector('.music-title');
    const artistEl = document.querySelector('.music-artist');

    if (titleEl) titleEl.textContent = song.icon + ' ' + song.title;
    if (artistEl) artistEl.textContent = song.artist;
}

function toggleMusic() {
    const btn = document.getElementById('musicBtn');
    const visualizer = document.getElementById('musicVisualizer');
    const status = document.getElementById('musicStatus');

    if (!audio) {
        initAudio();
        if (status) status.textContent = 'Cargando...';

        audio.addEventListener('canplay', function onCanPlay() {
            audio.removeEventListener('canplay', onCanPlay);
            if (status) status.textContent = '';
            tryPlay();
        }, { once: true });

        return;
    }

    if (isPlaying) {
        audio.pause();
        isPlaying = false;
        if (btn) btn.innerHTML = '▶️';
        if (visualizer) visualizer.classList.add('paused');
        console.log('[Audio] Pausado');
    } else {
        tryPlay();
    }
}

function tryPlay() {
    const btn = document.getElementById('musicBtn');
    const visualizer = document.getElementById('musicVisualizer');
    const status = document.getElementById('musicStatus');

    if (!audio) return;

    console.log('[Audio] Intentando reproducir...');

    const promise = audio.play();

    if (promise !== undefined) {
        promise.then(() => {
            isPlaying = true;
            if (btn) btn.innerHTML = '⏸️';
            if (visualizer) visualizer.classList.remove('paused');
            if (status) status.textContent = 'Reproduciendo';
            console.log('[Audio] ✅ Reproducción iniciada');
        }).catch(err => {
            console.error('[Audio] ❌ Error:', err.name, err.message);
            isPlaying = false;
            if (btn) btn.innerHTML = '▶️';
            if (visualizer) visualizer.classList.add('paused');
            if (status) status.textContent = 'Click para activar';

            if (err.name === 'NotAllowedError') {
                showNotification('🔇 Click en la página PRIMERO, luego en Play');
            } else if (err.name === 'NotSupportedError') {
                showNotification('❌ Formato no soportado');
            } else {
                showNotification('❌ Error: ' + err.message);
            }
        });
    }
}

function nextSong() {
    const wasPlaying = isPlaying;

    currentSongIndex = (currentSongIndex + 1) % playlist.length;
    console.log('[Audio] Cambiando a: ' + getCurrentSong().title);

    initAudio();
    updateMusicDisplay();

    if (wasPlaying) {
        audio.addEventListener('canplay', function onCanPlay() {
            audio.removeEventListener('canplay', onCanPlay);
            tryPlay();
        }, { once: true });
    }

    showNotification('🎵 Cambiado a: ' + getCurrentSong().title);
}

function prevSong() {
    const wasPlaying = isPlaying;

    currentSongIndex = (currentSongIndex - 1 + playlist.length) % playlist.length;
    console.log('[Audio] Cambiando a: ' + getCurrentSong().title);

    initAudio();
    updateMusicDisplay();

    if (wasPlaying) {
        audio.addEventListener('canplay', function onCanPlay() {
            audio.removeEventListener('canplay', onCanPlay);
            tryPlay();
        }, { once: true });
    }

    showNotification('🎵 Cambiado a: ' + getCurrentSong().title);
}

// Precarga en DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    updateMusicDisplay();
    const preload = new Audio(playlist[0].file);
    preload.preload = 'metadata';
    preload.volume = 0;
    preload.load();
    console.log('[Audio] Precarga iniciada');
});

// Interacción usuario
document.addEventListener('click', () => {
    if (!userInteracted) {
        userInteracted = true;
        console.log('[Audio] ✅ Usuario interactuó');
        if (!audio) initAudio();
    }
}, { once: true });

document.addEventListener('keydown', () => {
    if (!userInteracted) {
        userInteracted = true;
        console.log('[Audio] ✅ Tecla presionada');
        if (!audio) initAudio();
    }
}, { once: true });

// ===== PRODUCTS DATA =====
const products = [
    // FiveM Cheats
    {
        id: 1,
        category: 'fivem',
        title: 'Diseños Menu Pro V3',
        desc: 'Menu avanzado con aimbot, ESP, godmode, noclip, freecam, weapon spoof, server crasher y bypass de anti-cheats.',
        price: 24.99,
        oldPrice: 59.99,
        discount: '58%',
        icon: '🎯',
        badge: 'hot',
        features: ['Aimbot', 'ESP', 'Godmode', 'Anti-Cheat']
    },
    {
        id: 2,
        category: 'fivem',
        title: 'Diseños Lua Executor V2',
        desc: 'Ejecutor Lua premium con inyección limpia, undetected, UI moderna y soporte para todos los frameworks.',
        price: 19.99,
        oldPrice: 44.99,
        discount: '56%',
        icon: '⚡',
        badge: 'hot',
        features: ['Clean Inject', 'Undetected', 'All Frameworks']
    },
    {
        id: 3,
        category: 'fivem',
        title: 'HWID Spoofer Ultimate',
        desc: 'Spoofer HWID para FiveM. Limpia bans permanentes, cambia serial disco, MAC, GUID. 100% seguro y tested.',
        price: 14.99,
        oldPrice: 34.99,
        discount: '57%',
        icon: '🛡️',
        badge: 'hot',
        features: ['HWID', 'MAC', 'GUID', 'Perma Unban']
    },
    {
        id: 4,
        category: 'fivem',
        title: 'FiveM Ready Account Lvl 100',
        desc: 'Cuenta FiveM lista para usar. Nivel 100, dinero ilimitado, todos los coches desbloqueados. Clean sin bans.',
        price: 9.99,
        oldPrice: 24.99,
        discount: '60%',
        icon: '👤',
        badge: 'new',
        features: ['Lvl 100', 'Money', 'All Cars', 'Clean']
    },
    {
        id: 5,
        category: 'fivem',
        title: 'Silent Aim Pro',
        desc: 'Aimbot silencioso con FOV configurable, smooth aim, target bone selector y vischeck avanzado.',
        price: 12.99,
        oldPrice: 29.99,
        discount: '57%',
        icon: '🎯',
        features: ['Silent', 'FOV Config', 'Smooth', 'VisCheck']
    },
    {
        id: 6,
        category: 'fivem',
        title: 'Vehicle Spawner Deluxe',
        desc: 'Spawner de vehículos con todos los coches del juego, mods visuales, tuning instantáneo y más.',
        price: 8.99,
        oldPrice: 19.99,
        discount: '55%',
        icon: '🚗',
        features: ['All Cars', 'Tuning', 'Visuals', 'Instant']
    },
    // Discord Tools
    {
        id: 7,
        category: 'discord',
        title: 'Discord Nitro Generator',
        desc: 'Generador de cuentas Discord Nitro funcionales. Plans: Classic, Boost, Yearly. Entrega inmediata.',
        price: 4.99,
        oldPrice: 14.99,
        discount: '67%',
        icon: '💎',
        badge: 'hot',
        features: ['Nitro', 'Boost', 'Yearly', 'Instant']
    },
    {
        id: 8,
        category: 'discord',
        title: 'Server Boost Pack x14',
        desc: '14 boosts para llevar tu servidor a Nivel 3 instantáneo. Incluye banner, emojis animados y más.',
        price: 29.99,
        oldPrice: 69.99,
        discount: '57%',
        icon: '🚀',
        badge: 'new',
        features: ['14 Boosts', 'Lvl 3', 'Instant', 'Banner']
    },
    {
        id: 9,
        category: 'discord',
        title: 'Selfbot Premium Suite',
        desc: 'Selfbot avanzado con auto-moderación, raids, nuker tools, mass DM, token checker y más.',
        price: 12.99,
        oldPrice: 29.99,
        discount: '57%',
        icon: '🤖',
        features: ['Auto-Mod', 'Raids', 'Nuker', 'Mass DM']
    },
    {
        id: 10,
        category: 'discord',
        title: 'Discord Token Checker',
        desc: 'Checker masivo de tokens Discord. Verifica validez, nitro, badges, guilds y más información.',
        price: 7.99,
        oldPrice: 17.99,
        discount: '56%',
        icon: '🔍',
        features: ['Mass Check', 'Nitro Info', 'Badges', 'Guilds']
    },
    {
        id: 11,
        category: 'discord',
        title: 'Webhook Spammer Pro',
        desc: 'Spammer de webhooks con embeds personalizados, avatars, delays y bypass de rate limits.',
        price: 5.99,
        oldPrice: 14.99,
        discount: '60%',
        icon: '📡',
        features: ['Embeds', 'Custom', 'Bypass', 'Mass']
    },
    // Accounts
    {
        id: 12,
        category: 'accounts',
        title: 'Steam Account + 50 Games',
        desc: 'Cuenta Steam con 50+ juegos populares incluyendo GTA V, CS2, Rust, Apex. Full access.',
        price: 34.99,
        oldPrice: 79.99,
        discount: '56%',
        icon: '🎮',
        badge: 'hot',
        features: ['50+ Games', 'GTA V', 'CS2', 'Full Access']
    },
    {
        id: 13,
        category: 'accounts',
        title: 'Rockstar Social Club + GTA V',
        desc: 'Cuenta Rockstar limpia con GTA V incluido. Perfecta para FiveM o modding. Cambio de email.',
        price: 19.99,
        oldPrice: 44.99,
        discount: '56%',
        icon: '⭐',
        features: ['GTA V', 'Clean', 'Email Change', 'FiveM Ready']
    },
    {
        id: 14,
        category: 'accounts',
        title: 'Spotify Premium Family Gen',
        desc: 'Generador de cuentas Spotify Premium Familiar. 6 slots, sin anuncios, offline mode.',
        price: 7.99,
        oldPrice: 19.99,
        discount: '60%',
        icon: '🎵',
        badge: 'new',
        features: ['Family', '6 Slots', 'No Ads', 'Offline']
    },
    {
        id: 15,
        category: 'accounts',
        title: 'Netflix Premium UHD Gen',
        desc: 'Generador de cuentas Netflix Premium 4K. 4 pantallas simultáneas, sin anuncios.',
        price: 9.99,
        oldPrice: 24.99,
        discount: '60%',
        icon: '🎬',
        features: ['4K UHD', '4 Screens', 'No Ads', 'Instant']
    },
    {
        id: 16,
        category: 'accounts',
        title: 'Crunchyroll Premium Gen',
        desc: 'Generador de cuentas Crunchyroll Premium Mega Fan. Sin anuncios, simulcast, offline.',
        price: 5.99,
        oldPrice: 14.99,
        discount: '60%',
        icon: '🍥',
        features: ['Mega Fan', 'No Ads', 'Simulcast', 'Offline']
    },
    {
        id: 17,
        category: 'accounts',
        title: 'Xbox Game Pass Ultimate',
        desc: 'Cuenta Xbox Game Pass Ultimate con 3 meses. 100+ juegos, EA Play, Cloud Gaming.',
        price: 14.99,
        oldPrice: 34.99,
        discount: '57%',
        icon: '🎮',
        features: ['Ultimate', 'EA Play', 'Cloud', '100+ Games']
    },
    // Server Files
    {
        id: 18,
        category: 'server',
        title: 'FiveM Server Base Ultimate',
        desc: 'Base completa para servidor FiveM. ESX + QBCore, 200+ scripts, mapeos premium, anticheat.',
        price: 49.99,
        oldPrice: 119.99,
        discount: '58%',
        icon: '🏗️',
        badge: 'hot',
        features: ['ESX/QB', '200+ Scripts', 'Maps', 'Anticheat']
    },
    {
        id: 19,
        category: 'server',
        title: 'Custom Scripts Pack V2',
        desc: 'Pack de 75+ scripts premium optimizados. Jobs, heists, vehicles, housing, drugs, gangs.',
        price: 39.99,
        oldPrice: 89.99,
        discount: '56%',
        icon: '📦',
        features: ['75 Scripts', 'Jobs', 'Heists', 'Housing']
    },
    {
        id: 20,
        category: 'server',
        title: 'Premium MLO Pack x50',
        desc: 'Pack de 50 interiores MLO premium para FiveM. Bennys, mansions, clubs, police, hospital.',
        price: 29.99,
        oldPrice: 69.99,
        discount: '57%',
        icon: '🏢',
        badge: 'new',
        features: ['50 MLOs', 'Bennys', 'Mansions', 'Clubs']
    },
    {
        id: 21,
        category: 'server',
        title: 'FiveM Anticheat Pro',
        desc: 'Sistema anti-cheat propio para tu servidor. Detección de menus, lua inject, speedhack, etc.',
        price: 24.99,
        oldPrice: 54.99,
        discount: '55%',
        icon: '🛡️',
        features: ['Menu Detect', 'Lua Block', 'Speed', 'Auto-Ban']
    },
    {
        id: 22,
        category: 'server',
        title: 'Discord Bot Pack x10',
        desc: 'Pack de 10 bots Discord personalizados para tu comunidad. Moderación, tickets, economía, niveles.',
        price: 19.99,
        oldPrice: 44.99,
        discount: '56%',
        icon: '🤖',
        features: ['10 Bots', 'Mod', 'Tickets', 'Economy']
    },
    // Other
    {
        id: 23,
        category: 'other',
        title: 'Valorant Account Radiant',
        desc: 'Cuenta Valorant con rango Radiante. Todos los agentes desbloqueados, skins premium.',
        price: 44.99,
        oldPrice: 99.99,
        discount: '55%',
        icon: '🔫',
        badge: 'hot',
        features: ['Radiant', 'All Agents', 'Skins', 'Full']
    },
    {
        id: 24,
        category: 'other',
        title: 'Fortnite Account OG',
        desc: 'Cuenta Fortnite con skins OG (Renegade, Ghoul, etc). Full access, cambio de email.',
        price: 29.99,
        oldPrice: 69.99,
        discount: '57%',
        icon: '🏰',
        features: ['OG Skins', 'Renegade', 'Ghoul', 'Full']
    },
    {
        id: 25,
        category: 'other',
        title: 'Minecraft Java + Bedrock',
        desc: 'Cuenta Minecraft Java y Bedrock edition. Acceso completo, migrable, sin bans.',
        price: 14.99,
        oldPrice: 34.99,
        discount: '57%',
        icon: '⛏️',
        features: ['Java', 'Bedrock', 'Migrable', 'Clean']
    },
    {
        id: 26,
        category: 'other',
        title: 'Roblox Account + Robux',
        desc: 'Cuenta Roblox con 10,000+ Robux. Premium, varios juegos con items exclusivos.',
        price: 19.99,
        oldPrice: 44.99,
        discount: '56%',
        icon: '🧱',
        badge: 'new',
        features: ['10K Robux', 'Premium', 'Items', 'Clean']
    },
    {
        id: 27,
        category: 'other',
        title: 'VPN Premium Lifetime',
        desc: 'Cuenta VPN premium (Nord/Express) con acceso lifetime. 5000+ servidores, no logs.',
        price: 12.99,
        oldPrice: 29.99,
        discount: '57%',
        icon: '🔐',
        features: ['Lifetime', '5000+', 'No Logs', 'Multi-Device']
    }
];

// ===== CART SYSTEM =====
let cart = [];

function renderProducts(filter = 'all') {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    grid.innerHTML = '';

    const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);

    filtered.forEach((product, index) => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.style.animationDelay = `${index * 0.05}s`;

        const badgeHtml = product.badge ? `<span class="product-badge ${product.badge}">${product.badge === 'hot' ? '🔥 HOT' : '✨ NEW'}</span>` : '';
        const featuresHtml = product.features.map(f => `<span class="feature-tag">${f}</span>`).join('');

        card.innerHTML = `
            <div class="product-image">
                <span style="font-size: 4.5rem; filter: drop-shadow(0 0 20px rgba(157,78,221,0.5));">${product.icon}</span>
                ${badgeHtml}
                <span class="discount-badge">-${product.discount}</span>
            </div>
            <div class="product-info">
                <div class="product-category">${product.category.toUpperCase()}</div>
                <h3 class="product-title">${product.title}</h3>
                <p class="product-desc">${product.desc}</p>
                <div class="product-features">${featuresHtml}</div>
                <div class="product-footer">
                    <div class="price-container">
                        <span class="old-price">$${product.oldPrice}</span>
                        <span class="price">$${product.price}</span>
                    </div>
                    <button class="add-to-cart" onclick="addToCart(${product.id})" title="Añadir al carrito">
                        +
                    </button>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });
}

function filterProducts(category) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    renderProducts(category);
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
    showNotification(`✓ ${product.title} añadido al carrito`);

    // Animate cart button
    const cartBtn = document.querySelector('.cart-btn');
    if (cartBtn) {
        cartBtn.style.transform = 'scale(1.2)';
        setTimeout(() => cartBtn.style.transform = 'scale(1)', 300);
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCart();
        }
    }
}

function updateCart() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartCount = document.getElementById('cartCount');
    const subtotalEl = document.getElementById('subtotal');
    const discountEl = document.getElementById('discount');
    const totalEl = document.getElementById('total');

    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="cart-empty">
                <div class="cart-empty-icon">🛒</div>
                <p>Tu carrito está vacío</p>
                <p style="font-size: 0.85rem; margin-top: 10px;">Añade productos del catálogo</p>
            </div>
        `;
        if (cartTotal) cartTotal.style.display = 'none';
        if (cartCount) cartCount.textContent = '0';
        return;
    }

    if (cartTotal) cartTotal.style.display = 'block';
    cartItems.innerHTML = '';
    let subtotalValue = 0;
    let discountValue = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        const itemDiscount = (item.oldPrice - item.price) * item.quantity;
        subtotalValue += itemTotal;
        discountValue += itemDiscount;

        const itemDiv = document.createElement('div');
        itemDiv.className = 'cart-item';
        itemDiv.innerHTML = `
            <div class="cart-item-image">${item.icon}</div>
            <div class="cart-item-info">
                <h4>${item.title}</h4>
                <p>$${item.price} c/u</p>
                <div class="cart-item-qty">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="remove-item" onclick="removeFromCart(${item.id})" title="Eliminar">🗑️</button>
        `;
        cartItems.appendChild(itemDiv);
    });

    const totalValue = subtotalValue;

    if (cartCount) cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (subtotalEl) subtotalEl.textContent = `$${subtotalValue.toFixed(2)}`;
    if (discountEl) discountEl.textContent = `-$${discountValue.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${totalValue.toFixed(2)}`;
}

function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('overlay');
    if (sidebar) sidebar.classList.toggle('open');
    if (overlay) overlay.classList.toggle('active');
}

function checkout() {
    if (cart.length === 0) {
        showNotification('⚠️ Tu carrito está vacío');
        return;
    }

    const totalEl = document.getElementById('total');
    const total = totalEl ? totalEl.textContent : '$0.00';

    // Open PayPal
    window.open(`https://www.paypal.com/paypalme/Limaadecuada@gmail.com/${total.replace('$', '')}`, '_blank');

    showNotification('💳 Redirigiendo a PayPal...');
}

function showNotification(text) {
    const notif = document.getElementById('notification');
    const notifText = document.getElementById('notificationText');
    if (!notif || !notifText) return;

    notifText.textContent = text;
    notif.classList.add('show');
    setTimeout(() => notif.classList.remove('show'), 3500);
}

function showPaypalInfo() {
    showNotification('💳 PayPal: Limaadecuada@gmail.com');
}

function toggleFaq(element) {
    const isActive = element.classList.contains('active');
    document.querySelectorAll('.faq-item').forEach(item => item.classList.remove('active'));
    if (!isActive) {
        element.classList.add('active');
    }
}

// ===== STATS COUNTER =====
function animateStats() {
    const stats = [
        { id: 'stat1', target: 2847, suffix: '+' },
        { id: 'stat2', target: 15643, suffix: '+' },
        { id: 'stat3', target: 982, suffix: '' },
        { id: 'stat4', target: 99.9, suffix: '%' }
    ];

    stats.forEach(stat => {
        const element = document.getElementById(stat.id);
        if (!element) return;

        let current = 0;
        const increment = stat.target / 80;
        const timer = setInterval(() => {
            current += increment;
            if (current >= stat.target) {
                current = stat.target;
                clearInterval(timer);
            }
            element.textContent = (stat.target % 1 !== 0 ? current.toFixed(1) : Math.floor(current)) + stat.suffix;
        }, 25);
    });
}

// ===== GSAP ANIMATIONS =====
gsap.registerPlugin(ScrollTrigger);

// Hero animations
const heroTl = gsap.timeline();
heroTl.from('.hero-badge', { y: -30, opacity: 0, duration: 0.8, delay: 0.2 })
      .from('.hero-logo', { scale: 0, rotationY: 180, duration: 1.5, ease: 'back.out(1.7)' }, '-=0.3')
      .from('.hero h1', { y: 50, opacity: 0, duration: 1 }, '-=0.8')
      .from('.hero-subtitle', { y: 30, opacity: 0, duration: 0.8 }, '-=0.5')
      .from('.hero-desc', { y: 30, opacity: 0, duration: 0.8 }, '-=0.4')
      .from('.hero-buttons', { y: 30, opacity: 0, duration: 0.8 }, '-=0.3');

// Scroll animations
gsap.utils.toArray('.fade-in').forEach(element => {
    gsap.from(element, {
        y: 50,
        opacity: 0,
        duration: 0.9,
        scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            toggleActions: 'play none none reverse'
        }
    });
});

// Stats animation trigger
ScrollTrigger.create({
    trigger: '.stats-bar',
    start: 'top 80%',
    onEnter: animateStats,
    once: true
});

// Navbar scroll effect
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    const currentScroll = window.pageYOffset;

    if (currentScroll > 100) {
        navbar.style.padding = '10px 50px';
        navbar.style.background = 'rgba(5, 5, 8, 0.95)';
    } else {
        navbar.style.padding = '15px 50px';
        navbar.style.background = 'rgba(5, 5, 8, 0.9)';
    }

    lastScroll = currentScroll;
});

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCart();

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
});
