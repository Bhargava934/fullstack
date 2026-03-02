# Use official Node.js image
FROM node:18-slim

# Create app directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy app source
COPY . .

# Delete local .env to ensure environment variables are used from cloud provider
RUN rm -f .env

# Expose the port (Render/Heroku/Railway will provide PORT env var)
EXPOSE 3000

# Start command
CMD ["node", "server/app.js"]
