<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

# Laravel for Rust — User & Post CRUD Blog with AI generated Post Body

A full-stack learning demo built with **Laravel for Rust**, **Inertia v3**, **React**, **TypeScript**, and **Tailwind CSS v4**. SQLite is recommended for local development, while PostgreSQL is supported by the included configuration.

## Features

- **Authentication**: Register, log in (with rate limiting & remember me), log out, and guest/auth route protection (`src/http/handlers/auth.rs`).
- **Home & Dashboard**: Public home feed (`src/http/handlers/welcome.rs`) and authenticated user dashboard with post stats (`src/http/handlers/dashboard.rs`).
- **Post CRUD & Policies**: Create, read, search, edit, and delete posts (`src/http/handlers/posts.rs`) protected by `PostPolicy` (`src/models/post.rs`) so only owners can edit or delete their posts and drafts stay private.
- **Rich post editor**: Posts use the open-source MIT-licensed Tiptap editor with headings, emphasis, lists, links, tables, image/video embeds, local media attachments, Markdown input, and an HTML source view. Post bodies are stored as sanitized HTML and rendered as HTML in the reader view so formatting and media are preserved.
- **AI post body generator**: The editor can generate a Markdown blog draft from a topic or instruction and insert it at the current cursor. Provider adapters are isolated under `src/services/ai/`; switch providers with `AI_DRIVER=gemini` or `AI_DRIVER=openai` without changing editor or handler logic.
- **Post Comments**: Guests and signed-in users can view comments (with timestamps) on published posts; only authenticated users can add comments (`src/http/handlers/post_comments.rs`), with guests prompted to sign in or register and returned to the post. Comment deletion is protected by `CommentPolicy` (`src/models/comment.rs`).
- **Inertia + React Frontend**: Typed React pages under `resources/js/pages/` with shared layout (`resources/js/layouts/AppLayout.tsx`) and flash toast notifications.
- **Feature Tests**: HTTP integration tests in `tests/auth.rs`, `tests/posts.rs`, `tests/comments.rs`, and `tests/welcome.rs`.

## Quick Start

> For detailed Windows setup (C++ Build Tools, Git Bash `link.exe` notes, and database options), see [docs/installation.md](docs/installation.md).

1. **Install frontend dependencies**:
   ```bash
   npm install
   ```
2. **Create your environment file**:
   ```powershell
   Copy-Item .env.example .env
   ```
   For a simple local setup, edit `.env` and use SQLite:
   ```ini
   DB_CONNECTION=sqlite
   DATABASE_URL=sqlite://storage/app/database.sqlite?mode=rwc
   ```
   The `.env.example` file uses PostgreSQL by default. Keep those PostgreSQL values if you already have PostgreSQL running.
3. **Configure AI post generation** (optional):
   ```ini
   AI_DRIVER=gemini
   GEMINI_MODEL=gemini-2.5-flash
   GEMINI_API_KEY=your-gemini-api-key
   ```
   The editor also supports OpenAI. Set `AI_DRIVER=openai`, `OPENAI_MODEL`, and `OPENAI_API_KEY` to switch providers. See the complete [installation guide](docs/installation.md#ai-post-generation) for provider setup, security notes, and troubleshooting.
4. **Prepare the database & run migrations**:
   ```powershell
   New-Item -ItemType Directory -Force -Path storage\app
   cargo run -- migrate
   ```
   Create `storage/app` when using SQLite; PostgreSQL users can run the migration command directly. *(On macOS/Linux/Git Bash, use `mkdir -p storage/app`.)*
5. **Start the dev server** (Rust backend + Vite):
   ```bash
   npm run dev
   ```
6. **Open in browser**: `http://localhost:8000`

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
| `POST` | `/ai/posts/generate` | `ai::generate` | Authenticated |
| `POST` | `/posts/{post}/comments` | `post_comments::store` | Authenticated |
| `DELETE` | `/posts/{post}/comments/{comment}` | `post_comments::destroy` | Comment author / Post owner (`CommentPolicy`) |

## Project Structure

- `src/app.rs` — Application configuration, migrations, session auth, and middleware.
- `src/routes/web.rs` — Web routes and middleware groups.
- `src/models/` — `User`, `Post`, and `Comment` models, factories, and policies (`PostPolicy`, `CommentPolicy`).
- `src/http/handlers/` — `auth`, `dashboard`, `posts`, `post_comments`, and `welcome` handlers.
- `src/http/middleware/` — `HandleInertiaRequests` sharing `auth.user` and `status`.
- `database/migrations/` — Schema migrations (`users`, `sessions`, `cache`, `jobs`, `posts`, `comments`).
- `resources/js/` — Inertia React pages, layout, and TypeScript types.
- `tests/` — Feature tests (`auth.rs`, `posts.rs`, `comments.rs`, `welcome.rs`, `api.rs`).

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

## Post body format

The post composer in `resources/js/components/RichTextEditor.tsx` has Visual, Markdown, and HTML modes. Visual editing is powered by [Tiptap](https://tiptap.dev/), an open-source editor built on ProseMirror. Markdown and HTML source are converted to sanitized HTML before the form is submitted; the shared `resources/js/components/PostBody.tsx` renderer sanitizes and renders that HTML consistently on the home page, dashboard, article listing, and article detail page, including tables, links, images, videos, and YouTube embeds. Local image/video attachments are embedded as data URLs, so no separate upload service is required for this demo.

The AI generator reads its provider configuration on the server from `.env`. API keys are never sent to the browser. For the complete setup, provider switching instructions, request requirements, and troubleshooting, see [docs/installation.md](docs/installation.md#ai-post-generation).

## Screenshots

![Home](./resources/images/home.png)
![Dashboard](./resources/images/dashboard.png)
![Create](./resources/images/create.png)

## License

Laravel for Rust is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
