# E-Commerce Backend

Spring Boot REST API for the E-Commerce Full-Stack Platform.

## Stack

- Java
- Spring Boot
- Spring Security
- JWT / JJWT
- Spring Data JPA
- Hibernate
- MySQL
- Maven
- Swagger / OpenAPI

## Modules

- Authentication
- Products
- Categories
- Cart
- Addresses
- Orders and checkout
- Payments
- Coupons
- Reviews
- Admin order management

## Configuration

Do not commit real credentials. Configure the application with environment variables:

```text
DB_URL=jdbc:mysql://localhost:3306/ecommerce_db
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
JWT_SECRET=your_long_random_secret
JWT_EXPIRATION=86400000
PORT=8080
```

The application uses environment-variable fallbacks for local development.

## Run

```powershell
.\mvnw.cmd spring-boot:run
```

Default server port: `8080`.

## Build and Test

```powershell
.\mvnw.cmd test-compile
.\mvnw.cmd test
```

The security layer includes JWT filter tests for valid, expired, malformed, and missing authorization tokens.

## Security

Spring Security protects authenticated resources and admin-only operations. Expired or malformed JWTs are handled at the security filter layer and protected unauthenticated requests receive HTTP 401 responses.
