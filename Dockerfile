# Use the same Node version as your Replit (v20)
FROM node:20-slim

# Create the app directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# CRITICAL: Do NOT use --only=production yet. 
# Replit often puts 'tsx' in devDependencies. 
# We need it installed to run your code!
RUN npm install

# Copy your source code
COPY . .

# Expose the port your app uses
EXPOSE 5000

# Use 'npx tsx' to match your 'dev' script behavior
# This handles the TypeScript translation on the fly just like Replit does.
CMD ["npx", "tsx", "server/index.ts"]