FROM node:20-alpine

WORKDIR /app

# Install git for version information
RUN apk add --no-cache git

COPY package.json package-lock.json nest-cli.json tsconfig.build.json tsconfig.json ecosystem.config.js ./

RUN yarn install --frozen-lockfile
RUN yarn global add pm2

COPY . .

# Set version information during build
ARG APP_VERSION
ARG APP_BUILD_TIME
ENV APP_VERSION=${APP_VERSION}
ENV APP_BUILD_TIME=${APP_BUILD_TIME}

# Store version information in a JSON file for runtime access
RUN echo "{\"version\":\"${APP_VERSION}\",\"buildTime\":\"${APP_BUILD_TIME}\"}" > /app/version.json

RUN yarn build

EXPOSE 3040

CMD ["pm2-runtime", "ecosystem.config.js"]