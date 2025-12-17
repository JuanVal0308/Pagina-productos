// Variables globales
let productImages = [];
let currentPage = 1;
const itemsPerPage = 10;
let allProducts = [];
let editingProductId = null;
let editingProductImages = [];

// Verificar autenticación al cargar
window.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem('isAdmin') !== 'true') {
        window.location.href = 'login.html';
        return;
    }
    
    loadInventory();
    loadProductsForSale();
    loadSalesHistory();
});

// Mostrar sección específica
function showSection(section) {
    // Ocultar todas las secciones
    document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.remove('active');
    });
    
    // Desactivar todos los botones
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Mostrar sección seleccionada
    document.getElementById(section + 'Section').classList.add('active');
    
    // Activar botón correspondiente
    event.target.classList.add('active');
    
    // Recargar datos si es necesario
    if (section === 'inventory') {
        loadInventory();
    } else if (section === 'sales') {
        loadProductsForSale();
        loadSalesHistory();
    }
}

// Cerrar sesión
function logout() {
    sessionStorage.removeItem('isAdmin');
    window.location.href = 'login.html';
}

// ========== AGREGAR PRODUCTOS ==========

// Agregar imagen por URL
function addImageUrl() {
    const urlInput = document.getElementById('imageUrl');
    const url = urlInput.value.trim();
    
    if (!url) {
        showError('formError', 'Por favor ingresa una URL válida');
        return;
    }
    
    // Validar que sea una URL válida
    try {
        new URL(url);
    } catch (e) {
        showError('formError', 'URL inválida');
        return;
    }
    
    productImages.push(url);
    urlInput.value = '';
    updateImagePreview();
    clearMessages();
}

// Agregar imagen por archivo
function addImageFile() {
    const fileInput = document.getElementById('imageFile');
    const files = fileInput.files;
    
    if (files.length === 0) return;
    
    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) {
            showError('formError', 'Solo se permiten archivos de imagen');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            productImages.push(e.target.result);
            updateImagePreview();
            clearMessages();
        };
        reader.readAsDataURL(file);
    });
    
    fileInput.value = '';
}

// Actualizar preview de imágenes
function updateImagePreview() {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    
    productImages.forEach((img, index) => {
        const div = document.createElement('div');
        div.className = 'preview-image';
        div.innerHTML = `
            <img src="${img}" alt="Preview">
            <button type="button" class="remove-image" onclick="removeImage(${index})">×</button>
        `;
        preview.appendChild(div);
    });
}

// Remover imagen
function removeImage(index) {
    productImages.splice(index, 1);
    updateImagePreview();
}

// Manejar envío del formulario de producto
document.getElementById('addProductForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Agregando...';
    
    clearMessages();
    
    const name = document.getElementById('productName').value.trim();
    const description = document.getElementById('productDescription').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const quantity = parseInt(document.getElementById('productQuantity').value);
    
    // Validaciones
    if (!name) {
        showError('formError', 'El nombre es requerido');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Agregar Producto';
        return;
    }
    
    if (productImages.length === 0) {
        showError('formError', 'Debes agregar al menos una imagen');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Agregar Producto';
        return;
    }
    
    if (price <= 0) {
        showError('formError', 'El precio debe ser mayor a 0');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Agregar Producto';
        return;
    }
    
    if (quantity < 0) {
        showError('formError', 'La cantidad no puede ser negativa');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Agregar Producto';
        return;
    }
    
    try {
        const { data, error } = await supabase
            .from('products')
            .insert([{
                name: name,
                description: description,
                price: price,
                quantity: quantity,
                images: productImages,
                status: 'available'
            }])
            .select();
        
        if (error) throw error;
        
        showSuccess('formSuccess', 'Producto agregado exitosamente');
        
        // Limpiar formulario
        document.getElementById('addProductForm').reset();
        productImages = [];
        updateImagePreview();
        
        // Recargar inventario
        loadInventory();
        
    } catch (error) {
        console.error('Error:', error);
        showError('formError', 'Error al agregar producto: ' + error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Agregar Producto';
    }
});

// ========== INVENTARIO ==========

// Cargar inventario
async function loadInventory() {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        
        allProducts = data || [];
        displayInventory();
    } catch (error) {
        console.error('Error cargando inventario:', error);
    }
}

