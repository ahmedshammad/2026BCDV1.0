FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Create necessary directories
RUN mkdir -p storage data deployments

EXPOSE 3001

CMD ["npm", "start"]