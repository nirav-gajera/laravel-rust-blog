# Installation & Setup Guide

This guide is the complete setup reference for the **Laravel for Rust Demo** (User & Post CRUD with Inertia + React + TypeScript + Tailwind), including database selection, AI post generation, Windows-specific setup, testing, and troubleshooting.

---

## 1. Prerequisites

Install these tools before cloning or building the project:

1. **Rust toolchain** (via [rustup](https://rustup.rs/)):
   - On Windows, use the `stable-x86_64-pc-windows-msvc` target (default with `rustup`).
2. **C++ Build Tools (Windows only)**:
   - Required by Rust crates with native code (such as `ring`) and the `link.exe` linker.
   - Install **Visual Studio Build Tools** with the **Desktop development with C++** workload:
     ```powershell
     winget install Microsoft.VisualStudio.2022.BuildTools --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
     ```
   - Restart your terminal after installation.
3. **Node.js** (`^22.18.0 || ^24.11.0 || >=26.0.0`, see `package.json`):
   - Includes `npm` for managing frontend packages and running Vite.
4. **Database**:
   - **SQLite** is recommended for local development and requires no separate server.
   - **PostgreSQL** is supported and is the database configured by `.env.example`.
   - MySQL/MariaDB requires adding the matching Laravel for Rust database feature before building, subject to the compatibility note in the database section.

---

## 2. Install Dependencies

1. **Clone the repository** and enter the project folder:
   ```bash
   git clone https://github.com/nirav-gajera/laravel-rust-blog.git
   cd laravel-rust-blog
   ```
2. **Install frontend dependencies**:
   ```bash
   npm install
   ```
3. **Verify environment file**:
   - Copy the example file to `.env`:
     - **PowerShell:** `Copy-Item .env.example .env`
     - **Git Bash / macOS / Linux:** `cp .env.example .env`
   - `.env.example` uses PostgreSQL. For local development without an external database server, change `.env` to **SQLite**:
     ```ini
     APP_URL=http://localhost:8000
     DB_CONNECTION=sqlite
     DATABASE_URL=sqlite://storage/app/database.sqlite?mode=rwc
     ```
   - If you keep PostgreSQL, make sure the server and database named in `DATABASE_URL` are available before running migrations.
   - Never commit `.env` or expose an AI API key in frontend variables such as `VITE_*`; AI requests are made by the server.

### AI Post Generation

The post editor includes a **Generate with AI** action. Configure one supported provider in the root `.env` file:

#### Gemini (default)

```ini
AI_DRIVER=gemini
GEMINI_MODEL=gemini-2.5-flash
GEMINI_API_KEY=your-gemini-api-key
```

#### OpenAI (optional)

To switch providers, change only `AI_DRIVER` and provide the OpenAI settings:

```ini
AI_DRIVER=openai
OPENAI_MODEL=gpt-4o-mini
OPENAI_API_KEY=your-openai-api-key
```

The provider adapter, model, and API key are selected on the server. The API key is never sent to the browser. Do not use `GOOGLE_API_KEY`; this application reads `GEMINI_API_KEY` for Gemini.

After changing `.env`, restart the development server so the new configuration is loaded:

```bash
npm run dev
```

In the post editor, open the AI panel, enter at least three characters describing the topic or instructions, and select **Generate with AI**. The generated Markdown is converted to sanitized rich text and inserted into the Tiptap editor. The feature requires an authenticated user and an available provider API key.

If generation fails, check that the provider name is exactly `gemini` or `openai`, the matching model and API key are present, and the development server was restarted after editing `.env`. The browser request is protected by authentication and CSRF/XSRF validation.

---

## 3. Database Setup & Migrations

### Default: SQLite (Recommended for Beginners)

SQLite stores the database in `storage/app/database.sqlite` and works out of the box.

1. Make sure the `storage/app` directory exists:
   - **PowerShell:**
     ```powershell
     New-Item -ItemType Directory -Force -Path storage\app
     ```
   - **Git Bash / macOS / Linux:**
     ```bash
     mkdir -p storage/app
     ```
2. Run the database migrations:
   ```bash
   cargo run -- migrate
   ```

### Optional: Using PostgreSQL, MySQL 8+, or MariaDB 10.5+

If you prefer an external database server instead of SQLite:

1. The repository already enables the SQLite and PostgreSQL database features in `Cargo.toml`. If you need MySQL/MariaDB, add the matching Laravel for Rust feature before building.
2. **Update `.env`**:
   - Set `DB_CONNECTION` and `DATABASE_URL` (e.g. `mariadb://user:pass@127.0.0.1:3306/laravel-rust`).
   - *Note:* Use `mariadb://` for MariaDB servers and `mysql://` for MySQL servers so the query builder emits compatible SQL. Older MariaDB versions (such as XAMPP's MariaDB 10.4) do not support `INSERT ... RETURNING *` and are not supported.
   - Configure AI separately using the [AI Post Generation](#ai-post-generation) section above. The database choice does not affect the AI provider.
3. **Run migrations**:
   ```bash
   cargo run -- migrate
   ```

---

## 4. Running the Application

Start both the Rust backend (`http://localhost:8000`) and Vite frontend dev server (`http://localhost:5173`):

```bash
npm run dev
```

Open **`http://localhost:8000`** in your browser.

- `npm run dev` runs `dev:server` (`cargo run` via `nodemon`) and `dev:vite` (`vp dev`) concurrently.
- If you also need the background queue worker, run `npm run dev:queue` in a separate terminal after `dev:server` has built.

---

## 5. Running Tests & Quality Checks

Stop `npm run dev` (`Ctrl+C`) before running Rust tests or migrations on Windows (see troubleshooting below).

- **Run all Rust feature tests**:
  ```bash
  cargo test
  ```
- **Check TypeScript types**:
  ```bash
  npm run types:check
  ```
- **Lint & format frontend**:
  ```bash
  npm run check:fix
  ```
- **Lint & format Rust**:
  ```bash
  cargo clippy --all-targets
  cargo fmt
  ```
- **Build production frontend assets**:
  ```bash
  npm run build
  ```

---

## 6. Windows Troubleshooting

### `link: extra operand ...` in Git Bash
- **Cause:** Git Bash puts `/usr/bin/link.exe` (GNU coreutils) in `PATH`, shadowing MSVC's `link.exe`.
- **Fix:** Run Cargo commands from **PowerShell**, **Developer Command Prompt for VS**, or ensure MSVC's `VC\Tools\MSVC\<version>\bin\Hostx64\x64` is ahead of `/usr/bin` in `PATH`.

### `linker 'link.exe' not found`
- **Cause:** Visual Studio C++ Build Tools are not installed.
- **Fix:** Install the **Desktop development with C++** workload (see Step 1) and restart your terminal.

### `Access is denied. (os error 5)` on `target\debug\laravel-rust-blog.exe`
- **Cause:** Windows locks running `.exe` files. If `npm run dev` (or an old `laravel-rust-blog.exe`) is running, Cargo cannot overwrite the binary for `cargo run -- migrate` or `cargo test`.
- **Fix:** Press `Ctrl+C` in the terminal running `npm run dev` (or stop the process with `taskkill //PID <pid> //F` in Git Bash / `Stop-Process -Name laravel-rust-blog -Force` in PowerShell), then re-run your command.
