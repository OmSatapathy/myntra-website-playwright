# Playwright image version must match @playwright/test in package.json
FROM mcr.microsoft.com/playwright:v1.66.1-noble

WORKDIR /app

# install deps first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci

# real Chrome (the config uses channel 'chrome')
RUN npx playwright install chrome

COPY . .

ENV CI=true
# override at run time:  docker compose run --rm -e WORKERS=2 tests
ENV WORKERS=4

CMD ["npx", "playwright", "test"]
