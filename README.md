# HCDD-340-Project

## Run Via Chat with Gemini

Via Chat uses the Gemini API through a small Node.js server. The API key stays
on the server and is not included in browser code.

1. Install Node.js 20.6 or newer.
2. Create a Gemini API key in Google AI Studio.
3. From this project directory, copy `.env.example` to `.env` and replace the
   placeholder with your key:

   ```powershell
   Copy-Item .env.example .env
   notepad .env
   ```

4. Start the server:

   ```powershell
   node --env-file=.env server.mjs
   ```

5. Open <http://localhost:3000/html/index.html> or
   <http://localhost:3000/html/chat.html>.

Do not commit or share `.env`. The chat needs a valid Gemini API key and an
available API quota. To stop the local server, press `Ctrl+C` in its terminal.

On the My Trips page, **Plan a trip** opens choices for chatting with Via or
planning manually. The manual planning page accepts trip details and sends
advice questions to the same Gemini-powered chat API.