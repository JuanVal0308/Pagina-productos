// Variables globales
let currentProducts = [];
let currentProductIndex = 0;

// Cargar productos al cargar la página
window.addEventListener('DOMContentLoaded', async () => {
    await loadProducts();
});

// Cargar productos desde Supabase
async function loadProducts() {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('status', 'available')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error cargando productos:', error);
            return;
        }

        currentProducts = data || [];
        displayProducts();
    } catch (error) {
        console.error('Error:', error);
    }
}

// Mostrar productos en el grid
function displayProducts() {
    const container = document.getElementById('productsContainer');
    container.innerHTML = '';

    if (currentProducts.length === 0) {
        container.innerHTML = '<p style="text-align: center; grid-column: 1 / -1;">No hay productos disponibles</p>';
        return;
    }

    currentProducts.forEach((product, index) => {
        const productCard = createProductCard(product, index);
        container.appendChild(productCard);
    });
}

// Crear tarjeta de producto
function createProductCard(product, index) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.onclick = () => showProductDetails(product, index);

    const images = product.images || [];
    const firstImage = images.length > 0 ? images[0] : '';

    card.innerHTML = `
        <div class="product-image-container">
            ${createImageCarousel(images, `product-${product.id}`, false)}
        </div>
        <div class="product-info">
            <div class="product-name">${escapeHtml(product.name)}</div>
            <div class="product-price">$${parseFloat(product.price).toFixed(2)}</div>
        </div>
    `;

    return card;
}

// Crear carrusel de imágenes
function createImageCarousel(images, prefix, fullscreen = false) {
    if (images.length === 0) {
        return '<div class="product-image" style="background-color: #f0f0f0; display: flex; align-items: center; justify-content: center;">Sin imagen</div>';
    }

    if (images.length === 1) {
        return `<img src="${escapeHtml(images[0])}" alt="Producto" class="product-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'%3E%3Crect fill=\'%23f0f0f0\' width=\'200\' height=\'200\'/%3E%3Ctext fill=\'%23999\' x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\'%3EImagen no disponible%3C/text%3E%3C/svg%3E'">`;
    }

    let carouselHtml = '<div class="image-carousel">';
    
    images.forEach((img, idx) => {
        carouselHtml += `
            <img src="${escapeHtml(img)}" 
                 alt="Producto" 
                 class="carousel-image ${idx === 0 ? 'active' : ''}" 
                 data-carousel="${prefix}"
                 data-index="${idx}"
                 onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'%3E%3Crect fill=\'%23f0f0f0\' width=\'200\' height=\'200\'/%3E%3Ctext fill=\'%23999\' x=\'50%25\' y=\'50%25\' text-anchor=\'middle\' dy=\'.3em\'%3EImagen no disponible%3C/text%3E%3C/svg%3E'">
        `;
    });

    carouselHtml += `
        <button class="carousel-nav prev" onclick="changeCarouselImage('${prefix}', -1)">‹</button>
        <button class="carousel-nav next" onclick="changeCarouselImage('${prefix}', 1)">›</button>
        <div class="carousel-indicators">
    `;

    images.forEach((_, idx) => {
        carouselHtml += `<button class="carousel-indicator ${idx === 0 ? 'active' : ''}" onclick="goToCarouselImage('${prefix}', ${idx})"></button>`;
    });

    carouselHtml += '</div></div>';

    return carouselHtml;
}

// Cambiar imagen del carrusel
function changeCarouselImage(prefix, direction) {
    const images = document.querySelectorAll(`[data-carousel="${prefix}"]`);
    if (images.length === 0) return;

    let currentIndex = 0;
    images.forEach((img, idx) => {
        if (img.classList.contains('active')) {
            currentIndex = idx;
        }
    });

    let newIndex = currentIndex + direction;
    if (newIndex < 0) newIndex = images.length - 1;
    if (newIndex >= images.length) newIndex = 0;

    goToCarouselImage(prefix, newIndex);
}

// Ir a imagen específica del carrusel
function goToCarouselImage(prefix, index) {
    const images = document.querySelectorAll(`[data-carousel="${prefix}"]`);
    const indicators = document.querySelectorAll(`[data-carousel="${prefix}"]`).length > 0 
        ? document.querySelectorAll(`.carousel-indicator[onclick*="${prefix}"]`) 
        : [];

    images.forEach((img, idx) => {
        img.classList.toggle('active', idx === index);
    });

    indicators.forEach((ind, idx) => {
        ind.classList.toggle('active', idx === index);
    });
}

// Mostrar detalles del producto
function showProductDetails(product, index) {
    const modal = document.getElementById('productModal');
    const content = document.getElementById('modalProductContent');
    
    const images = product.images || [];
    
    content.innerHTML = `
        <h2>${escapeHtml(product.name)}</h2>
        <div style="margin: 1rem 0;">
            ${createImageCarousel(images, `modal-${product.id}`, true)}
        </div>
        <div class="product-description show">
            <p>${escapeHtml(product.description)}</p>
            <div class="product-price" style="margin-top: 1rem; font-size: 2rem;">$${parseFloat(product.price).toFixed(2)}</div>
            <button class="buy-btn" data-product-id="${product.id}" data-product-name="${escapeHtml(product.name)}">Comprar</button>
        </div>
    `;
    
    // Agregar event listener al botón de compra
    const buyBtn = content.querySelector('.buy-btn');
    if (buyBtn) {
        buyBtn.addEventListener('click', () => {
            buyProduct(product.id, product.name);
        });
    }
    
    modal.style.display = 'block';
}

// Cerrar modal
function closeModal() {
    document.getElementById('productModal').style.display = 'none';
}

// Cerrar modal de imagen
function closeImageModal() {
    document.getElementById('imageModal').style.display = 'none';
}

// Cerrar modal al hacer clic fuera
window.addEventListener('click', function(event) {
    const productModal = document.getElementById('productModal');
    const imageModal = document.getElementById('imageModal');
    
    if (event.target === productModal) {
        closeModal();
    }
    if (event.target === imageModal) {
        closeImageModal();
    }
});

// Comprar producto (redirigir a WhatsApp)
// IMPORTANTE: Reemplaza 'TU_NUMERO_WHATSAPP' con tu número de WhatsApp (formato: código país + número, sin + ni espacios)
// Ejemplo: Si tu número es +52 1234567890, escribe: 521234567890
const WHATSAPP_NUMBER = 'TU_NUMERO_WHATSAPP'; // Configura tu número aquí

function buyProduct(productId, productName) {
    if (WHATSAPP_NUMBER === 'TU_NUMERO_WHATSAPP') {
        alert('Por favor configura tu número de WhatsApp en el archivo public.js');
        return;
    }
    const message = encodeURIComponent(`Hola, estoy interesado en el producto: ${productName}`);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

// Escapar HTML para prevenir XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

