# Connect an AI assistant (MCP)

**Version:** 1.0
**Status:** Living Document
**Date:** Dec 9, 2026

## Changelog

| Version | Date | Description of Changes |
| ----- | ----- | ----- |
| **1.0** | Dec 9, 2026 | First version (Story 8.1.10, #916): connect Claude Code, Cursor and Claude Desktop with a personal access token, what the assistant can do, and what the error answers mean. |

## Purpose

Sacred Fire Songs has a server for the [Model Context Protocol](https://modelcontextprotocol.io) (MCP). With it your AI assistant can search and read the songbook for you, for example: *"Find three Spanish songs about water."*

In the examples, replace `<your-host>` with the address of your songbook and `sfs_pat_...` with your token. If you run the server yourself, switch MCP on first: [Host the MCP server](mcp-self-hosting.md).

## Before you start

1. Sign in and open **Settings → Access tokens**. No such tab means MCP is switched off on this server.
2. Create a token: give it a name (for example the program you connect), keep **`songs:read`** selected and choose how long it works (30, 90 or 365 days).
3. Copy the token now. It is shown only once.

The tab also shows the address of the server: `https://<your-host>/api/mcp`.

**Treat a token like a password.** Anyone who has it can read what you can read, including your private songs. Do not put it in a file that you share or commit. Make one token per program, so you can revoke one without breaking the others. What your assistant reads from the songbook is sent to the company that runs the AI model.

## Claude Code

```bash
claude mcp add --transport http --scope user sacred-fire-songs https://<your-host>/api/mcp \
  --header "Authorization: Bearer sfs_pat_..."
```

Check it with `claude mcp list`, or type `/mcp` inside a session. `--scope user` makes the server available in all your projects.

This stores the token in your Claude Code settings file. To keep it out of files, put it in an environment variable and add the server to a `.mcp.json` file in your project instead; Claude Code asks you to approve it the first time.

```json
{
  "mcpServers": {
    "sacred-fire-songs": {
      "type": "http",
      "url": "https://<your-host>/api/mcp",
      "headers": { "Authorization": "Bearer ${SFS_TOKEN}" }
    }
  }
}
```

## Cursor

Add the server to `~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "sacred-fire-songs": {
      "url": "https://<your-host>/api/mcp",
      "headers": { "Authorization": "Bearer ${env:SFS_TOKEN}" }
    }
  }
}
```

Set `SFS_TOKEN` to your token in the environment that starts Cursor. You can also write the token in the file in place of `${env:SFS_TOKEN}`; only do that in the file in your home directory.

## Claude Desktop

Claude Desktop starts MCP servers as programs on your computer, so a small bridge connects it to the songbook: the [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) package. You need Node.js 20.18.1 or later. The bridge is made by others and sees your token; the example therefore names an exact version.

Open **Settings → Developer → Edit Config** and add this to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "sacred-fire-songs": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote@0.18.1",
        "https://<your-host>/api/mcp",
        "--header",
        "Authorization:${AUTH_HEADER}",
        "--transport",
        "http-only",
        "--no-oauth"
      ],
      "env": {
        "AUTH_HEADER": "Bearer sfs_pat_..."
      }
    }
  }
}
```

Write `Authorization:${AUTH_HEADER}` without a space: on some systems a space inside `args` breaks the header. Then quit Claude Desktop completely and start it again.

The *custom connector* screens of AI websites and apps that ask you to sign in do not work yet: Sacred Fire Songs has no sign-in for them (OAuth), only access tokens.

## Other clients

Any client that supports MCP over **Streamable HTTP** and lets you set a request header can connect:

- address `https://<your-host>/api/mcp`
- header `Authorization: Bearer sfs_pat_...`

## Without a token

Leave out the header (for Claude Desktop also the `--header` pair and the `env` block). The assistant then reads **public songs only**, and may make fewer calls.

## What your assistant can do

A token can never see or do more than you can in the browser. Its permissions only narrow that.

| Permission | Allows |
| ----- | ----- |
| `songs:read` | Search and read the songbook: public songs and your own. |
| `library:read` | Read your library (playlists, favourites, recently viewed). |
| `library:write` | Change your library (playlists, favourites). |

Tools, all with `songs:read`:

| Tool | What it does |
| ----- | ----- |
| `search_songs` | Searches titles, authors, categories and lyrics; filters on language, category, songbook, artist, chords and melody. |
| `get_song` | One song: titles, authors, categories, translations and its versions with key, capo and sources. |
| `list_categories` | Themes, elements, languages, occasions and other categories. |
| `list_songbooks` | The songbooks. |
| `get_songbook` | One songbook with its song index. |
| `list_artists` | The authors. |

There is also the prompt `plan_playlist` (propose songs around a theme) and the resource `sfs://songs/{id}` to attach a song as context.

**Not in this version yet:** the lyrics and chords of a song version (planned, #712) and the library tools for `library:read` and `library:write` (planned, #713). Your client's tool list shows what your server offers.

Lists come in pages of 20 results, at most 50. Your assistant cannot publish or delete songs, open recordings, change your account or create tokens.

## When it does not work

| Answer | Meaning | What to do |
| ----- | ----- | ----- |
| 404 | MCP is switched off, or the address is wrong. | Check the address ends in `/api/mcp`; ask the person who runs the server. |
| 401 `invalid_token` | The token is wrong, expired or revoked, or your account is suspended. | Create a new token and update the settings of your client. |
| 401 `unauthorized` | This needs a token. | Add the header. |
| 403 `insufficient_scope` | The token lacks a permission. | Create a token with that permission. |
| 403 `origin not allowed` | A web page on another address called the server. | Use a client that is not a web page. |
| 405 | The client tries the older SSE transport. | Choose HTTP (Streamable HTTP). |
| 429 `rate_limited` | Too many calls. | Wait the number of seconds in the answer. |
| 503 `not_configured` | The server cannot use tokens yet. | Tell the person who runs the server. |
| 503 `unavailable` | The token could not be checked in time. | Try again. |

No tools at all with a token usually means the token lacks `songs:read`.

## Stop access

Open **Settings → Access tokens** and choose *Revoke*. The next call with that token is refused.
