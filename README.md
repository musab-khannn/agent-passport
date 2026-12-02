# 🛂 AgentPassport: Identity, Permissions & Audit for AI Agents

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB) ![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white) ![OpenAI](https://img.shields.io/badge/OpenAI_tool_calling-412991?logo=openai&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000?logo=vercel)

Companies are starting to hand real work to autonomous LLM agents: reading invoices, sending emails, querying databases. **AgentPassport** is a security control plane that gives every agent a verifiable identity and a least-privilege "passport", then enforces and audits every tool call it makes.

## ✨ Features
- **Agent fleet registry:** each agent gets an ID, owner, Ed25519 public key, trust score and risk level
- **Allow/deny permission model:** scopes such as `invoice.read` are allowed, while `payment.execute` and `record.delete` are blocked
- **Live agent chat with enforcement:** real OpenAI function-calling; unauthorized tools are *intentionally* exposed to the model, and AgentPassport intercepts and blocks them at runtime
- **Prompt-injection resistance metrics:** anomalous attempts, blocked actions and permission compliance per agent
- **Tamper-evident audit registry:** a hash-chained (blockchain-style) log of every action
- **Security command center:** a fleet-wide dashboard of risk, alerts and trends

## 🖼️ Pages
`Login` · `Dashboard` · `Agents` · `Agent Chat` · `Security` · `Audit Registry`

## 🚀 Run locally
```bash
npm install
npm run dev        # http://localhost:5173
```
Demo mode works out of the box with mock data. To see live enforcement, paste an OpenAI API key in **Agent Chat**. It stays in your browser's `localStorage` and is sent only to OpenAI.

## 🧱 Tech
React 19 · React Router · Context API · Vite · Oxlint · OpenAI Chat Completions (tool calling) · deployed on Vercel

## 🗺️ Roadmap
- Move the policy engine server-side, with signed agent tokens
- Persist the audit chain to a database and verify hashes on read
- Integrate with MCP servers as a permission proxy
