# Electric Charging Stations API

A RESTful API built with Node.js and TypeScript that provides information about electric charging stations. The API retrieves data from a SQLite database and implements server-side caching to improve performance.

## Features

- 🚀 RESTful API with TypeScript
- 💾 SQLite database with Prisma ORM
- ⚡ Server-side caching for improved performance
- 🔌 Dependency Injection (DI) with TSyringe
- 📚 Swagger/OpenAPI documentation
- ✅ Request validation with Zod
- 🛡️ Security middleware (Helmet, CORS)
- 📊 Logging with Morgan
- 🐳 Docker and Docker Compose support

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: SQLite with Prisma ORM
- **Caching**: node-cache
- **Dependency Injection**: TSyringe
- **Validation**: Zod
- **Documentation**: Swagger/OpenAPI

## Prerequisites

Before you begin, ensure you have the following installed:

- Node.js (v18 or higher)
- npm (v9 or higher)
- TypeScript

**For Docker deployment:**
- Docker (v20 or higher)
- Docker Compose (v2 or higher)

## Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/mmakhonysharksw/technicalInterview.node.git
   cd technicalInterview.node
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory (optional, defaults are provided):
   ```env
   PORT=3000
   NODE_ENV=development
   CACHE_TTL=300
   DATABASE_URL="file:./dev.db"
   ```

4. **Set up the database**
   
   Generate Prisma client and run migrations:
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

5. **Seed the database (optional)**
   
   Populate the database with sample data:
   ```bash
   npx prisma db seed
   ```

## Running the Application

### Development Mode

Run the application in development mode with hot-reload:
```bash
npm run dev
```

The server will start on `http://localhost:3000` (or the port specified in your `.env` file).

### Production Build

Build the TypeScript code:
```bash
npm run build
```

Start the production server:
```bash
npm start
```

### Other Commands

- **Lint code**: `npm run lint`
- **Format code**: `npm run format`

## Docker Deployment

The project includes Docker and Docker Compose configuration for easy deployment.

### Prerequisites

- Docker installed and running
- Docker Compose installed

### Quick Start with Docker

1. **Build and start the container**
   ```bash
   docker-compose up --build
   ```

2. **Run in detached mode (background)**
   ```bash
   docker-compose up -d --build
   ```

3. **View logs**
   ```bash
   docker-compose logs -f
   ```

4. **Stop the container**
   ```bash
   docker-compose down
   ```

The API will be available at `http://localhost:3000` once the container is running.

### Docker Commands

- **Build only**: `docker-compose build`
- **Start**: `docker-compose up`
- **Stop**: `docker-compose down`
- **Restart**: `docker-compose restart`
- **View logs**: `docker-compose logs -f api`

### Docker Setup Details

The Docker setup includes:
- **Dockerfile**: Multi-stage build that compiles TypeScript and sets up the application
- **docker-compose.yml**: Service configuration with environment variables and port mapping
- **docker-entrypoint.sh**: Startup script that runs Prisma migrations before starting the app

The database file (`dev.db`) is mounted as a volume to persist data between container restarts.

### Environment Variables in Docker

Environment variables can be set in `docker-compose.yml` or via a `.env` file:
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode (default: production)
- `DATABASE_URL`: SQLite database path (default: file:./dev.db)
- `CACHE_TTL`: Cache time-to-live in seconds (default: 300)

## API Endpoints

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### 1. Get All Stations
Returns a list of all charging stations.

```http
GET /api/stations
```

**Response**: Array of station objects

#### 2. Get Station by ID
Returns detailed information about a specific charging station.

```http
GET /api/stations/{id}
```

**Parameters**:
- `id` (path parameter): Station UUID

**Response**: Station object with detailed information

#### 3. Get Nearby Stations
Returns stations within a specified radius from given coordinates.

```http
GET /api/stations/nearby?lat={latitude}&lng={longitude}&radius={radius}
```

**Query Parameters**:
- `lat` (required): Latitude coordinate
- `lng` (required): Longitude coordinate
- `radius` (required): Radius in kilometers

**Response**: Array of nearby station objects

### API Documentation

Swagger documentation is available at:
```
http://localhost:3000/api-docs
```

The OpenAPI JSON specification is available at:
```
http://localhost:3000/api-docs/json
```

## Project Structure

```
technicalInterview.node/
├── src/                    # Source TypeScript files
│   ├── app.ts             # Express app configuration
│   ├── index.ts           # Application entry point
│   ├── config/           # Configuration files
│   ├── controllers/      # Request handlers
│   ├── middlewares/      # Express middlewares
│   ├── routes/           # Route definitions
│   ├── service/          # Business logic
│   ├── repository/       # Data access layer
│   ├── di/               # Dependency injection container
│   ├── validation/       # Zod schemas
│   ├── cache/            # Caching utilities
│   └── swagger/          # API documentation
├── prisma/               # Prisma schema and migrations
│   ├── schema.prisma     # Database schema
│   ├── seed.ts          # Database seeding script
│   └── migrations/      # Database migrations
├── dist/                # Compiled JavaScript (generated)
├── generated/           # Generated Prisma client
├── Dockerfile           # Docker image configuration
├── docker-compose.yml   # Docker Compose service definition
├── docker-entrypoint.sh # Container startup script
├── .dockerignore        # Docker build exclusions
└── package.json         # Project dependencies and scripts
```

## Database Schema

The application uses the following main models:

- **Station**: Charging station information (location, status, power, etc.)
- **ManagerOrganization**: Organizations managing stations
- **PowerCategory**: Power category classifications

## Architecture

The application follows a layered architecture with dependency injection:

### Dependency Injection

The project uses **TSyringe** for dependency injection, providing:
- **Loose coupling**: Components depend on abstractions rather than concrete implementations
- **Testability**: Easy to mock dependencies for unit testing
- **Maintainability**: Centralized dependency management

#### DI Implementation

- **Container**: Located in `src/di/container.ts`, exports the TSyringe container and a type-safe `resolve` helper
- **Decorators**: 
  - `@injectable()`: Marks classes for DI (Controllers, Services, Repositories)
  - `@singleton()`: Marks classes as singletons (CacheService)
  - `@inject()`: Injects dependencies via constructor parameters
- **Dependency Chain**: 
  - Controllers → Services → Repositories
  - Services also depend on CacheService for caching operations
- **Resolution**: Dependencies are resolved from the container in routes and middlewares

#### Example Usage

```typescript
// Service with injected dependencies
@injectable()
export class StationService {
  constructor(
    @inject(StationsRepository) private stationRepository: StationsRepository,
    @inject(CacheService) private cacheService: CacheService,
  ) {}
}

// Resolving from container in routes
const stationsController = container.resolve(StationsController);
```

## Caching

The API implements server-side caching to improve performance:
- Cache TTL is configurable via `CACHE_TTL` environment variable (default: 300 seconds)
- Individual station lookups are cached
- Nearby station queries are cached
- CacheService is managed as a singleton through the DI container

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `NODE_ENV` | Environment mode | `development` |
| `CACHE_TTL` | Cache time-to-live in seconds | `300` |
| `DATABASE_URL` | SQLite database file path | `file:./dev.db` |

## Contributing

1. Fork the project
2. Create a branch with your name
3. Solve the exercises
4. Commit your changes
5. Push to your branch
6. Share your repository

## License

ISC

## Author

Mykola Makhonin
