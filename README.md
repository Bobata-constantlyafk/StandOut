# Stand Out CV

A minimalistic web app that generates tailored cover letters based on a job posting URL.

## How it works

Paste a link to any job posting, hit **Generate**, and the app produces a personalized cover letter written in a natural, human tone — no corporate fluff.

## Tech Stack

**Frontend**
- React + TypeScript
- Vite
- React Router
- CSS custom properties for theming

**Backend**
- Node.js + Express
- OpenAI API (gpt-4.1-mini)

## Features

- Light / dark / dim mode toggle
- Typewriter animation on generated output
- Clean, minimal UI inspired by Apple's design language

## Getting Started

### Prerequisites

- Node.js 18+
- An OpenAI API key

### Frontend

```bash
cd client
npm install
npm run dev
```

### Backend

```bash
cd server
npm install
```

Create a `.env` file in the server directory:

```
OPENAI_API_KEY=your_key_here
```

Then start the server:

```bash
node server.js
```

The backend runs on `http://localhost:3000` and the frontend on `http://localhost:5173`.

## Roadmap

- [ ] Automatic job description extraction from URL
- [ ] Editable cover letter output
- [ ] Copy to clipboard
- [ ] Multiple templates
