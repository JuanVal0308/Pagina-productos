// Configuración de Supabase
const SUPABASE_URL = 'https://jrmsoigfsyljqeenfhub.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpybXNvaWdmc3lsanFlZW5maHViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU5OTA3OTAsImV4cCI6MjA4MTU2Njc5MH0.Ohegp4OS2Jsqw4j5W9mplrjx2_CKkrcJlPxgkLQ-m0k';

// Inicializar cliente de Supabase
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

