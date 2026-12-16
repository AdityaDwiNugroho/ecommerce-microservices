# E-Commerce Microservices (NestJS)

Implementasi dua microservices independen menggunakan NestJS untuk sistem e-commerce sederhana (Modul Praktikum Backend Development Pertemuan ke-8):

1. **User Service** (`user-service`, Port `3001`) — Manajemen user, login simulasi, validasi DTO, `TransformInterceptor`, `LoggingInterceptor`, `RolesGuard`, dan `UserNotFoundException`.
2. **Product Service** (`product-service`, Port `3002`) — CRUD produk, filter query (`category`, `minPrice`), validasi DTO, `TransformInterceptor`, `LoggingInterceptor`, `RolesGuard`, `ProductNotFoundException`, serta validasi user ke User Service melalui HTTP.

## Menjalankan Service

### User Service (Port 3001)
```bash
cd user-service
npm install
npm run start:dev
```

### Product Service (Port 3002)
```bash
cd product-service
npm install
npm run start:dev
```
