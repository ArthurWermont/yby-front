FROM node:22-alpine AS build-stage
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN NODE_OPTIONS="--max-old-space-size=4096" npm run build
 
FROM nginx:1.22.1-alpine as prod-stage

RUN rm /etc/nginx/conf.d/default.conf

COPY --from=build-stage /app/build /usr/share/nginx/html
COPY --from=build-stage /app/location.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
