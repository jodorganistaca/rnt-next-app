# syntax=docker.io/docker/dockerfile:1

# Base Image (using a slim node image with Alpine)
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on package manager (pnpm in your case)
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app

# Enable corepack (to use pnpm without installing it globally)
RUN corepack enable

# Copy node_modules and source code
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Copy the .env file
COPY .env .env

# Build the Next.js application (typescript supported)
RUN pnpm build

# Production image, copy all the files and run the app
FROM base AS runner
WORKDIR /app

# Set environment variable for production
ENV NODE_ENV=production

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy only the necessary build files from the builder stage
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./standalone
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/package.json package.json

# Change ownership to non-root user
USER nextjs

# Expose port and define runtime variables
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Start the app using the standalone Next.js server
CMD ["node", "standalone/server.js"]
