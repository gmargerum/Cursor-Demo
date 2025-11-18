# Chess vs OpenAI

A web application that lets you play chess against OpenAI's GPT models.

## Features

- Interactive chess board with visual feedback
- Move validation and game state management
- OpenAI integration for AI opponent
- Move history display
- Game status tracking (checkmate, stalemate, draw)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up your OpenAI API key:
   - Copy `.env.example` to `.env`
   - Add your OpenAI API key: `OPENAI_API_KEY=your_key_here`

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## How to Play

- You play as **White** (bottom of the board)
- OpenAI plays as **Black** (top of the board)
- Click on a piece to select it, then click on a highlighted square to move
- The game automatically switches turns after each move
- Click "New Game" to start a fresh game

## Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- chess.js (chess game logic)
- OpenAI API (GPT-4o-mini)

