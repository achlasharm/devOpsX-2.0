# --- Build Stage ---
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./

# Install dependencies (ignoring scripts)
RUN npm ci

COPY . .

# Build application
RUN npm run build

# --- Production Stage ---
FROM nginx:1.25-alpine

# Copy built React files
COPY --from=builder /usr/src/app/build /usr/share/nginx/html

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Support running as a non-root user (security hardening)
# Adjust directories ownership and permissions so the 'nginx' user can write/read
RUN touch /var/run/nginx.pid && \
    chown -R nginx:nginx /var/run/nginx.pid /usr/share/nginx/html /var/cache/nginx /var/log/nginx /etc/nginx

# Switch to the non-root 'nginx' user
USER nginx

# Expose port (Nginx is listening on 8080 as defined in nginx.conf)
EXPOSE 8080

# Health check command
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
