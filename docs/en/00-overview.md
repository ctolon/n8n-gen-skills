# 00 — Overview: Custom Nodes in n8n

> **Goal of this guide:** take you from zero to a published n8n custom node, with
> every detail and working code. The companion runnable package lives in
> [`../../example-node`](../../example-node).

## What is an n8n node?

n8n is a workflow automation tool. A **workflow** is a graph of **nodes**; data
flows from one node to the next. Each node receives a list of **items** (JSON
objects), does something, and outputs a new list of items.

A **custom node** (also called a *community node*) is a node you write yourself
and load into n8n — typically to integrate an API that n8n doesn't support out of
the box, or to add custom logic.

## Core vocabulary

| Term | Meaning |
|------|---------|
| **Item** | A single unit of data passed between nodes. Shape: `{ json: {...}, binary?: {...} }`. |
| **Resource** | A top-level "thing" an API exposes (e.g. *Contact*, *Current Weather*). |
| **Operation** | An action on a resource (e.g. *Get*, *Create*, *Delete*). |
| **Parameter / Property** | A field the user fills in on the node (defined in the `properties` array). |
| **Credential** | Reusable, encrypted authentication data (API key, OAuth token...). |
| **Expression** | A `={{ ... }}` snippet evaluated at runtime, e.g. `={{$json.email}}`. |
| **Routing** | Declarative description of the HTTP request an operation makes. |
| **Trigger** | A node that *starts* a workflow (on a schedule, webhook, or polling). |

## The two node-building styles

n8n supports two ways to write a node. **You pick one per node.**

| | Declarative | Programmatic |
|---|-------------|--------------|
| **How it works** | You describe each request as data in a `routing` object. n8n sends it. | You write an `async execute()` method and make the request yourself. |
| **Boilerplate** | Low | Higher |
| **Best for** | REST/HTTP APIs with predictable requests | Complex logic, pagination loops, response reshaping, non-HTTP work |
| **Key fields** | `requestDefaults`, `properties[].routing` | `execute()`, `this.helpers.httpRequest*` |
| **n8n recommendation** | **Preferred** when it fits | Use when declarative can't express your needs |
| **Example in this repo** | [`WeatherApi.node.ts`](../../example-node/nodes/WeatherApi/WeatherApi.node.ts) | [`WeatherTool.node.ts`](../../example-node/nodes/WeatherTool/WeatherTool.node.ts) |

There is also a third category by **role**, independent of style:

- **Action nodes** — do something when reached in a workflow (both styles above).
- **Trigger nodes** — start a workflow. Sub-types: *Polling* (`poll()`),
  *Webhook* (`webhook()`), and built-in *Schedule/Manual*. See
  [`07-trigger-and-webhook-nodes.md`](07-trigger-and-webhook-nodes.md).

## How a custom node reaches n8n

```
Your TypeScript            Compiled JS                n8n runtime
nodes/Foo/Foo.node.ts  ──▶  dist/nodes/Foo/Foo.node.js  ──▶  loaded via the
credentials/Bar...ts   ──▶  dist/credentials/Bar...js        `n8n` key in package.json
```

1. You write `.node.ts` and `.credentials.ts` files.
2. `npm run build` compiles them to `dist/` and copies icons.
3. The `n8n` key in `package.json` lists the compiled file paths.
4. n8n loads them — locally via `~/.n8n/custom` or `npm run dev`, or globally
   after you publish the package to npm and install it.

## Recommended learning path

1. **[01 — Requirements & setup](01-requirements-and-setup.md)** — install tools, scaffold a project.
2. **[02 — Project structure](02-project-structure.md)** — what every file does.
3. **[03 — Declarative node](03-declarative-style-node.md)** — build the low-code node.
4. **[04 — Programmatic node](04-programmatic-style-node.md)** — build the `execute()` node.
5. **[05 — Properties reference](05-node-properties-reference.md)** — every field type & option.
6. **[06 — Credentials & auth](06-credentials-and-auth.md)** — API key, Bearer, OAuth2.
7. **[07 — Triggers & webhooks](07-trigger-and-webhook-nodes.md)** — start workflows.
8. **[08 — Test locally](08-testing-locally.md)** — run your node in real n8n.
9. **[09 — Publish](09-publishing-community-node.md)** — ship to npm.
10. **[10 — Best practices & troubleshooting](10-best-practices-and-troubleshooting.md)**.

## Official references

- n8n docs — creating nodes: https://docs.n8n.io/integrations/creating-nodes/overview/
- Starter template: https://github.com/n8n-io/n8n-nodes-starter
- `n8n-workflow` types (the interfaces you implement): https://github.com/n8n-io/n8n/tree/master/packages/workflow
