# Stage 1: Build React application
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build


# Stage 2: Nginx
FROM nginx:stable-alpine

# Update Alpine packages
RUN apk update && apk upgrade --no-cache

COPY --from=builder /app/dist /usr/share/nginx/html

# Run Nginx as non-root
USER 1001

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]