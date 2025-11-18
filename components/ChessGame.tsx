'use client'

import { useState, useEffect, useCallback } from 'react'
import { Chess } from 'chess.js'
import { ChessBoard } from './ChessBoard'
import type { Square } from 'chess.js'

export function ChessGame() {
  const [game, setGame] = useState(new Chess())
  const [board, setBoard] = useState(game.board())
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null)
  const [possibleMoves, setPossibleMoves] = useState<string[]>([])
  const [gameStatus, setGameStatus] = useState<'playing' | 'checkmate' | 'stalemate' | 'draw'>('playing')
  const [isThinking, setIsThinking] = useState(false)
  const [moveHistory, setMoveHistory] = useState<string[]>([])

  const updateBoard = useCallback(() => {
    setBoard(game.board())
    const status = game.isCheckmate() ? 'checkmate' 
      : game.isStalemate() ? 'stalemate'
      : game.isDraw() ? 'draw'
      : 'playing'
    setGameStatus(status)
  }, [game])

  useEffect(() => {
    updateBoard()
  }, [updateBoard])

  const handleSquareClick = async (square: Square) => {
    if (gameStatus !== 'playing' || isThinking) return
    if (game.turn() !== 'w') return // Only allow player (white) to move

    const squareStr = square as string

    if (selectedSquare) {
      // Try to make a move
      const move = game.move({
        from: selectedSquare,
        to: squareStr,
        promotion: 'q'
      })

      if (move) {
        setSelectedSquare(null)
        setPossibleMoves([])
        updateBoard()
        setMoveHistory([...moveHistory, move.san])
        
        // Check if game is over
        if (game.isGameOver()) {
          return
        }

        // AI's turn
        setIsThinking(true)
        try {
          await makeAIMove()
        } catch (error) {
          console.error('Error making AI move:', error)
        } finally {
          setIsThinking(false)
        }
      } else {
        // Invalid move, try selecting new square
        setSelectedSquare(squareStr)
        const moves = game.moves({ square: squareStr, verbose: true })
        setPossibleMoves(moves.map(m => m.to))
      }
    } else {
      // Select square
      const piece = game.get(squareStr)
      if (piece && piece.color === 'w') {
        setSelectedSquare(squareStr)
        const moves = game.moves({ square: squareStr, verbose: true })
        setPossibleMoves(moves.map(m => m.to))
      }
    }
  }

  const makeAIMove = async () => {
    try {
      const response = await fetch('/api/chess-move', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fen: game.fen(),
          moveHistory: moveHistory,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get AI move')
      }

      const data = await response.json()
      const move = game.move(data.move)
      
      if (move) {
        updateBoard()
        setMoveHistory([...moveHistory, move.san])
      }
    } catch (error) {
      console.error('Error making AI move:', error)
    }
  }

  const resetGame = () => {
    const newGame = new Chess()
    setGame(newGame)
    setSelectedSquare(null)
    setPossibleMoves([])
    setMoveHistory([])
    setIsThinking(false)
    updateBoard()
  }

  const getStatusMessage = () => {
    if (gameStatus === 'checkmate') {
      return game.turn() === 'w' ? 'Checkmate! OpenAI wins!' : 'Checkmate! You win!'
    }
    if (gameStatus === 'stalemate') {
      return 'Stalemate!'
    }
    if (gameStatus === 'draw') {
      return 'Draw!'
    }
    if (isThinking) {
      return 'OpenAI is thinking...'
    }
    return game.turn() === 'w' ? 'Your turn' : 'OpenAI\'s turn'
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Chess vs OpenAI</h1>
        <button onClick={resetGame} style={styles.resetButton}>
          New Game
        </button>
      </div>
      
      <div style={styles.statusBar}>
        <p style={styles.statusText}>{getStatusMessage()}</p>
      </div>

      <div style={styles.boardContainer}>
        <ChessBoard
          board={board}
          onSquareClick={handleSquareClick}
          selectedSquare={selectedSquare}
          possibleMoves={possibleMoves}
        />
      </div>

      {moveHistory.length > 0 && (
        <div style={styles.moveHistory}>
          <h3 style={styles.moveHistoryTitle}>Move History</h3>
          <div style={styles.moves}>
            {moveHistory.map((move, idx) => (
              <span key={idx} style={styles.move}>
                {Math.floor(idx / 2) + 1}.{idx % 2 === 0 ? '' : '..'} {move}{' '}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '30px',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
    maxWidth: '800px',
    width: '100%',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: '10px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#333',
  },
  resetButton: {
    padding: '10px 20px',
    fontSize: '16px',
    backgroundColor: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'background-color 0.2s',
  },
  statusBar: {
    width: '100%',
    textAlign: 'center',
    padding: '10px',
    backgroundColor: '#f5f5f5',
    borderRadius: '6px',
  },
  statusText: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#333',
  },
  boardContainer: {
    display: 'flex',
    justifyContent: 'center',
  },
  moveHistory: {
    width: '100%',
    marginTop: '20px',
  },
  moveHistoryTitle: {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '10px',
    color: '#333',
  },
  moves: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    fontSize: '14px',
    color: '#666',
  },
  move: {
    padding: '4px 8px',
    backgroundColor: '#f0f0f0',
    borderRadius: '4px',
  },
}

