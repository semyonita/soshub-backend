# SOSHub backend

SOSHub API for miniapp and admin dashboard

## Table of Contents

- [Installation](#installation)
- [Running the App](#running-the-app)
- [Project Structure](#project-structure)
- [Scripts](#scripts)
- [Configuration](#configuration)

## Installation

```bash
$ yarn
```

## Running the App

```bash
# development
$ npm run start:dev

# watch mode
$ npm run start:debug

# production mode
$ npm run start:prod
```

## Project Structure

```
src/
├── app.module.ts
├── main.ts
├── auth/
│   ├── auth.controller.ts
│   ├── auth.module.ts
│   └── auth.service.ts
├── common/
│   ├── some-common-things
├── user/
│   ├── user.controller.ts
│   ├── user.entity.ts
│   ├── user.module.ts
│   ├── user.service.ts
│   └── user.dto.ts
└── ...
```


## Scripts

- `start`: Starts the application.
- `start:dev`: Starts the application in development mode with live reloading.
- `start:debug`: Starts the application in debug mode.
- `start:prod`: Starts the application in production mode.
- `test`: Runs the tests.
- `lint`: Runs the linter

## Configuration

Set up local environment config using .env.example as a reference