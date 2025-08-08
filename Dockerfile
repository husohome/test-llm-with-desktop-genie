# Multi-stage build for Desktop Genie

# Stage 1: Build the Electron app
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application files
COPY . .

# Stage 2: Runtime with X11 support for GUI
FROM node:18-slim

# Install required packages for Electron and X11
RUN apt-get update && apt-get install -y \
    libgtk-3-0 \
    libx11-xcb1 \
    libxcomposite1 \
    libxcursor1 \
    libxdamage1 \
    libxi6 \
    libxtst6 \
    libnss3 \
    libxrandr2 \
    libasound2 \
    libpangocairo-1.0-0 \
    libatk1.0-0 \
    libcairo-gobject2 \
    libgtk-3-0 \
    libgdk-pixbuf2.0-0 \
    libxss1 \
    fonts-liberation \
    libappindicator3-1 \
    libu2f-udev \
    libvulkan1 \
    libgbm1 \
    xdg-utils \
    xvfb \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy from builder
COPY --from=builder /app .

# Create a non-root user
RUN groupadd -r genie && useradd -r -g genie -G audio,video genie \
    && chown -R genie:genie /app

USER genie

# Environment variables for display
ENV DISPLAY=:99
ENV ELECTRON_DISABLE_SANDBOX=1

EXPOSE 3001

# Start with Xvfb for headless display
CMD xvfb-run -a --server-args="-screen 0 1280x720x24" npm start