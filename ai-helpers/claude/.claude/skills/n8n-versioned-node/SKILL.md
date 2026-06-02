---
name: n8n-versioned-node
description: Split an n8n node into multiple versions (v1, v2) using VersionedNodeType, so behaviour changes don't break existing workflows. Use when you need a breaking change to a programmatic node. Covers the base VersionedNodeType class, defaultVersion, the version map, and the v1/v2 folder structure. Not available for declarative nodes.
---

# Versioned n8n node

Full versioning lets you ship breaking changes while old workflows keep their saved
version. **Programmatic nodes only** — declarative nodes can't use it (use
`displayOptions.show: { '@version': [N] }` for small in-version tweaks instead).
Reference: `.claude/skills/n8n-node-reference/references/n8n-node-reference.md` §17.

## Folder structure

```
nodes/MyNode/
├── MyNode.node.ts        # base: extends VersionedNodeType, metadata only (NO logic)
├── v1/
│   └── MyNode.v1.node.ts # implements INodeType (the original behaviour)
└── v2/
    └── MyNode.v2.node.ts # implements INodeType (the new behaviour)
```

## Base file

```typescript
import { VersionedNodeType } from 'n8n-workflow';
import type { INodeVersionedType } from 'n8n-workflow';
import { MyNodeV1 } from './v1/MyNode.v1.node';
import { MyNodeV2 } from './v2/MyNode.v2.node';

export class MyNode extends VersionedNodeType {
  constructor() {
    const baseDescription = {
      displayName: 'My Node',
      name: 'myNode',
      icon: 'file:icon.svg',
      group: ['transform'],
      description: 'Do something',
      defaultVersion: 2,
    };
    const nodeVersions: INodeVersionedType['nodeVersions'] = {
      1: new MyNodeV1(),
      2: new MyNodeV2(),
    };
    super(nodeVersions, baseDescription);
  }
}
```

Each `vN/MyNode.vN.node.ts` is an ordinary `class … implements INodeType` with its own
`description` (set `version: N`) and `execute()`.

## Rules
- Base file: metadata + `defaultVersion` only — **no `execute()`**.
- New workflows get `defaultVersion`; existing workflows keep their saved version.
- `package.json` `n8n.nodes` still points at the compiled base file
  (`dist/nodes/MyNode/MyNode.node.js`).
- Bump `defaultVersion` when the new version becomes the default. Build + lint must pass.
