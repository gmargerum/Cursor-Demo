'use client'

import type { Square } from 'chess.js'

interface ChessBoardProps {
  board: (any | null)[][]
  onSquareClick: (square: Square) => void
  selectedSquare: Square | null
  possibleMoves: string[]
}

const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const ranks = ['8', '7', '6', '5', '4', '3', '2', '1']

const pieceSymbols: { [key: string]: string } = {
  'wP': '♙', 'wR': '♖', 'wN': '♘', 'wB': '♗', 'wQ': '♕', 'wK': '♔',
  'bP': '♟', 'bR': '♜', 'bN': '♞', 'bB': '♝', 'bQ': '♛', 'bK': '♚',
}

export function ChessBoard({ board, onSquareClick, selectedSquare, possibleMoves }: ChessBoardProps) {
  const isLightSquare = (row: number, col: number) => {
    return (row + col) % 2 === 0
  }

  const getSquareName = (row: number, col: number): Square => {
    return `${files[col]}${ranks[row]}` as Square
  }

  const isSelected = (row: number, col: number) => {
    const square = getSquareName(row, col)
    return selectedSquare === square
  }

  const isPossibleMove = (row: number, col: number) => {
    const square = getSquareName(row, col)
    return possibleMoves.includes(square)
  }

  return (
    <div style={styles.board}>
      {board.map((row, rowIndex) => (
        <div key={rowIndex} style={styles.row}>
          {row.map((piece, colIndex) => {
            const square = getSquareName(rowIndex, colIndex)
            const light = isLightSquare(rowIndex, colIndex)
            const selected = isSelected(rowIndex, colIndex)
            const possibleMove = isPossibleMove(rowIndex, colIndex)
            
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                onClick={() => onSquareClick(square)}
                style={{
                  ...styles.square,
                  backgroundColor: selected
                    ? '#b5d5ff'
                    : possibleMove
                    ? light
                      ? '#c8e6c9'
                      : '#a5d6a7'
                    : light
                    ? '#f0d9b5'
                    : '#b58863',
                  cursor: 'pointer',
                  position: 'relative',
                }}
              >
                {piece && (
                  <div style={styles.piece}>
                    {pieceSymbols[`${piece.color}${piece.type.toUpperCase()}`]}
                  </div>
                )}
                {possibleMove && !piece && (
                  <div style={styles.moveIndicator} />
                )}
                {colIndex === 0 && (
                  <div style={styles.rankLabel}>{ranks[rowIndex]}</div>
                )}
                {rowIndex === 7 && (
                  <div style={styles.fileLabel}>{files[colIndex]}</div>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

const styles: { [key: string]: React.CSSProperties } = {
  board: {
    display: 'flex',
    flexDirection: 'column',
    border: '3px solid #333',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  row: {
    display: 'flex',
  },
  square: {
    width: '60px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    transition: 'background-color 0.2s',
  },
  piece: {
    fontSize: '45px',
    userSelect: 'none',
    zIndex: 10,
  },
  moveIndicator: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    position: 'absolute',
    zIndex: 5,
  },
  rankLabel: {
    position: 'absolute',
    top: '2px',
    left: '4px',
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#666',
  },
  fileLabel: {
    position: 'absolute',
    bottom: '2px',
    right: '4px',
    fontSize: '12px',
    fontWeight: 'bold',
    color: '#666',
  },
}

