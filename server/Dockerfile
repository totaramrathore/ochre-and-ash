# Ochre & Ash API. Build context: the server/ directory.
FROM node:22-slim

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

# Render Free has an ephemeral filesystem. Packaged gallery images are
# restored by bootstrap into this writable directory at startup.
ENV UPLOADS_DIR=/tmp/uploads \
    PORT=5000

EXPOSE 5000
CMD ["npm", "run", "start:prod"]
