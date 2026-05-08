# Gunakan image Node.js versi 18 yang ringan (Alpine)
FROM node:18-alpine

# Tentukan direktori kerja di dalam container
WORKDIR /app

# Salin package.json dan package-lock.json terlebih dahulu
COPY package*.json ./

# Install semua dependensi aplikasi
RUN npm install

# Salin seluruh kode aplikasi ke dalam container
COPY . .

# Ekspos port yang digunakan oleh aplikasi (sesuai app.js)
EXPOSE 3000

# Perintah untuk menjalankan aplikasi
CMD ["npm", "start"]