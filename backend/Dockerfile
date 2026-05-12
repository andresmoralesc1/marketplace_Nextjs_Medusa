# Medusa Marketplace - Production Dockerfile
FROM medusajs/medusa:latest

# Directorio de trabajo
WORKDIR /app

# Copiar configuración personalizada
COPY medusa-config.js ./

# Copiar código personalizado (si existe)
COPY src/ ./src/

# Puerto exposé
EXPOSE 9000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=5 \
  CMD wget -q --spider http://localhost:9000/health || exit 1

# Start
CMD ["node", "server.js"]