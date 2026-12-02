# Ochre & Ash API. Build context: the server/ directory.
FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
# SQLite file + uploaded images live on a mounted persistent volume (/data).
ENV DATABASE_URL=file:/data/ochre_ash.db \
    UPLOADS_DIR=/data/uploads \
    PORT=5000
EXPOSE 5000
CMD ["npm", "run", "start:prod"]
