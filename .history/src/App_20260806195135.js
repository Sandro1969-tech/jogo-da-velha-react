import React, { useState, useEffect } from 'react';
import './App.css';

// Combinações vitoriosas do tabuleiro
const WINNING_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Linhas
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Colunas
  [0, 4, 8], [2, 4, 6]             // Diagonais
];

function App() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [vsCPU, setVsCPU] = useState(false);
  const [scores, setScores] = useState({ X: 0, O: 0, ties: 0 });
  const [history, setHistory] = useState([]);

  // Checa se há um vencedor
  const calculateWinner = (squares) => {
    for (let combo of WINNING_COMBOS) {
      const [a, b, c] = combo;
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], combo };
      }
    }
    return null;
  };

  const result = calculateWinner(board);
  const winner = result?.winner;
  const winningCombo = result?.combo || [];
  const isDraw = !winner && board.every((square) => square !== null);

  // Lógica do clique na célula
  const handleClick = (index) => {
    if (board[index] || winner) return;

    const newBoard = [...board];
    newBoard[index] = isXNext ? 'X' : 'O';
    setBoard(newBoard);
    setIsXNext(!isXNext);
  };

  // Jogada da CPU (quando for a vez do O e o modo vsCPU estiver ativo)
  useEffect(() => {
    if (vsCPU && !isXNext && !winner && !isDraw) {
      const emptyIndices = board
        .map((val, idx) => (val === null ? idx : null))
        .filter((val) => val !== null);

      if (emptyIndices.length > 0) {
        const timer = setTimeout(() => {
          // Escolhe uma posição aleatória entre as disponíveis
          const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
          handleClick(randomIndex);
        }, 500); // Pequeno atraso para parecer que a CPU está "pensando"

        return () => clearTimeout(timer);
      }
    }
  }, [isXNext, vsCPU, board, winner, isDraw]);

  // Atualiza placar e histórico quando a partida termina
  useEffect(() => {
    if (winner) {
      setScores((prev) => ({ ...prev, [winner]: prev[winner] + 1 }));
      setHistory((prev) => [`Jogador ${winner} venceu!`, ...prev]);
    } else if (isDraw) {
      setScores((prev) => ({ ...prev, ties: prev.ties + 1 }));
      setHistory((prev) => ['Empate!', ...prev]);
    }
  }, [winner, isDraw]);

  // Reinicia o tabuleiro atual
  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
  };

  return (
    <div className="container">
      <h1>Jogo da Velha</h1>

      {/* Seletor de Modo de Jogo */}
      <div className="mode-selection">
        <button
          className={!vsCPU ? 'active' : ''}
          onClick={() => { setVsCPU(false); resetGame(); }}
        >
          2 Jogadores
        </button>
        <button
          className={vsCPU ? 'active' : ''}
          onClick={() => { setVsCPU(true); resetGame(); }}
        >
          Contra CPU
        </button>
      </div>

      {/* Placar */}
      <div className="score-board">
        <div className="score-card x-score">
          <span>Jogador X</span>
          <strong>{scores.X}</strong>
        </div>
        <div className="score-card ties">
          <span>Empates</span>
          <strong>{scores.ties}</strong>
        </div>
        <div className="score-card o-score">
          <span>{vsCPU ? 'CPU (O)' : 'Jogador O'}</span>
          <strong>{scores.O}</strong>
        </div>
      </div>

      {/* Status da partida */}
      <div className="status">
        {winner ? (
          <span className="winner-msg">Vencedor: {winner}!</span>
        ) : isDraw ? (
          <span className="draw-msg">Deu Velha!</span>
        ) : (
          <span>Vez de: <strong className={isXNext ? 'x-color' : 'o-color'}>{isXNext ? 'X' : 'O'}</strong></span>
        )}
      </div>

      {/* Tabuleiro */}
      <div className="board">
        {board.map((value, index) => {
          const isWinningSquare = winningCombo.includes(index);
          return (
            <button
              key={index}
              className={`square ${value ? value.toLowerCase() : ''} ${isWinningSquare ? 'winning' : ''}`}
              onClick={() => handleClick(index)}
              disabled={vsCPU && !isXNext && !winner}
            >
              {value}
            </button>
          );
        })}
      </div>

      <button className="reset-btn" onClick={resetGame}>
        Nova Rodada
      </button>

      {/* Histórico */}
      {history.length > 0 && (
        <div className="history-container">
          <h3>Histórico de Partidas</h3>
          <ul>
            {history.map((entry, idx) => (
              <li key={idx}>Rodada {history.length - idx}: {entry}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;