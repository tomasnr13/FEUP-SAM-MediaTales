FROM node:14-alpine

WORKDIR /app

COPY . /app

# COPY package*.json ./

RUN npm install

EXPOSE 3000

CMD ["npm", "start"]