// Mostrar inventario
function displayInventory() {
    const tbody = document.getElementById('inventoryTableBody');
    tbody.innerHTML = '';
    
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageProducts = allProducts.slice(startIndex, endIndex);
    
    if (pageProducts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No hay productos</td></tr>';
        updatePaginationControls();
        return;
    }
    
    pageProducts.forEach(product => {
        const row = createInventoryRow(product);
        tbody.appendChild(row);
    });
    
    updatePaginationControls();
}

// Crear fila de inventario
function createInventoryRow(product) {
    const row = document.createElement('tr');
    
    const images = product.images || [];
    const statusClass = product.status === 'sold' ? 'status-sold' : 'status-available';
    const statusText = product.status === 'sold' ? 'Vendido' : 'Disponible';
    
    row.innerHTML = `
        <td>
            ${createTableImageCarousel(images, `table-${product.id}`)}
        </td>
        <td>${escapeHtml(product.name)}</td>
        <td>${escapeHtml(product.description.substring(0, 50))}${product.description.length > 50 ? '...' : ''}</td>
        <td>$${parseFloat(product.price).toFixed(2)}</td>
        <td>${product.quantity}</td>
        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        <td>
            <div class="table-actions">
                <button class="action-btn btn-primary" onclick="editProduct(${product.id})">Editar</button>
                <button class="action-btn btn-danger" onclick="deleteProduct(${product.id})">Eliminar</button>
                ${product.status !== 'sold' ? `<button class="action-btn btn-success" onclick="markAsSold(${product.id})">Vendido</button>` : ''}
            </div>
        </td>
    `;
    
    return row;
}

// Crear carrusel de imágenes para tabla
function createTableImageCarousel(images, prefix) {
    if (images.length === 0) {
        return '<div style="width: 100px; height: 100px; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 0.8rem;">Sin imagen</div>';
    }
    
    if (images.length === 1) {
        return `<img src="${escapeHtml(images[0])}" alt="Producto" class="table-image" onclick="showInventoryImageModal(['${escapeHtml(images[0])}'], 0)" onerror="this.style.display='none'">`;
    }
    
    let html = '<div class="table-image-carousel">';
    html += `<img src="${escapeHtml(images[0])}" alt="Producto" class="table-image" onclick="showInventoryImageModal(${JSON.stringify(images)}, 0)" onerror="this.style.display='none'">`;
    html += `<div style="position: absolute; bottom: 5px; right: 5px; background: rgba(0,0,0,0.7); color: white; padding: 2px 5px; border-radius: 3px; font-size: 0.7rem;">+${images.length - 1}</div>`;
    html += '</div>';
    
    return html;
}

// Mostrar modal de imagen ampliada en inventario
function showInventoryImageModal(images, startIndex) {
    const modal = document.getElementById('inventoryImageModal');
    const carousel = document.getElementById('inventoryFullscreenCarousel');
    
    let currentIndex = startIndex || 0;
    
    function updateImage() {
        carousel.innerHTML = `
            <img src="${escapeHtml(images[currentIndex])}" alt="Imagen">
            ${images.length > 1 ? `
                <button class="carousel-nav prev" onclick="changeInventoryImage(-1)" style="position: absolute; top: 50%; left: 20px;">‹</button>
                <button class="carousel-nav next" onclick="changeInventoryImage(1)" style="position: absolute; top: 50%; right: 20px;">›</button>
                <div style="position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); color: white; background: rgba(0,0,0,0.7); padding: 5px 10px; border-radius: 5px;">
                    ${currentIndex + 1} / ${images.length}
                </div>
            ` : ''}
        `;
    }
    
    window.changeInventoryImage = (direction) => {
        currentIndex += direction;
        if (currentIndex < 0) currentIndex = images.length - 1;
        if (currentIndex >= images.length) currentIndex = 0;
        updateImage();
    };
    
    updateImage();
    modal.style.display = 'block';
}

// Cerrar modal de imagen de inventario
function closeInventoryImageModal() {
    document.getElementById('inventoryImageModal').style.display = 'none';
}

// Cerrar modales al hacer clic fuera
window.addEventListener('click', function(event) {
    const editModal = document.getElementById('editModal');
    const inventoryImageModal = document.getElementById('inventoryImageModal');
    
    if (event.target === editModal) {
        closeEditModal();
    }
    if (event.target === inventoryImageModal) {
        closeInventoryImageModal();
    }
});

// Cambiar página
function changePage(direction) {
    const totalPages = Math.ceil(allProducts.length / itemsPerPage);
    const newPage = currentPage + direction;
    
    if (newPage < 1 || newPage > totalPages) return;
    
    currentPage = newPage;
    displayInventory();
}

