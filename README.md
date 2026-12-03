# Krillin — AI-assisted meeting platform

Krillin is an early-stage meeting platform prototype built with Next.js. It brings video meetings, meeting timers, and AI-assisted meeting minutes into one workspace.

## What is included

- Landing page and meeting dashboard
- Create a meeting with a shareable room link
- Recent meetings saved in the browser on the same device
- Live video/audio meeting room powered by LiveKit
- Meeting countdown timer and final-five-minute reminder
- AI meeting-minutes generation from pasted or typed transcript text
- Responsive layout for mobile and desktop

## Current limitations

This is an MVP prototype, not a production-ready Zoom replacement. It does not yet include user accounts, cloud-saved meeting history, automatic recording or transcription, payments, or full administration controls. Meeting history is stored locally in the browser. AI minutes are generated from transcript text entered by a user; the app does not currently listen to or transcribe the live meeting automatically.

LiveKit and OpenAI credentials are required for real video and AI functionality. Keep all secret keys on the server and out of browser code.

## Requirements

- Node.js 20 or newer
- npm
- A LiveKit Cloud project for live video/audio
- An OpenAI API key for AI meeting minutes

## Run locally

1. Extract the project ZIP.
2. Open a terminal in the project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env.local`.
5. Add the credentials described below to `.env.local`.
6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open `http://localhost:3000` in your browser.

## Configure LiveKit video meetings

Create a project in LiveKit Cloud and copy its WebSocket URL, API key, and API secret. Add these values to `.env.local`:

```env
LIVEKIT_URL=your_livekit_websocket_url
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
```

## Configure AI meeting minutes

Add your OpenAI API key to `.env.local`:

```env
OPENAI_API_KEY=your_openai_api_key
```

Never put API keys in client-side code or commit `.env.local` to GitHub. The `.gitignore` file is configured to keep local environment files out of the repository.

## Upload the project to GitHub from a phone

GitHub's normal mobile upload flow may not let you select an entire folder at once. You have two practical options:

### Option A — GitHub in Chrome desktop mode

1. Extract the ZIP using your phone's file manager.
2. In Chrome, open GitHub and create a new empty repository named `krillin`.
3. Open the repository's **Add file → Upload files** page.
4. Turn on **Desktop site** in Chrome's menu if needed.
5. Select the files and folders inside the extracted project. If your phone's file picker will not select folders, use Option B.
6. Commit the upload. Make sure the repository root contains `package.json`, `app/`, `tsconfig.json`, and the other project files—not another nested ZIP.

### Option B — Upload the ZIP contents using a computer

Extract the ZIP on a computer, open the extracted project folder, and upload its contents to the empty GitHub repository. You can also use Git with the commands below from inside the extracted folder:

```bash
git init
git add .
git commit -m "Initial Krillin project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/krillin.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

## Deploy on Vercel

Vercel does not need you to extract or upload the ZIP directly. Deploy from the GitHub repository instead:

1. Sign in to Vercel and choose **Add New → Project**.
2. Import the `krillin` GitHub repository.
3. Vercel should detect the project as a Next.js app.
4. Add `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, and `OPENAI_API_KEY` under the project's Environment Variables.
5. Deploy.

If you do not have the service credentials yet, you can still deploy the interface, but live video and AI minutes will not work until the relevant credentials are configured.

## Project identity

Product name: **Krillin**

The name is the current working product name. Check trademark, domain, and social-handle availability before making a public commercial launch.
