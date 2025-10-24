"use client";

import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RefreshCw, Play, Edit } from "lucide-react";

interface Dot {
  id: string;
  x: number;
  y: number;
}

interface Word {
  text: string;
  position: 'horizontal' | 'vertical';
  x: number;
  y: number;
  dotStart: string;
  dotEnd: string;
}

interface Line {
  id: string;
  start: string;
  end: string;
  player: number;
}

interface Square {
  topLeft: string;
  player: number;
}

export default function CustomDotsGame() {
  const [gameTitle, setGameTitle] = useState("TH Dots Game");
  const [wordList, setWordList] = useState<string[]>([]);
  const [customWords, setCustomWords] = useState("");
  const [isEditing, setIsEditing] = useState(true);
  const [dots, setDots] = useState<Dot[]>([]);
  const [words, setWords] = useState<Word[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [squares, setSquares] = useState<Square[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [player1Name, setPlayer1Name] = useState("Player 1");
  const [player2Name, setPlayer2Name] = useState("Player 2");
  const [scores, setScores] = useState({ player1: 0, player2: 0 });

  const defaultWords = [
    "Nothing", "Than", "Within", "Path", "Thanks",
    "Smoothing", "Thirty", "Toothbrush", "Smooth", "Thousand",
    "Other", "Three", "Pathway", "Thunder", "South",
    "Feather", "Those", "Python", "Thick", "Tooth",
    "Although", "Thing", "Bathing", "With",
    "Thumb", "Them", "The"
  ];

  useEffect(() => {
    if (!isEditing && wordList.length > 0) {
      generateDotsAndWords();
    }
  }, [isEditing, wordList]);

  const generateDotsAndWords = () => {
    const newDots: Dot[] = [];
    const newWords: Word[] = [];
    const cols = 6;
    const rows = 6;
    
    // Generate dots in a grid
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        newDots.push({
          id: `${col}-${row}`,
          x: col,
          y: row
        });
      }
    }
    
    let wordIndex = 0;
    
    // Place horizontal words between horizontally adjacent dots
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols - 1; col++) {
        if (wordIndex < wordList.length) {
          newWords.push({
            text: wordList[wordIndex],
            position: 'horizontal',
            x: col + 0.5,
            y: row,
            dotStart: `${col}-${row}`,
            dotEnd: `${col + 1}-${row}`
          });
          wordIndex++;
        }
      }
    }
    
    // Place vertical words between vertically adjacent dots
    for (let col = 0; col < cols; col++) {
      for (let row = 0; row < rows - 1; row++) {
        if (wordIndex < wordList.length) {
          newWords.push({
            text: wordList[wordIndex],
            position: 'vertical',
            x: col,
            y: row + 0.5,
            dotStart: `${col}-${row}`,
            dotEnd: `${col}-${row + 1}`
          });
          wordIndex++;
        }
      }
    }
    
    setDots(newDots);
    setWords(newWords);
    setLines([]);
    setSquares([]);
    setScores({ player1: 0, player2: 0 });
    setCurrentPlayer(1);
  };

  const startGame = () => {
    const list = customWords.trim() 
      ? customWords.split(/[\n,]+/).map(w => w.trim()).filter(w => w)
      : defaultWords;
    
    // Ensure we have enough words for the grid
    const neededWords = 60; // 5 horizontal per row * 6 rows + 6 vertical per col * 5 rows
    const expandedList = [];
    while (expandedList.length < neededWords) {
      expandedList.push(...list);
    }
    
    setWordList(expandedList.slice(0, neededWords));
    setIsEditing(false);
  };

  const resetGame = () => {
    setIsEditing(true);
    setLines([]);
    setSquares([]);
    setScores({ player1: 0, player2: 0 });
  };

  const handleWordClick = (word: Word) => {
    // Check if line already exists for this word
    const lineExists = lines.some(line => 
      (line.start === word.dotStart && line.end === word.dotEnd) ||
      (line.start === word.dotEnd && line.end === word.dotStart)
    );

    if (lineExists) {
      return;
    }

    // Add new line immediately
    const newLine: Line = {
      id: `${word.dotStart}-${word.dotEnd}`,
      start: word.dotStart,
      end: word.dotEnd,
      player: currentPlayer
    };

    const newLines = [...lines, newLine];
    setLines(newLines);

    // Check for completed squares
    const completedSquares = checkForSquares(newLines);
    if (completedSquares.length > squares.length) {
      setSquares(completedSquares);
      const newScores = calculateScores(completedSquares);
      setScores(newScores);
      // Player gets another turn if they completed a square
    } else {
      // Switch players
      setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
    }
  };

  const checkForSquares = (allLines: Line[]): Square[] => {
    const foundSquares: Square[] = [];
    
    // Check each potential square
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        const topLeft = `${col}-${row}`;
        const topRight = `${col + 1}-${row}`;
        const bottomLeft = `${col}-${row + 1}`;
        const bottomRight = `${col + 1}-${row + 1}`;

        const hasTop = allLines.some(l => 
          (l.start === topLeft && l.end === topRight) ||
          (l.start === topRight && l.end === topLeft)
        );
        const hasRight = allLines.some(l => 
          (l.start === topRight && l.end === bottomRight) ||
          (l.start === bottomRight && l.end === topRight)
        );
        const hasBottom = allLines.some(l => 
          (l.start === bottomLeft && l.end === bottomRight) ||
          (l.start === bottomRight && l.end === bottomLeft)
        );
        const hasLeft = allLines.some(l => 
          (l.start === topLeft && l.end === bottomLeft) ||
          (l.start === bottomLeft && l.end === topLeft)
        );

        if (hasTop && hasRight && hasBottom && hasLeft) {
          const lastLine = allLines[allLines.length - 1];
          foundSquares.push({ topLeft, player: lastLine.player });
        }
      }
    }

    return foundSquares;
  };

  const calculateScores = (allSquares: Square[]) => {
    const player1Score = allSquares.filter(s => s.player === 1).length;
    const player2Score = allSquares.filter(s => s.player === 2).length;
    return { player1: player1Score, player2: player2Score };
  };

  const getLinePosition = (line: Line) => {
    const [x1, y1] = line.start.split('-').map(Number);
    const [x2, y2] = line.end.split('-').map(Number);
    
    const isHorizontal = y1 === y2;
    const cellSize = 120;
    const dotOffset = 60;
    
    if (isHorizontal) {
      return {
        left: `${Math.min(x1, x2) * cellSize + dotOffset}px`,
        top: `${y1 * cellSize + dotOffset}px`,
        width: `${cellSize}px`,
        height: '3px'
      };
    } else {
      return {
        left: `${x1 * cellSize + dotOffset}px`,
        top: `${Math.min(y1, y2) * cellSize + dotOffset}px`,
        width: '3px',
        height: `${cellSize}px`
      };
    }
  };

  if (isEditing) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Create Your Custom Dots Game
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="gameTitle">Game Title</Label>
              <Input
                id="gameTitle"
                value={gameTitle}
                onChange={(e) => setGameTitle(e.target.value)}
                placeholder="Enter game title"
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="player1">Player 1 Name</Label>
              <Input
                id="player1"
                value={player1Name}
                onChange={(e) => setPlayer1Name(e.target.value)}
                placeholder="Enter player 1 name"
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="player2">Player 2 Name</Label>
              <Input
                id="player2"
                value={player2Name}
                onChange={(e) => setPlayer2Name(e.target.value)}
                placeholder="Enter player 2 name"
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="words">
                Word List (one per line or comma-separated)
              </Label>
              <Textarea
                id="words"
                value={customWords}
                onChange={(e) => setCustomWords(e.target.value)}
                placeholder="Enter your words here, or leave empty to use default TH words"
                className="mt-2 h-48"
              />
              <p className="text-sm text-gray-600 mt-2">
                Leave empty to use the default TH words list. Words will be repeated if needed to fill the grid.
              </p>
            </div>

            <Button 
              onClick={startGame} 
              className="w-full"
              size="lg"
            >
              <Play className="mr-2 h-5 w-5" />
              Start Game
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-6">{gameTitle}</h1>
        
        <div className="text-center mb-8 max-w-3xl mx-auto">
          <p className="text-gray-700 leading-relaxed">
            Find a partner to play with. You will each take turns choosing a word and, using your best sounds:<br />
            ___ say it 5 times OR ___ say it in a sentence.<br />
            When you have said your word/sentence correctly, you may draw a line between the two dots at the end of your word. 
            Then, have your partner take a turn. The person that completes the 4th side of a square 
            may write their name in the square and take another turn. The person with the most squares at the end of the game wins.
          </p>
        </div>

        <div className="flex justify-center gap-8 mb-6">
          <div className="text-center">
            <div className={`text-lg font-semibold ${currentPlayer === 1 ? 'text-blue-600' : 'text-gray-600'}`}>
              {player1Name}: {scores.player1}
            </div>
            {currentPlayer === 1 && <div className="text-sm text-blue-600">Your turn</div>}
          </div>
          <div className="text-center">
            <div className={`text-lg font-semibold ${currentPlayer === 2 ? 'text-red-600' : 'text-gray-600'}`}>
              {player2Name}: {scores.player2}
            </div>
            {currentPlayer === 2 && <div className="text-sm text-red-600">Your turn</div>}
          </div>
        </div>

        <div className="flex justify-center gap-4 mb-8">
          <Button onClick={resetGame} variant="outline">
            <Edit className="mr-2 h-4 w-4" />
            Edit Game
          </Button>
          <Button onClick={generateDotsAndWords} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Reset Board
          </Button>
        </div>

        <div className="relative mx-auto" style={{ width: '780px', height: '780px' }}>
          {/* Render dots */}
          {dots.map(dot => (
            <div
              key={dot.id}
              className="absolute w-3 h-3 bg-gray-800 rounded-full"
              style={{
                left: `${dot.x * 120 + 60}px`,
                top: `${dot.y * 120 + 60}px`,
                transform: 'translate(-50%, -50%)'
              }}
            />
          ))}

          {/* Render words */}
          {words.map((word, index) => {
            const isConnected = lines.some(line => 
              (line.start === word.dotStart && line.end === word.dotEnd) ||
              (line.start === word.dotEnd && line.end === word.dotStart)
            );
            
            return (
              <button
                key={index}
                onClick={() => !isConnected && handleWordClick(word)}
                className={`absolute text-sm font-medium transition-all
                  ${isConnected 
                    ? 'text-gray-400 cursor-not-allowed' 
                    : 'text-gray-800 hover:text-blue-600 cursor-pointer hover:scale-110'}
                  ${word.position === 'vertical' ? 'writing-mode-vertical' : ''}`}
                style={{
                  left: word.position === 'horizontal' 
                    ? `${word.x * 120 + 60}px`
                    : `${word.x * 120 + 60}px`,
                  top: word.position === 'horizontal'
                    ? `${word.y * 120 + 60}px`
                    : `${word.y * 120 + 60}px`,
                  transform: word.position === 'vertical' 
                    ? 'translate(-50%, -50%) rotate(-90deg)'
                    : 'translate(-50%, -50%)',
                  transformOrigin: 'center'
                }}
                disabled={isConnected}
              >
                {word.text}
              </button>
            );
          })}

          {/* Render lines */}
          {lines.map(line => (
            <div
              key={line.id}
              className={`absolute ${line.player === 1 ? 'bg-blue-500' : 'bg-red-500'}`}
              style={getLinePosition(line)}
            />
          ))}

          {/* Render completed squares */}
          {squares.map((square, index) => {
            const [x, y] = square.topLeft.split('-').map(Number);
            return (
              <div
                key={index}
                className={`absolute flex items-center justify-center font-bold text-white text-xs
                  ${square.player === 1 ? 'bg-blue-500/30' : 'bg-red-500/30'}`}
                style={{
                  left: `${x * 120 + 60}px`,
                  top: `${y * 120 + 60}px`,
                  width: '120px',
                  height: '120px'
                }}
              >
                {square.player === 1 ? player1Name : player2Name}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// END OF FILE