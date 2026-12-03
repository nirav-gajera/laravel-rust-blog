<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

# Laravel for Rust — User & Post CRUD Demo

A full-stack learning demo built with **Laravel for Rust**, **Inertia v3**, **React**, **TypeScript**, **Tailwind CSS v4**, and **SQLite**.

## Features

- **Authentication**: Register, log in (with rate limiting & remember me), log out, and guest/auth route protection (`src/http/handlers/auth.rs`).
- **Home & Dashboard**: Public home feed (`src/http/handlers/welcome.rs`) and authenticated user dashboard with post stats (`src/http/handlers/dashboard.rs`).
- **Post CRUD & Policies**: Create, read, search, edit, and delete posts (`src/http/handlers/posts.rs`) protected by `PostPolicy` (`src/models/post.rs`) so only owners can edit or delete their posts and drafts stay private.
- **Inertia + React Frontend**: Typed React pages under `resources/js/pages/` with shared layout (`resources/js/layouts/AppLayout.tsx`) and flash toast notifications.
- **Feature Tests**: HTTP integration tests in `tests/auth.rs`, `tests/posts.rs`, and `tests/welcome.rs`.

## Quick Start

> For detailed Windows setup (C++ Build Tools, Git Bash `link.exe` notes, and database options), see [docs/installation.md](docs/installation.md).

1. **Install frontend dependencies**:
   ```bash
   npm install
   ```
2. **Prepare SQLite directory & run migrations**:
   ```powershell
   New-Item -ItemType Directory -Force -Path storage\app
   cargo run -- migrate
   ```
   *(On macOS/Linux/Git Bash, use `mkdir -p storage/app`.)*
3. **Start the dev server** (Rust backend + Vite):
   ```bash
   npm run dev
   ```
4. **Open in browser**: `http://localhost:8000`

## Routes

| Method | Path | Handler | Access |
| --- | --- | --- | --- |
| `GET` | `/` | `welcome::show` | Public |
| `GET` | `/posts` | `posts::index` | Public |
| `GET` | `/posts/{post}` | `posts::show` | Public (published) / Owner (draft) |
| `GET` / `POST` | `/login` | `auth::show_login` / `auth::login` | Guest only |
| `GET` / `POST` | `/register` | `auth::show_register` / `auth::register` | Guest only |
| `POST` | `/logout` | `auth::logout` | Authenticated |
| `GET` | `/dashboard` | `dashboard::show` | Authenticated |
| `GET` / `POST` | `/posts/create`, `/posts` | `posts::create`, `posts::store` | Authenticated |
| `GET` / `PUT` / `DELETE` | `/posts/{post}/edit`, `/posts/{post}` | `posts::edit`, `posts::update`, `posts::destroy` | Owner (`PostPolicy`) |

## Project Structure

- `src/app.rs` — Application configuration, migrations, session auth, and middleware.
- `src/routes/web.rs` — Web routes and middleware groups.
- `src/models/` — `User` and `Post` models, factories, and `PostPolicy`.
- `src/http/handlers/` — `auth`, `dashboard`, `posts`, and `welcome` handlers.
- `src/http/middleware/` — `HandleInertiaRequests` sharing `auth.user` and `status`.
- `database/migrations/` — Schema migrations (`users`, `sessions`, `cache`, `jobs`, `posts`).
- `resources/js/` — Inertia React pages, layout, and TypeScript types.
- `tests/` — Feature tests (`auth.rs`, `posts.rs`, `welcome.rs`, `api.rs`).

## Useful Commands

```bash
cargo run -- migrate     # Run database migrations
cargo test               # Run feature tests (stop npm run dev first on Windows)
cargo clippy --all-targets
npm run dev              # Start Rust server + Vite dev server
npm run types:check      # TypeScript typecheck
npm run check:fix        # Format and lint frontend
npm run build            # Build production assets
```

## Screenshots

![Home](./resources/images/home.png)
![Dashboard](./resources/images/dashboard.png)

## License

Laravel for Rust is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
