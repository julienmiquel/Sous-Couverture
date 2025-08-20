'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import type { GameState, Player, Card as CardType } from '@/types';
import { createDeck, shuffleDeck, checkMeld, getCardString, RANK_ORDER } from '@/lib/game-logic';
import { PlayerArea } from '@/components/game/PlayerArea';
import { GameCard } from '@/components/game/GameCard';
import { Button } from '@/components/ui/button';
import { Card as UICard, CardContent } from '@/components/ui/card';
import { CombinationHintDialog } from '@/components/game/CombinationHintDialog';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Crown, Layers, Recycle, Shuffle, Users, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const INITIAL_HAND_SIZE = 7;

export default function CoverUpGamePage() {
  const [gameState, setGameState] = useState<GameState>('setup');
  const [players, setPlayers] = useState<Player[]>([]);
  const [deck, setDeck] = useState<CardType[]>([]);
  const [discardPile, setDiscardPile] = useState<CardType[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [dealerIndex, setDealerIndex] = useState(0);
  const [selectedCards, setSelectedCards] = useState<CardType[]>([]);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [roundWinner, setRoundWinner] = useState<Player | null>(null);
  const [lastTurnPlayerIndex, setLastTurnPlayerIndex] = useState<number | null>(null);

  const { toast } = useToast();

  const initializePlayers = useCallback(() => {
    setPlayers([
      { id: 1, name: 'You', hand: [], melds: [], score: 0, isHuman: true },
      { id: 2, name: 'Player 2', hand: [], melds: [], score: 0, isHuman: false },
      { id: 3, name: 'Player 3', hand: [], melds: [], score: 0, isHuman: false },
      { id: 4, name: 'Player 4', hand: [], melds: [], score: 0, isHuman: false },
    ]);
  }, []);

  useEffect(() => {
    initializePlayers();
  }, [initializePlayers]);

  const humanPlayer = useMemo(() => players.find(p => p.isHuman), [players]);

  const handleDeal = useCallback(() => {
    let newDeck = shuffleDeck(createDeck());
    const newPlayers = [...players];

    for (let i = 0; i < INITIAL_HAND_SIZE; i++) {
      for (const player of newPlayers) {
        player.hand.push(newDeck.pop()!);
      }
    }
    
    newPlayers.forEach(p => p.melds = []);
    setLastTurnPlayerIndex(null);
    setRoundWinner(null);

    const newDiscardPile = [newDeck.pop()!];

    setDeck(newDeck);
    setPlayers(newPlayers);
    setDiscardPile(newDiscardPile);
    setGameState('playing');
    setCurrentPlayerIndex(dealerIndex);
    setHasDrawn(false);
    setSelectedCards([]);
  }, [players, dealerIndex]);
  
  const nextTurn = useCallback(() => {
    const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;

    if(lastTurnPlayerIndex !== null && nextPlayerIndex === lastTurnPlayerIndex) {
        // End of round scoring
        let newPlayers = [...players];
        newPlayers.forEach(p => {
            const penalty = p.hand.reduce((acc, card) => acc + card.value, 0);
            p.score += penalty;
        });
        setPlayers(newPlayers);
        setGameState('round-over');
        return;
    }

    setCurrentPlayerIndex(nextPlayerIndex);
    setHasDrawn(false);
    setSelectedCards([]);
  }, [currentPlayerIndex, players, lastTurnPlayerIndex]);

  const handleDrawDeck = () => {
    if (!hasDrawn && deck.length > 0) {
      const newDeck = [...deck];
      const drawnCard = newDeck.pop()!;
      const newPlayers = [...players];
      newPlayers[currentPlayerIndex].hand.push(drawnCard);
      newPlayers[currentPlayerIndex].hand.sort((a,b) => RANK_ORDER.indexOf(a.rank) - RANK_ORDER.indexOf(b.rank));
      setDeck(newDeck);
      setPlayers(newPlayers);
      setHasDrawn(true);
    }
  };

  const handleDrawDiscard = () => {
    if (!hasDrawn && discardPile.length > 0) {
      const newDiscard = [...discardPile];
      const drawnCard = newDiscard.pop()!;
      const newPlayers = [...players];
      newPlayers[currentPlayerIndex].hand.push(drawnCard);
      newPlayers[currentPlayerIndex].hand.sort((a, b) => RANK_ORDER.indexOf(a.rank) - RANK_ORDER.indexOf(b.rank));
      setDiscardPile(newDiscard);
      setPlayers(newPlayers);
      setHasDrawn(true);
    }
  };

  const handleCardClick = (card: CardType) => {
    setSelectedCards(prev => {
      if (prev.find(c => c.id === card.id)) {
        return prev.filter(c => c.id !== card.id);
      }
      return [...prev, card];
    });
  };

  const handleMeld = () => {
    const { isValid, type } = checkMeld(selectedCards);
    if (isValid) {
      const newPlayers = [...players];
      const player = newPlayers[currentPlayerIndex];
      player.melds.push([...selectedCards]);
      player.hand = player.hand.filter(card => !selectedCards.find(sc => sc.id === card.id));
      setPlayers(newPlayers);
      setSelectedCards([]);
      toast({ title: "Meld successful!", description: `You melded a ${type}.` });
    } else {
      toast({ variant: "destructive", title: "Invalid Meld", description: "Selected cards do not form a valid set or run." });
    }
  };

  const handleDiscard = () => {
    if (selectedCards.length !== 1) {
      toast({ variant: "destructive", title: "Invalid Discard", description: "Please select exactly one card to discard." });
      return;
    }
    const cardToDiscard = selectedCards[0];
    const newPlayers = [...players];
    const player = newPlayers[currentPlayerIndex];
    
    if (!player.hand.find(c => c.id === cardToDiscard.id)) {
        toast({ variant: "destructive", title: "Invalid Card", description: "You can only discard a card from your hand."});
        return;
    }

    player.hand = player.hand.filter(c => c.id !== cardToDiscard.id);
    setDiscardPile(prev => [cardToDiscard, ...prev]);
    setPlayers(newPlayers);
    
    if (player.hand.length === 0) {
        setRoundWinner(player);
        setLastTurnPlayerIndex(currentPlayerIndex);
        toast({ title: "Round Over!", description: `${player.name} has gone out!` });
    }

    nextTurn();
  };
  
  const handleNewRound = () => {
      setDealerIndex((prev) => (prev + 1) % players.length);
      handleDeal();
  }

  const handleRestartGame = () => {
      setDealerIndex(0);
      initializePlayers();
      setGameState('setup');
  }

  const canMeld = useMemo(() => checkMeld(selectedCards).isValid, [selectedCards]);
  const canDiscard = useMemo(() => hasDrawn && selectedCards.length === 1 && humanPlayer?.hand.some(c => c.id === selectedCards[0]?.id), [hasDrawn, selectedCards, humanPlayer]);

  if (players.length === 0) {
    return <div className="flex items-center justify-center min-h-screen bg-background"><Shuffle className="w-12 h-12 animate-spin text-primary" /></div>;
  }
  
  return (
    <main className="bg-background text-foreground min-h-screen font-body flex flex-col items-center justify-center p-2 md:p-4 overflow-hidden">
        <AnimatePresence>
        {gameState === 'setup' && (
            <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center justify-center text-center"
            >
                <Crown className="w-24 h-24 text-accent" />
                <h1 className="text-6xl md:text-8xl font-headline text-primary my-4">CoverUp</h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8">
                    A classic 4-player card game of sets and runs. Meld your cards, discard your hand, and "Cover Up" to win the round!
                </p>
                <Button size="lg" onClick={handleDeal}>
                    <Users className="mr-2"/>
                    Start Game
                </Button>
            </motion.div>
        )}
        </AnimatePresence>

        <AnimatePresence>
            {gameState === 'playing' && (
                <motion.div 
                    key="game-board"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full h-full flex flex-col"
                >
                    <div className="grid grid-cols-3 grid-rows-3 md:grid-cols-5 md:grid-rows-3 gap-2 flex-grow h-[calc(100vh-120px)]">
                        <div className="md:col-start-3 row-start-1 flex items-center justify-center">
                            <PlayerArea player={players[(currentPlayerIndex + 2) % 4]} isCurrentPlayer={false} selectedCards={[]} onCardClick={() => {}} />
                        </div>
                        <div className="md:col-start-1 md:row-start-2 flex items-center justify-center">
                            <PlayerArea player={players[(currentPlayerIndex + 1) % 4]} isCurrentPlayer={false} selectedCards={[]} onCardClick={() => {}} />
                        </div>
                        <div className="md:col-start-5 md:row-start-2 flex items-center justify-center">
                            <PlayerArea player={players[(currentPlayerIndex + 3) % 4]} isCurrentPlayer={false} selectedCards={[]} onCardClick={() => {}} />
                        </div>

                        <div className="col-span-3 row-start-2 md:col-start-2 md:col-span-3 md:row-start-2 flex items-center justify-center gap-4 md:gap-8">
                            <button onClick={handleDrawDeck} disabled={hasDrawn || deck.length === 0} className="relative transition-transform duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
                                <Layers className="absolute top-1 right-1 text-white/50 w-6 h-6"/>
                                <GameCard facedown />
                                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-sm bg-black/50 text-white px-2 py-1 rounded">{deck.length}</span>
                            </button>
                            <button onClick={handleDrawDiscard} disabled={hasDrawn || discardPile.length === 0} className="relative transition-transform duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
                                <Recycle className="absolute top-1 right-1 text-black/50 w-6 h-6"/>
                                <GameCard card={discardPile[0]} />
                            </button>
                        </div>
                        
                        <div className="col-span-3 row-start-3 md:col-start-1 md:col-span-5 md:row-start-3 flex items-center justify-center">
                           {humanPlayer && <PlayerArea player={humanPlayer} isCurrentPlayer={currentPlayerIndex === humanPlayer.id - 1} selectedCards={selectedCards} onCardClick={handleCardClick} />}
                        </div>
                    </div>
                    <UICard className="w-full max-w-lg mx-auto mt-2">
                        <CardContent className="p-2 flex justify-center items-center gap-2">
                            <Button onClick={handleMeld} disabled={!canMeld} size="sm" variant="secondary">Meld Cards</Button>
                            <Button onClick={handleDiscard} disabled={!canDiscard} size="sm">Discard</Button>
                            <CombinationHintDialog playerHand={humanPlayer?.hand || []} discardPile={discardPile}>
                                <Button variant="outline" size="sm"><BrainCircuit className="mr-2 h-4 w-4" /> Get Hint</Button>
                            </CombinationHintDialog>
                        </CardContent>
                    </UICard>
                </motion.div>
            )}
        </AnimatePresence>
        
        <AlertDialog open={gameState === 'round-over'}>
            <AlertDialogContent>
                <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2"><Crown className="text-accent"/>{roundWinner?.name} wins the round!</AlertDialogTitle>
                <AlertDialogDescription>Scores have been updated based on cards remaining in hand. Ready for the next round?</AlertDialogDescription>
                </AlertDialogHeader>
                <div className="my-4">
                    <h3 className="font-bold mb-2 text-center">Scores</h3>
                    <div className="grid grid-cols-2 gap-2 text-center">
                    {players.map(p => (
                        <div key={p.id} className="p-2 bg-muted rounded-md">
                            <p className="font-semibold">{p.name}</p>
                            <p className="text-lg">{p.score} points</p>
                        </div>
                    ))}
                    </div>
                </div>
                <AlertDialogFooter>
                    <Button variant="outline" onClick={handleRestartGame}>End Game</Button>
                    <AlertDialogAction onClick={handleNewRound}>Next Round</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

    </main>
  );
}
