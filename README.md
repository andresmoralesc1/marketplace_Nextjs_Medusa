# Medusa Marketplace - Despliegue en VPS

## Estructura del Proyecto

```
medusa-marketplace/
├── docker-compose.yml      # Orquestación de servicios
├── Caddyfile              # Configuración reverse proxy + SSL
├── backend/
│   ├── medusa-config.js    # Configuración de Medusa v2
│   ├── Dockerfile         # Imagen personalizada (opcional)
│   └── src/               # Código personalizado del backend
└── README.md
```

---

## Fase 1: Preparación del VPS

### 1.1 Requisitos previos

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Docker y Docker Compose
curl -fsSL https://get.docker.com | sudo sh
sudo apt install docker-compose -y

# Verificar instalación
docker --version
docker-compose --version
```

### 1.2 Crear directorio del proyecto

```bash
# En tu VPS
mkdir -p ~/medusa-marketplace && cd ~/medusa-marketplace

# Descargar archivos (o clonar desde GitHub)
# git clone https://github.com/andresmoralesc1/medusa-marketplace.git .
```

---

## Fase 2: Configuración de Variables de Entorno

### 2.1 Crear archivo .env

```bash
# Variables obligatorias (cámbialas por valores seguros)
cat > .env << 'EOF'
# Database
DATABASE_URL=postgres://medusa:CHANGE_THIS_PASSWORD@postgres:5432/medusa_db

# Redis
REDIS_URL=redis://redis:6379

# Puerto
PORT=9000

# Entorno
NODE_ENV=production

# Secrets (MÍNIMO 32 caracteres)
COOKIES_SECRET=your_cookies_secret_here_min_32_chars_change_this
JWT_SECRET=your_jwt_secret_here_min_32_chars_change_this

# CORS - Tus dominios de Vercel
ADMIN_CORS=https://medusa-marketplace.vercel.app,https://admin.medusa-marketplace.vercel.app
STORE_CORS=https://medusa-marketplace.vercel.app,https://store.medusa-marketplace.vercel.app

# Dominio para cookies (opcional - dejar vacío si no aplica)
COOKIE_DOMAIN=

# S3 (opcional - para uploads)
S3_BUCKET=your-bucket
S3_REGION=us-east-1
S3_ACCESS_KEY=your-key
S3_SECRET_KEY=your-secret
S3_ENDPOINT= (para MinIO/DO Spaces - dejar vacío para AWS)
EOF
```

---

## Fase 3: Despliegue

### 3.1 Iniciar servicios

```bash
# En el directorio del proyecto
docker-compose up -d

# Verificar estado
docker-compose ps

# Ver logs
docker-compose logs -f medusa
```

### 3.2 Esperar a que Medusa esté listo

```bash
# Verificar health endpoint
curl http://localhost:9000/health

# Debe responder con {"status":"ok"}
```

### 3.3 Inicializar base de datos (primera vez)

```bash
# Ejecutar migraciones
docker-compose exec medusa medusa migrate

# Crear usuario admin
docker-compose exec medusa medusa user -e "admin@tudominio.com" -p "tu_password_seguro"
```

---

## Fase 4: Configuración de Caddy (SSL)

### 4.1 Editar Caddyfile

```bash
nano Caddyfile
```

Cambiar `api.tudominio.com` por tu dominio real:

```
(api.tudominio.com) {
    reverse_proxy medusa:9000
}
```

### 4.2 Reiniciar Caddy

```bash
docker-compose restart caddy

# Verificar certificados
docker-compose logs caddy | grep -i certificate
```

---

## Fase 5: Verificación

### 5.1 Probar API localmente

```bash
# Health check
curl https://tu-dominio.com/health

# Documentación Swagger (si está habilitada)
curl https://tu-dominio.com/store
```

### 5.2 Probar desde Vercel

Configurar en Vercel las variables de entorno:

```env
NEXT_PUBLIC_MEDUSA_API_URL=https://tu-dominio.com
NEXT_PUBLIC_ADMIN_API_KEY=tu-api-key
```

---

## Comandos Útiles

```bash
# Reiniciar todos los servicios
docker-compose restart

# Ver logs de un servicio específico
docker-compose logs -f medusa

# Ver logs de todos los servicios
docker-compose logs -f

# Detener todos los servicios
docker-compose down

# Detener y eliminar volúmenes (CUIDADO: elimina datos)
docker-compose down -v

# Recrear un servicio específico
docker-compose up -d medusa --force-recreate

# Ver uso de recursos
docker stats

# Ejecutar comandos dentro del contenedor
docker-compose exec medusa sh
```

---

## Troubleshooting

### Error: "ECONNREFUSED" en PostgreSQL

```bash
# Verificar que PostgreSQL está corriendo
docker-compose ps postgres

# Ver logs de PostgreSQL
docker-compose logs postgres

# Reiniciar PostgreSQL
docker-compose restart postgres
```

### Error: "Redis connection refused"

```bash
# Verificar que Redis está corriendo
docker-compose ps redis

# Ver logs de Redis
docker-compose logs redis

# Reiniciar Redis
docker-compose restart redis
```

### Error: CORS en navegador

Verificar que `ADMIN_CORS` y `STORE_CORS` incluyen el dominio exacto de Vercel.
No debe haber espacios extra ni protocolos incorrectos.

---

## Próximos Pasos

1. **Fase 2**: Configurar dominio y DNS
2. **Fase 3**: Desplegar Frontend Next.js
3. **Fase 4**: Integrar AI Chatbot
4. **Fase 5**: Configurar payment providers