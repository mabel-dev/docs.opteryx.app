---
title: Using Opteryx from Your AI Assistant (MCP)
description: Register the Opteryx MCP server with Claude Desktop, Claude Code, Cursor or any MCP client, and ask questions about your data in your own assistant, running as you.
---

# Using Opteryx from Your AI Assistant

Opteryx doesn't provide an AI model or run an AI agent for you. Every AI feature is bring your own AI:

- **In Studio**, the AI Assistant runs on a provider key you add under **Settings → AI Providers**. Usage is billed by that provider to you, not by Opteryx.
- **In your own AI tool**, which is what this page covers, you register the Opteryx MCP server and the tool's model does the work. It runs under your subscription to that tool and its terms.

In both cases Opteryx supplies the tools the model calls, such as dataset search and queries, and runs them as you. MCP (Model Context Protocol) is how tools such as Claude Desktop, Claude Code, Cursor, ChatGPT and Grok connect to outside systems.

## What You'll Be Able to Do

By the end of this page you'll be able to:

- say what your assistant can and can't do with Opteryx once it's connected
- create the personal access token it connects with
- install `opteryx-mcp`, store the token, and check the connection works
- choose the setup guide for your tool

## What Your Assistant Gets

Once connected, your assistant has twelve tools. Every call runs as you, against the datasets you can see. It never runs under a shared or elevated account.

| Tool | What it does |
| --- | --- |
| `list_datasets` | List the datasets you can see, a page at a time |
| `search_datasets` | Find datasets by name or by column name |
| `get_dataset_schema` | Columns, types, statistics and a few sample rows |
| `query_dataset` | Run an [OData](/docs/guides/querying-via-odata) query and return the rows |
| `profile_column` | The values a column actually holds, so a filter uses the right spelling |
| `lookup_sql_syntax` | Confirm a function or statement exists in Opteryx SQL |
| `validate_sql` | Check a SQL statement against the dialect and your schemas, without running it |
| `search_docs` | Search this documentation |
| `list_fieldnotes` | List a workspace's [fieldnotes](/docs/guides/fieldnotes) |
| `get_fieldnote` | Read a saved fieldnote |
| `validate_fieldnote` | Check a draft fieldnote for errors, without saving it |
| `update_fieldnote` | Change a saved fieldnote and publish the result |

A few limits shape how the tools behave:

- **Reads are capped at 200 rows.** The assistant answers aggregate questions by aggregating on the server, and it should say when an answer rests on a read that hit the cap.
- **It can't change your data.** `query_dataset` uses OData, not SQL. The assistant can write SQL for you and check it with `validate_sql`, but it can't run it. You run it.
- **It can change saved fieldnotes.** `update_fieldnote` is the only tool that changes anything, and readers see the change straight away. A change can be undone, and the tool can't create or delete a fieldnote. If you don't want your assistant to change fieldnotes, turn this tool off in your AI tool's settings.
- **It uses your tool's model.** Questions and results go to the model your tool uses, under that tool's terms. Opteryx doesn't add a model of its own.

## Set Up

### 1. Create a personal access token

In Studio, open **Settings → Access Tokens** and generate a token. It looks like `opt_..._01`, lasts 90 days by default, and is shown once.

The bridge exchanges this token for short-lived access tokens as it needs them. Opteryx access tokens expire after five minutes, so an access token pasted straight into a tool's config would stop working almost immediately. Tools that connect to remote MCP servers and let you set a header, such as Grok, can send the personal access token itself instead. See [Connecting Grok](/docs/guides/ai-assistants-grok).

### 2. Install and log in

`opteryx-mcp` is a small local program that sits between your tool and Opteryx. It runs with [uv](https://docs.astral.sh/uv/), which installs it on first use:

```bash
uvx opteryx-mcp login --user <user>
```

Use the user your token belongs to. On macOS, `login` stores the token in the Keychain. It prompts for the token, so it never appears in your shell history. It then connects once to check that the user and token match:

```
Connected to https://agent.opteryx.app/mcp/ as <user>.
12 tools: list_datasets, search_datasets, get_dataset_schema, query_dataset, profile_column, lookup_sql_syntax, search_docs, validate_sql, list_fieldnotes, get_fieldnote, validate_fieldnote, update_fieldnote
```

On Windows and Linux, set the token as `OPTERYX_TOKEN` in your tool's config instead (the setup guides show where).

### 3. Register it with your tool

- [Claude Desktop](/docs/guides/ai-assistants-claude-desktop)
- [Claude Code, Cursor and other MCP clients](/docs/guides/ai-assistants-other-clients)
- [ChatGPT](/docs/guides/ai-assistants-chatgpt), which signs in with your Opteryx account and doesn't need any of the steps above
- [Grok](/docs/guides/ai-assistants-grok), which connects to the server directly and doesn't need steps 2 or 3
- [llama.cpp](/docs/guides/ai-assistants-llama-cpp), for a model on your own hardware, which also connects directly and doesn't need steps 2 or 3

## When Your Token Expires

Create a new token in Studio and run `uvx opteryx-mcp login --user <user>` again. It replaces the stored one. Revoking a token under **Settings → Access Tokens** disconnects every tool that uses it.

## Checking the Connection

```bash
uvx opteryx-mcp check --user <user>
```

This connects the same way your tool does and lists the tools. If it fails with `token request failed (401)`, either the user and token don't match, or the token has expired or been revoked.
