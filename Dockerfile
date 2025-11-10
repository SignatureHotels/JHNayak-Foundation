# Stage 1: Unified Build with Lerna (UI)
FROM node:20.14.0-alpine AS build

# Build argument for NPM token
#ARG NPM_AUTH_TOKEN
#ENV NPM_TOKEN=$NPM_AUTH_TOKEN

WORKDIR /home/node/app/frontend

# Copy the entire project to the build context
COPY --chown=node:node . .

# Enable Corepack for Yarn and configure Yarn settings
RUN corepack enable
RUN yarn set version stable
RUN yarn set version 4.3.1
#RUN yarn config set npmAuthToken $NPM_AUTH_TOKEN
# After setting up environment variables and copying the project
RUN yarn config set 'npmRegistries["https://registry.npmjs.org/"].npmAuthToken' "$NPM_AUTH_TOKEN"

# Install dependencies for the specific workspace and add TypeScript
RUN yarn workspaces focus @fortifai-app/frontend --production 
RUN yarn add -D typescript

# Build the specific workspace
#RUN yarn workspace @fortifai-app/frontend build && yarn cache clean
#RUN yarn ui:build
RUN yarn ui:build
RUN pwd 
RUN ls -l /home/node/app/apps/frontend/dist
# Stage 2: Final Image with Nginx
FROM nginx:stable-alpine AS final

#RUN ls -l /home/node/app
#RUN ls -l /home/node/app/dist/apps/frontend

# Copy the built UI files to Nginx's HTML directory
#COPY --from=build --chown=nginx:nginx /home/node/app/ui/dist/ /usr/share/nginx/html
COPY --from=build /home/node/app/apps/frontend/dist/ /usr/share/nginx/html

# Copy custom Nginx configuration
#COPY ./scripts/config/nginx.conf /etc/nginx/conf.d/default.conf

# Copy environment script for runtime environment variables (if applicable)
#COPY ./scripts/env.sh /docker-entrypoint.d/env.sh

# Expose port for Nginx (UI)
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
