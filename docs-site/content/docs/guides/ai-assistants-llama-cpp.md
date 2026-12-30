---
title: Connecting llama.cpp to Opteryx
description: Add Opteryx to Llama Chat, the chat page built into llama.cpp's llama-server, as a remote MCP server, and query your Opteryx data with a model running on your own hardware.
---

# Connecting llama.cpp

`llama-server`, from [llama.cpp](https://github.com/ggml-org/llama.cpp), runs a language model on your own hardware and serves a chat page called Llama Chat. Llama Chat connects to remote MCP servers directly from your browser, so you don't need to install `opteryx-mcp`.

The model runs on your machine, and your data stays in Opteryx. Only the rows a question needs are sent to your browser and your model.

## What You'll Be Able to Do

By the end of this page you'll be able to:

- add Opteryx to Llama Chat as a remote MCP server
- choose which tools the model can use
- check the connection from a chat

## Before You Start

You need:

- **A personal access token.** In Studio, open **Settings → Access Tokens** and generate one. It looks like `opt_..._01`, lasts 90 days by default, and is shown once. See [Using Opteryx from Your AI Assistant](/docs/guides/ai-assistants) for what your assistant can and can't do once it's connected.
- **A recent `llama-server`.** These steps were written against build b13368. Labels may differ in other builds.
- **A model that supports tool calling**, with room in its context window for tool results. A small window can fill up after a few queries.

## Turn On Tools

In Llama Chat, open **Settings → General** and turn on **Enable MCP and browser tools**. It's off by default.

## Add the Server

Open **Settings → MCP Servers**, choose **Add MCP server**, and fill in the form:

| Field | Value |
| --- | --- |
| URL | `https://agent.opteryx.app/mcp/` |
| Display name | `Opteryx` |
| Authentication | On |
| Bearer token | `<user>:<token>` |

The token value is your user and your token joined by a colon. For the user `alice` with the token `opt_abcd_01`, enter:

```
alice:opt_abcd_01
```

Don't type the word `Bearer`, because Llama Chat adds it. Leave **Use llama-server proxy** off, because Opteryx accepts requests directly from the browser.

The server is saved in your browser, so add it again in each browser you use.

## Check It Works

Start a new chat, because tool settings apply to new conversations, and ask:

```
ask opteryx for the public datasets
```

The model calls `search_datasets` or `list_datasets` and lists datasets in the `public` workspace, such as `public.astronomy.planets`. If it answers without a tool call, the answer came from the model's training and not from Opteryx.

## Keep Your Data Private

- **Don't combine Opteryx with a web search server in one chat.** A web page can contain text that tells the model to put your data into its next search. Use separate chats, with only one of the two turned on in each.
- **Turn off `update_fieldnote` unless you want the model to change saved fieldnotes.** It's the only Opteryx tool that writes. You can turn individual tools off in the **Tools** settings.
- **Turn off tools you don't need.** Turning on MCP also makes browser tools available, including one that searches your past chats and one that runs JavaScript.
- **Treat the browser as holding your token.** Anyone who can use that browser profile can query Opteryx as you. If you export your Llama Chat settings, leave out the MCP server headers.

## When Your Token Expires

Create a new token in Studio, then edit the Opteryx server in **Settings → MCP Servers** and replace the token. Revoking a token under **Settings → Access Tokens** disconnects Llama Chat.

## Troubleshooting

| What you see | What to check |
| --- | --- |
| The model says it has no tools | **Enable MCP and browser tools** is on, the Opteryx server is enabled, and you started a new chat |
| **Token not accepted** | The value is `<user>:<token>` without the word `Bearer`, the user is the one the token belongs to, and the token hasn't expired or been revoked |
| **Couldn't connect** | The URL is exactly `https://agent.opteryx.app/mcp/`, and the computer running your browser can reach it |

To test the user and token outside Llama Chat, store them with `uvx opteryx-mcp login --user <user>`, then run `uvx opteryx-mcp check --user <user>`.
