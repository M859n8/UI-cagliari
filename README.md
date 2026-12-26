# AI-Powered Form Autofill

This Chrome extension helps fill out web forms by matching information from copied text to the fields on the current webpage.

## How It Works for Users

Copy text containing the information you need, then paste it while on a page with a form. After you confirm the autofill prompt, the extension fills in matching fields. Fields it cannot match are left unchanged, and the extension reads a brief summary aloud. The backend server must be running for autofill to work.

## AI Model

The extension sends the copied text and detected field labels (including available dropdown choices) to a local Node.js server. The server uses the OpenAI JavaScript SDK with Groq's OpenAI-compatible API and the `openai/gpt-oss-20b` model. The model is prompted to return a flat JSON object matching the form labels; the server sends that result back to the extension. Model availability depends on the Groq account and API key.

## File Description

- `extention-form-prefill/` — Chrome extension files:
  - `manifest.json` — extension configuration (Manifest V3).
  - `scripts/access_to_labels.js` — detects form fields, sends data to the backend, and fills the form.
  - `popup.html`, `popup.js`, `style.css` — extension popup interface. The popup button is currently a demo; autofill is triggered by pasting text on a webpage.
- `backend/` — local API server:
  - `server.js` — Express server and the `POST /parse` endpoint.
  - `package.json` — backend dependencies and project configuration.
  - `.env` — local Groq API key; create this file yourself and do not commit or publish it.

## How to Launch

### 1. Set up and start the backend

Install [Node.js 18 or later](https://nodejs.org/), then open a terminal in the project directory and run:

```powershell
cd backend
npm install
```

Create `backend/.env` with your Groq API key:

```env
GROQ_API_KEY=your_api_key
```

Do not share or commit your API key. Start the server from the `backend` directory:

```powershell
node server.js
```

The server listens on port `3000`.

### 2. Load the extension in Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the project's `extention-form-prefill` folder.
5. Keep the backend server running, then copy text and paste it on a webpage containing a form.
