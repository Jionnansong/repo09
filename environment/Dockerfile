# ==========================================
# Stage 1: Compile Vue 3 Frontend
# ==========================================
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

# Install dependencies based on lockfile for speed and reproducibility
COPY repo/frontend/package*.json ./
RUN npm config set registry https://registry.npmmirror.com
RUN npm ci

# Copy source and build
COPY repo/frontend/ ./
RUN npm run build

# ==========================================
# Stage 2: Serve Backend & Built Frontend
# ==========================================
FROM node:20-alpine
WORKDIR /app

# Environment configuration
ENV PORT=8209
ENV NODE_ENV=production

# Install backend production dependencies
COPY repo/backend/package*.json ./backend/
WORKDIR /app/backend
RUN npm config set registry https://registry.npmmirror.com
RUN npm ci --only=production

# Copy backend source files
COPY repo/backend/src ./src

# Copy built frontend assets from Stage 1 into backend public folder
COPY --from=frontend-builder /app/frontend/dist ./public

# Expose port
EXPOSE 8209

# Start application
CMD ["node", "src/app.js"]
