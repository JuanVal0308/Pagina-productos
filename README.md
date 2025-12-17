# Página Web de Venta de Productos

Sistema completo de catálogo de productos con panel de administración integrado con Supabase.

## Características

### Página Pública (Catálogo)
- Visualización de productos en grid (4 columnas)
- Carrusel de imágenes para cada producto
- Vista detallada al hacer clic
- Botón de compra que redirige a WhatsApp con mensaje automático

### Panel de Administración
- **Login seguro**: Usuario `Admin` / Contraseña `93393893Maxito`
- **Agregar Productos**: 
  - Subir imágenes por URL o archivo
  - Descripción, precio y cantidad
  - Carrusel de imágenes
- **Inventario**:
  - Tabla paginada (10 productos por página)
  - Carrusel de imágenes con vista ampliada
  - Acciones: Editar, Eliminar, Marcar como vendido
- **Ventas**:
  - Registrar ventas de productos
  - Precio por defecto del producto
  - Historial de ventas
  - Actualización automática de inventario

## Instalación

1. **Configurar Supabase**:
   - Abre tu proyecto en Supabase
   - Ve a SQL Editor
   - Copia y ejecuta el contenido del archivo `supabase_setup.sql`

2. **Configurar WhatsApp**:
   - Abre el archivo `public.js`
   - Busca la línea: `const WHATSAPP_NUMBER = 'TU_NUMERO_WHATSAPP';`
   - Reemplaza `TU_NUMERO_WHATSAPP` con tu número (formato: código país + número, sin + ni espacios)
   - Ejemplo: Si tu número es +52 1234567890, escribe: `521234567890`

3. **Abrir la página**:
   - Abre `index.html` en tu navegador
   - O sirve los archivos con un servidor web local

## Estructura de Archivos

```
├── index.html          # Página pública del catálogo
├── login.html          # Página de login
├── admin.html          # Panel de administración
├── styles.css          # Estilos CSS
├── config.js           # Configuración de Supabase
├── public.js           # Lógica de la página pública
├── login.js            # Lógica de login
├── admin.js            # Lógica del panel de administración
├── supabase_setup.sql  # Script SQL para crear tablas
└── README.md           # Este archivo
```

## Uso

### Para Clientes
1. Visita la página principal
2. Navega por los productos
3. Haz clic en un producto para ver detalles
4. Presiona "Comprar" para contactar por WhatsApp

### Para Administradores
1. Haz clic en "Admin" en la página principal
2. Inicia sesión con las credenciales
3. Usa las pestañas para:
   - Agregar nuevos productos
   - Ver y gestionar inventario
   - Registrar ventas

## Colores Utilizados
- Azul: #0066cc (principal)
- Negro: #000000
- Blanco: #ffffff
- Rojo: #cc0000 (eliminar/peligro)
- Verde: #00cc00 (comprar/éxito)

## Seguridad

- Los botones se deshabilitan durante las operaciones para evitar múltiples clics
- Validación de formularios en cliente
- Autenticación de sesión en el panel de administración
- Escape de HTML para prevenir XSS

## Notas

- Las imágenes pueden ser URLs o archivos locales (convertidos a base64)
- El sistema actualiza automáticamente el inventario al registrar ventas
- Los productos marcados como "vendidos" no aparecen en el catálogo público
- La paginación muestra 10 productos por página en el inventario

## Soporte

Si encuentras algún problema, verifica:
1. Que el script SQL se haya ejecutado correctamente en Supabase
2. Que las credenciales de Supabase estén correctas en `config.js`
3. Que el número de WhatsApp esté configurado en `public.js`
4. Que tu navegador tenga JavaScript habilitado

