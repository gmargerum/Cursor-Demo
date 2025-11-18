import { NextRequest, NextResponse } from 'next/server'
import { Chess } from 'chess.js'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
  try {
    const { fen, moveHistory } = await request.json()

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    const game = new Chess(fen)
    
    if (game.isGameOver()) {
      return NextResponse.json(
        { error: 'Game is over' },
        { status: 400 }
      )
    }

    // Get all legal moves
    const legalMoves = game.moves({ verbose: true })
    
    if (legalMoves.length === 0) {
      return NextResponse.json(
        { error: 'No legal moves available' },
        { status: 400 }
      )
    }

    // Create a prompt for OpenAI
    const moveHistoryText = moveHistory.length > 0 
      ? `Previous moves: ${moveHistory.join(', ')}\n`
      : 'This is the start of the game.\n'
    
    const prompt = `You are a chess grandmaster playing as black. ${moveHistoryText}
Current board position (FEN): ${fen}

Legal moves available: ${legalMoves.map(m => m.san).join(', ')}

Respond with ONLY the move in standard algebraic notation (SAN) format that you want to make. Examples: e4, Nf3, O-O, Qxe5. Do not include any explanation or other text.`

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a chess grandmaster. Respond with only the move in standard algebraic notation (SAN), nothing else.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 10,
    })

    const aiMoveText = completion.choices[0]?.message?.content?.trim() || ''
    
    // Try to parse the move
    let move = null
    try {
      move = game.move(aiMoveText)
    } catch (e) {
      // If move parsing fails, try to find a similar move
      const moveMatch = legalMoves.find(m => 
        m.san.toLowerCase() === aiMoveText.toLowerCase() ||
        m.san.replace(/[+#]/, '') === aiMoveText.replace(/[+#]/, '')
      )
      
      if (moveMatch) {
        move = game.move({
          from: moveMatch.from,
          to: moveMatch.to,
          promotion: moveMatch.promotion || 'q'
        })
      }
    }

    // Fallback: pick a random legal move if AI response is invalid
    if (!move) {
      const randomMove = legalMoves[Math.floor(Math.random() * legalMoves.length)]
      move = game.move({
        from: randomMove.from,
        to: randomMove.to,
        promotion: randomMove.promotion || 'q'
      })
    }

    return NextResponse.json({ 
      move: move.san,
      fen: game.fen()
    })
  } catch (error: any) {
    console.error('Error in chess-move API:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to get AI move' },
      { status: 500 }
    )
  }
}

