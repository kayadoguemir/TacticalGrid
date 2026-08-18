import React, { useState } from 'react';
import MenuScreen from './src/screens/MenuScreen';
import GameScreen from './src/screens/GameScreen';
import ScoresScreen from './src/screens/ScoresScreen';
import VersusSetupScreen from './src/screens/VersusSetupScreen';
import PlayerTransitionScreen from './src/screens/PlayerTransitionScreen';
import VersusResultScreen from './src/screens/VersusResultScreen';
import { Difficulty, PlayerResult } from './src/types/game';
import { saveScore } from './src/utils/storage';

type Screen =
  | 'menu'
  | 'game-solo'
  | 'game-versus-p1'
  | 'game-versus-p2'
  | 'versus-setup'
  | 'versus-transition-p1'
  | 'versus-transition-p2'
  | 'versus-result'
  | 'scores';

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [playerNames, setPlayerNames] = useState<[string, string]>(['Oyuncu 1', 'Oyuncu 2']);
  const [p1Result, setP1Result] = useState<PlayerResult | null>(null);
  const [p2Result, setP2Result] = useState<PlayerResult | null>(null);

  const handleP1Done = (result: PlayerResult) => {
    setP1Result(result);
    setScreen('versus-transition-p2');
  };

  const handleP2Done = (result: PlayerResult) => {
    setP2Result(result);
    // Save both scores
    if (p1Result) {
      saveScore({
        score: p1Result.score,
        difficulty,
        date: new Date().toLocaleDateString('tr-TR'),
        moves: p1Result.moves,
        playerName: p1Result.name,
        mode: 'versus',
      });
    }
    saveScore({
      score: result.score,
      difficulty,
      date: new Date().toLocaleDateString('tr-TR'),
      moves: result.moves,
      playerName: result.name,
      mode: 'versus',
    });
    setP2Result(result);
    setScreen('versus-result');
  };

  // MENU
  if (screen === 'menu') {
    return (
      <MenuScreen
        onStartSolo={(diff) => { setDifficulty(diff); setScreen('game-solo'); }}
        onStartVersus={(diff) => { setDifficulty(diff); setScreen('versus-setup'); }}
        onScores={() => setScreen('scores')}
      />
    );
  }

  // SCORES
  if (screen === 'scores') {
    return <ScoresScreen onBack={() => setScreen('menu')} />;
  }

  // SOLO GAME
  if (screen === 'game-solo') {
    return (
      <GameScreen
        difficulty={difficulty}
        onMenu={() => setScreen('menu')}
        onScores={() => setScreen('scores')}
      />
    );
  }

  // VERSUS SETUP
  if (screen === 'versus-setup') {
    return (
      <VersusSetupScreen
        difficulty={difficulty}
        onStart={(p1, p2) => {
          setPlayerNames([p1, p2]);
          setScreen('versus-transition-p1');
        }}
        onBack={() => setScreen('menu')}
      />
    );
  }

  // VERSUS TRANSITION P1
  if (screen === 'versus-transition-p1') {
    return (
      <PlayerTransitionScreen
        nextPlayer={playerNames[0]}
        playerIndex={0}
        onReady={() => setScreen('game-versus-p1')}
      />
    );
  }

  // VERSUS GAME P1
  if (screen === 'game-versus-p1') {
    return (
      <GameScreen
        difficulty={difficulty}
        playerName={playerNames[0]}
        playerIndex={0}
        onMenu={() => setScreen('menu')}
        onGameEnd={handleP1Done}
      />
    );
  }

  // VERSUS TRANSITION P2
  if (screen === 'versus-transition-p2') {
    return (
      <PlayerTransitionScreen
        nextPlayer={playerNames[1]}
        playerIndex={1}
        onReady={() => setScreen('game-versus-p2')}
      />
    );
  }

  // VERSUS GAME P2
  if (screen === 'game-versus-p2') {
    return (
      <GameScreen
        difficulty={difficulty}
        playerName={playerNames[1]}
        playerIndex={1}
        onMenu={() => setScreen('menu')}
        onGameEnd={handleP2Done}
      />
    );
  }

  // VERSUS RESULT
  if (screen === 'versus-result' && p1Result && p2Result) {
    return (
      <VersusResultScreen
        results={[p1Result, p2Result]}
        onPlayAgain={() => {
          setP1Result(null);
          setP2Result(null);
          setScreen('versus-setup');
        }}
        onMenu={() => setScreen('menu')}
      />
    );
  }

  return null;
}