// Actualizar controles de paginación
function updatePaginationControls() {
    const totalPages = Math.ceil(allProducts.length / itemsPerPage);
    document.getElementById('pageInfo').textContent = `Página ${currentPage} de ${totalPages || 1}`;
    document.getElementById('prevPage').disabled = currentPage === 1;
    document.getElementById('nextPage').disabled = currentPage >= totalPages;
}

// Editar producto
async function editProduct(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;
    
    editingProductId = productId;
    editingProductImages = [...(product.images || [])];
    
    document.getElementById('editProductId').value = productId;
    document.getElementById('editProductName').value = product.name;
    document.getElementById('editProductDescription').value = product.description;
    document.getElementById('editProductPrice').value = product.price;
    document.getElementById('editProductQuantity').value = product.quantity;
    
    updateEditImagePreview();
    
    document.getElementById('editModal').style.display = 'block';
}

// Actualizar preview de imágenes en edición
function updateEditImagePreview() {
    const preview = document.getElementById('editImagePreview');
    preview.innerHTML = '';
    
    editingProductImages.forEach((img, index) => {
        const div = document.createElement('div');
        div.className = 'preview-image';
        div.innerHTML = `
            <img src="${img}" alt="Preview">
            <button type="button" class="remove-image" onclick="removeEditImage(${index})">×</button>
        `;
        preview.appendChild(div);
    });
}

// Agregar imagen URL en edición
function addEditImageUrl() {
    const urlInput = document.getElementById('editImageUrl');
    const url = urlInput.value.trim();
    
    if (!url) {
        showError('editError', 'Por favor ingresa una URL válida');
        return;
    }
    
    try {
        new URL(url);
    } catch (e) {
        showError('editError', 'URL inválida');
        return;
    }
    
    editingProductImages.push(url);
    urlInput.value = '';
    updateEditImagePreview();
    clearEditMessages();
}

// Remover imagen en edición
function removeEditImage(index) {
    editingProductImages.splice(index, 1);
    updateEditImagePreview();
}

// Cerrar modal de edición
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    editingProductId = null;
    editingProductImages = [];
    clearEditMessages();
}

// Manejar envío de edición
document.getElementById('editProductForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (!editingProductId) return;
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Guardando...';
    
    clearEditMessages();
    
    const name = document.getElementById('editProductName').value.trim();
    const description = document.getElementById('editProductDescription').value.trim();
    const price = parseFloat(document.getElementById('editProductPrice').value);
    const quantity = parseInt(document.getElementById('editProductQuantity').value);
    
    if (editingProductImages.length === 0) {
        showError('editError', 'Debes tener al menos una imagen');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Guardar Cambios';
        return;
    }
    
    try {
        const { error } = await supabase
            .from('products')
            .update({
                name: name,
                description: description,
                price: price,
                quantity: quantity,
                images: editingProductImages
            })
            .eq('id', editingProductId);
        
        if (error) throw error;
        
        showSuccess('editError', 'Producto actualizado exitosamente');
        
        setTimeout(() => {
            closeEditModal();
            loadInventory();
        }, 1000);
        
    } catch (error) {
        console.error('Error:', error);
        showError('editError', 'Error al actualizar producto: ' + error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Guardar Cambios';
    }
});

// Eliminar producto
async function deleteProduct(productId) {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) return;
    
    try {
        const { error } = await supabase
            .from('products')
            .delete()
            .eq('id', productId);
        
        if (error) throw error;
        
        loadInventory();
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar producto: ' + error.message);
    }
}

// Marcar como vendido
async function markAsSold(productId) {
    if (!confirm('¿Marcar este producto como vendido?')) return;
    
    try {
        const { error } = await supabase
            .from('products')
            .update({ status: 'sold' })
            .eq('id', productId);
        
        if (error) throw error;
        
        loadInventory();
    } catch (error) {
        console.error('Error:', error);
        alert('Error al marcar producto como vendido: ' + error.message);
    }
}

// ========== VENTAS ==========

// Cargar productos para venta
async function loadProductsForSale() {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('id, name, price')
            .eq('status', 'available')
            .order('name');
        
        if (error) throw error;
        
        const select = document.getElementById('saleProduct');
        select.innerHTML = '<option value="">Seleccionar producto</option>';
        
        (data || []).forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            option.textContent = `${product.name} - $${parseFloat(product.price).toFixed(2)}`;
            option.dataset.price = product.price;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error cargando productos:', error);
    }
}

