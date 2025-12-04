# Contributing to NestJS RAD Boilerplate

First off, thank you for considering contributing to this project! 🎉

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce**
- **Expected vs actual behavior**
- **Environment details** (Node version, OS, etc.)
- **Code samples** if applicable

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Clear use case**
- **Expected behavior**
- **Why this enhancement would be useful**
- **Possible implementation** (optional)

### Pull Requests

1. **Fork the repo** and create your branch from `main`
2. **Follow the coding style**
   - Use TypeScript strict mode
   - No `any` types
   - Follow ESLint and Prettier rules
3. **Add tests** if applicable
4. **Update documentation** if needed
5. **Write clear commit messages**
   - Use conventional commits format
   - Example: `feat: add user profile endpoint`

## Development Setup

```bash
# Clone your fork
git clone https://github.com/your-username/nestjs-rad-boilerplate.git

# Install dependencies
npm install

# Setup environment
cp .env.example .env

# Start database
docker-compose up -d postgres

# Run migrations
npm run prisma:migrate

# Start development server
npm run start:dev
```

## Coding Standards

### TypeScript
- Use strict mode
- Avoid `any` types
- Prefer interfaces for object shapes
- Use async/await over promises

### Naming Conventions
- **Files**: kebab-case (e.g., `user.controller.ts`)
- **Classes**: PascalCase (e.g., `UserController`)
- **Functions/Variables**: camelCase (e.g., `findUser`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `JWT_SECRET`)

### Module Structure
```
module-name/
├── dto/
│   ├── create-module.dto.ts
│   ├── update-module.dto.ts
│   └── module-response.dto.ts
├── module.controller.ts
├── module.service.ts
└── module.module.ts
```

### Documentation
- Add JSDoc comments for classes and public methods
- Include Swagger decorators for API endpoints
- Update README.md for significant changes

### Testing
- Write unit tests for services
- Write e2e tests for critical flows
- Aim for >80% coverage on new code

```bash
# Run tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

## Commit Message Format

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(auth): add email verification
fix(user): resolve duplicate email error
docs: update API documentation
```

## Code Review Process

1. Maintainers will review your PR
2. Address any requested changes
3. Once approved, your PR will be merged
4. Your contribution will be credited in releases

## Questions?

Feel free to open a discussion or reach out to maintainers.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

