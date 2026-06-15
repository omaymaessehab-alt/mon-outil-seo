FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

RUN apk add --no-cache python3 py3-pip py3-requests py3-beautifulsoup4
RUN pip3 install python-dateutil lxml anthropic --break-system-packages 2>/dev/null || \
    pip3 install python-dateutil lxml anthropic

EXPOSE 3001
CMD ["node", "server.js"]