// Cargar precio del producto seleccionado
function loadProductPrice() {
    const select = document.getElementById('saleProduct');
    const selectedOption = select.options[select.selectedIndex];
    const price = selectedOption.dataset.price;
    
    if (price) {
        document.getElementById('salePrice').value = parseFloat(price).toFixed(2);
    }
}

// Cargar historial de ventas
async function loadSalesHistory() {
    try {
        const { data, error } = await supabase
            .from('sales')
            .select(`
                *,
                products:product_id (name)
            `)
            .order('created_at', { ascending: false })
            .limit(50);
        
        if (error) throw error;
        
        const tbody = document.getElementById('salesTableBody');
        tbody.innerHTML = '';
        
        if (!data || data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No hay ventas registradas</td></tr>';
            return;
        }
        
        data.forEach(sale => {
            const row = document.createElement('tr');
            const productName = sale.products?.name || 'Producto eliminado';
            const total = parseFloat(sale.price) * sale.quantity;
            const date = new Date(sale.created_at).toLocaleString('es-ES');
            
            row.innerHTML = `
                <td>${date}</td>
                <td>${escapeHtml(productName)}</td>
                <td>${sale.quantity}</td>
                <td>$${parseFloat(sale.price).toFixed(2)}</td>
                <td>$${total.toFixed(2)}</td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error cargando ventas:', error);
    }
}

// Manejar envío de venta
document.getElementById('salesForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const saleBtn = document.getElementById('saleBtn');
    saleBtn.disabled = true;
    saleBtn.textContent = 'Registrando...';
    
    clearSaleMessages();
    
    const productId = parseInt(document.getElementById('saleProduct').value);
    const price = parseFloat(document.getElementById('salePrice').value);
    const quantity = parseInt(document.getElementById('saleQuantity').value);
    
    if (!productId) {
        showError('saleError', 'Selecciona un producto');
        saleBtn.disabled = false;
        saleBtn.textContent = 'Registrar Venta';
        return;
    }
    
    if (price <= 0) {
        showError('saleError', 'El precio debe ser mayor a 0');
        saleBtn.disabled = false;
        saleBtn.textContent = 'Registrar Venta';
        return;
    }
    
    if (quantity <= 0) {
        showError('saleError', 'La cantidad debe ser mayor a 0');
        saleBtn.disabled = false;
        saleBtn.textContent = 'Registrar Venta';
        return;
    }
    
    try {
        // Obtener producto para verificar cantidad disponible
        const { data: product, error: productError } = await supabase
            .from('products')
            .select('quantity')
            .eq('id', productId)
            .single();
        
        if (productError) throw productError;
        
        if (product.quantity < quantity) {
            showError('saleError', `Cantidad insuficiente. Disponible: ${product.quantity}`);
            saleBtn.disabled = false;
            saleBtn.textContent = 'Registrar Venta';
            return;
        }
        
        // Registrar venta
        const { error: saleError } = await supabase
            .from('sales')
            .insert([{
                product_id: productId,
                price: price,
                quantity: quantity
            }]);
        
        if (saleError) throw saleError;
        
        // Actualizar cantidad del producto
        const newQuantity = product.quantity - quantity;
        const { error: updateError } = await supabase
            .from('products')
            .update({ quantity: newQuantity })
            .eq('id', productId);
        
        if (updateError) throw updateError;
        
        showSuccess('saleSuccess', 'Venta registrada exitosamente');
        
        // Limpiar formulario
        document.getElementById('salesForm').reset();
        
        // Recargar datos
        loadProductsForSale();
        loadSalesHistory();
        loadInventory();
        
    } catch (error) {
        console.error('Error:', error);
        showError('saleError', 'Error al registrar venta: ' + error.message);
    } finally {
        saleBtn.disabled = false;
        saleBtn.textContent = 'Registrar Venta';
    }
});

// ========== UTILIDADES ==========

function showError(elementId, message) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.classList.add('show');
    element.style.display = 'block';
}

function showSuccess(elementId, message) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.classList.add('show');
    element.style.display = 'block';
}

function clearMessages() {
    document.getElementById('formError').classList.remove('show');
    document.getElementById('formSuccess').classList.remove('show');
}

function clearEditMessages() {
    document.getElementById('editError').classList.remove('show');
}

function clearSaleMessages() {
    document.getElementById('saleError').classList.remove('show');
    document.getElementById('saleSuccess').classList.remove('show');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

