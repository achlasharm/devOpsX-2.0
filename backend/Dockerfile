# --- Build Stage ---
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./

# Install all dependencies (needed for any building/transpiling if applicable)
RUN npm ci

COPY . .

# --- Production Stage ---
FROM node:20-alpine

# Set production environment
ENV NODE_ENV=production

WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install production dependencies only and clear npm cache
RUN npm ci --only=production && npm cache clean --force

# Copy app code from builder stage
COPY --from=builder /usr/src/app/src ./src

# Create a non-root group and user to run the app
# The Node alpine image already contains a default 'node' user with UID/GID 1000
# Ensure proper ownership of the app directory
RUN chown -R node:node /usr/src/app

# Switch to the non-root user
USER node

# Expose port
EXPOSE 5000

# Docker-level health checks (crucial for container runtimes)
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "const http = require('http'); http.get('http://localhost:5000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1); }).on('error', () => process.exit(1));"

# Launch app
CMD ["node", "src/server.js"]
