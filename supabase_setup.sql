-- Script SQL para crear las tablas en Supabase
-- Ejecuta este script en el SQL Editor de Supabase

-- Tabla de productos
CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    images TEXT[] DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de ventas
CREATE TABLE IF NOT EXISTS sales (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE SET NULL,
    price DECIMAL(10, 2) NOT NULL,
    quantity INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sales_product_id ON sales(product_id);
CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at DESC);

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para actualizar updated_at en products
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Habilitar Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Políticas para products
-- Permitir lectura pública de productos disponibles
CREATE POLICY "Public can view available products" ON products
    FOR SELECT USING (status = 'available');

-- Permitir todas las operaciones para usuarios anónimos (usando la clave anon)
-- Esto permite que la aplicación funcione sin autenticación de Supabase
-- El login se maneja en el frontend con sessionStorage
-- IMPORTANTE: Si ya existe la política, elimínala primero con: DROP POLICY IF EXISTS "Allow all operations for anon" ON products;
CREATE POLICY "Allow all operations for anon products" ON products
    FOR ALL USING (true) WITH CHECK (true);

-- Políticas para sales
CREATE POLICY "Allow all operations for anon sales" ON sales
    FOR ALL USING (true) WITH CHECK (true);

-- Nota: Para producción con mayor seguridad, deberías:
-- 1. Configurar autenticación real de Supabase
-- 2. Crear políticas RLS más estrictas basadas en roles de usuario
-- 3. Usar Service Role Key solo en el backend, nunca en el frontend
-- 4. Si tienes problemas con las políticas, puedes deshabilitar RLS temporalmente:
--    ALTER TABLE products DISABLE ROW LEVEL SECURITY;
--    ALTER TABLE sales DISABLE ROW LEVEL SECURITY;

