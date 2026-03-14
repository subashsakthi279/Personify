# ---- Build Stage ----
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# ---- Production Stage ----
FROM node:20-alpine

LABEL maintainer="Subash Sakthi"
LABEL org.opencontainers.image.title="Personify Backend"
LABEL org.opencontainers.image.description="Node.js Express API for Personify blogging platform"

# Create non-root user
RUN addgroup -S personify && adduser -S personify -G personify

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src
COPY package.json .

USER personify

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:5000/api/health || exit 1

CMD ["node", "src/index.js"]
