FROM node:20.19.0-alpine AS build


#ARG NPM_AUTH_TOKEN
#ENV NPM_TOKEN=$NPM_AUTH_TOKEN

WORKDIR /home/node/app

COPY --chown=node:node . .


RUN corepack enable
RUN yarn set version stable
RUN yarn set version 4.3.1
#RUN yarn config set npmAuthToken $NPM_AUTH_TOKEN

RUN yarn config set 'npmRegistries["https://registry.npmjs.org/"].npmAuthToken' "$NPM_AUTH_TOKEN"


RUN yarn workspaces focus @ef-workspace/frontend --production 
RUN yarn add -D typescript

ENV NODE_OPTIONS=--experimental-specifier-resolution=node

#RUN yarn workspace @fortifai-app/frontend build && yarn cache clean
#RUN yarn ui:build
RUN yarn ui:build
RUN pwd 
RUN ls -l /home/node/app/apps/frontend/dist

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

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
