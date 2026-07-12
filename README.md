# 🌸 Bloom CLI

A blazing-fast, terminal-based RSS and Atom feed aggregator. Built specifically for developers who want to track software releases (like GitHub tags) and tech blogs directly from their CLI, with native Linux desktop notifications.

## ✨ Features

- **Global CLI Command:** Manage your feeds from anywhere in your terminal using the `bloom` command.
- **Universal Feed Support:** Parses both traditional RSS feeds and modern Atom feeds (perfect for `github.com/.../releases.atom`).
- **Native Notifications:** Integrates with Linux notification daemons (like Mako on Hyprland) to alert you the exact moment a new release is published.
- **Background Scraper:** Runs seamlessly as a `systemd` user service.
- **Lightning Fast:** Powered by a local SQLite database and Drizzle ORM.
- **Optimized Build:** Bundled into a single, highly optimized executable using `esbuild`.

---

## 🛠️ Tech Stack

- **Runtime:** Node.js & TypeScript
- **Database:** SQLite3 (`better-sqlite3`)
- **ORM:** Drizzle ORM
- **Bundler:** esbuild
- **XML Parsing:** `fast-xml-parser`
- **System Integration:** `node-notifier` & `systemd`

---

# 🚀 Installation

## 1. Clone and Install

```bash
git clone https://github.com/yourusername/bloom-cli.git
cd bloom-cli
npm install
```

## 2. Build and Link

Compile the TypeScript code into a single executable and link it globally to your system:

```bash
npm run build
npm link
```

> Note: The build command automatically applies the necessary `chmod +x` execution permissions.

---

# 📖 Usage

Bloom is designed to be simple and intuitive. All feed names are case-insensitive.

## Add a new feed

```bash
bloom addfeed neovim https://github.com/neovim/neovim/releases.atom
```

## List all tracked feeds

```bash
bloom feeds
```

## Browse latest posts

View the 5 most recent posts across **all feeds**:

```bash
bloom browse 5
```

View the 5 most recent posts from a specific feed:

```bash
bloom browse 5 neovim
```

## Delete a feed

```bash
bloom delfeed neovim
```

## Run the scraper manually (foreground)

```bash
bloom agg 15m
```

---

# ⚙️ Running as a Background Daemon (systemd)

For the best experience on Linux (especially Wayland/Hyprland), Bloom can run automatically in the background and trigger desktop notifications whenever a new release appears.

## 1. Find your Node installation path

If you are using `nvm`:

```bash
npm prefix -g
```

## 2. Create a user service

Create:

```bash
~/.config/systemd/user/bloom.service
```

Add the following configuration and replace the paths with your own Node installation path:

```ini
[Unit]
Description=Bloom RSS Feed Scraper
After=network-online.target

[Service]
Environment="PATH=/home/your_user/.nvm/versions/node/v26.x.x/bin:/usr/local/bin:/usr/bin:/bin"
ExecStart=/home/your_user/.nvm/versions/node/v26.x.x/bin/bloom agg 15m
Restart=on-failure
RestartSec=10

[Install]
WantedBy=default.target
```

## 3. Enable and start the service

```bash
systemctl --user daemon-reload
systemctl --user enable --now bloom.service
```

## View scraper logs

```bash
journalctl --user -u bloom.service -f
```

---

# 🔮 Roadmap

- [ ] Implement OPML import/export for easy migration.
- [ ] Add an interactive TUI (Terminal User Interface) mode.
- [ ] Add regex filtering to ignore specific types of releases (e.g., block "nightly" builds).

---

Built with ❤️ for a cleaner terminal experience.
