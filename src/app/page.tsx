'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import type { GameState, Player, Role, SpecialRole } from '@/types';
import { Button } from '@/components/ui/button';
import { Card as UICard, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Eye, Users, Shield, Fingerprint, Crown, FileQuestion, Smartphone, CheckCircle, Drama, Repeat, Scale, Ghost, MicOff, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const WORD_PAIRS = [
  { civilian: 'Salsa', undercover: 'Bachata' },
  { civilian: 'Plage', undercover: 'Désert' },
  { civilian: 'Chat', undercover: 'Tigre' },
  { civilian: 'Café', undercover: 'Thé' },
  { civilian: 'Lune', undercover: 'Soleil' },
  { civilian: 'Crêpe', undercover: 'Galette' },
  { civilian: 'Biniou', undercover: 'Bombarde' },
  { civilian: 'Menhir', undercover: 'Dolmen' },
  { civilian: 'Cidre', undercover: 'Chouchen' },
  { civilian: 'Fest-noz', undercover: 'Pardon' },
];

const MIN_PLAYERS = 3;
const SPECIAL_ROLES: SpecialRole[] = ['Fou de Joie', 'Boomerang', 'Déesse de la Justice', 'Fantôme', 'Mr. Meme'];

export default function UndercoverGamePage() {
  const [gameState, setGameState] = useState<GameState>('setup');
  const [players, setPlayers] = useState<Player[]>([]);
  const [civilianWord, setCivilianWord] = useState('');
  const [undercoverWord, setUndercoverWord] = useState('');
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [roundDescriptions, setRoundDescriptions] = useState<string[]>([]);
  const [votes, setVotes] = useState<Record<number, number>>({});
  const [eliminatedPlayer, setEliminatedPlayer] = useState<Player | null>(null);
  const [winner, setWinner] = useState<string | null>(null);
  const [roleRevealIndex, setRoleRevealIndex] = useState(0);
  const [isRoleVisible, setIsRoleVisible] = useState(false);
  const [hideRole, setHideRole] = useState(false);
  const [firstElimination, setFirstElimination] = useState(true);
  const [tieBreakPlayer, setTieBreakPlayer] = useState<Player | null>(null);
  const [playersInTie, setPlayersInTie] = useState<Player[]>([]);
  const [playerToMime, setPlayerToMime] = useState<number | null>(null);
  const [boomerangEffect, setBoomerangEffect] = useState(false);
  
  const { toast } = useToast();

  const humanPlayer = useMemo(() => players.find(p => p.isHuman), [players]);

  const initializePlayers = useCallback(() => {
    setPlayers([
      { id: 1, name: 'Clément', role: null, specialRole: null, word: null, isHuman: true, isEliminated: false, score: 0 },
      { id: 2, name: 'Julie', role: null, specialRole: null, word: null, isHuman: false, isEliminated: false, score: 0 },
      { id: 3, name: 'Julien', role: null, specialRole: null, word: null, isHuman: false, isEliminated: false, score: 0 },
      { id: 4, name: 'Camille', role: null, specialRole: null, word: null, isHuman: false, isEliminated: false, score: 0 },
    ]);
  }, []);

  useEffect(() => {
    initializePlayers();
  }, [initializePlayers]);

  const assignRolesAndWords = useCallback(() => {
    const wordPair = WORD_PAIRS[Math.floor(Math.random() * WORD_PAIRS.length)];
    setCivilianWord(wordPair.civilian);
    setUndercoverWord(wordPair.undercover);

    let assignedRoles: Role[] = ['Civilian', 'Civilian', 'Undercover', 'Mr. White'];
    for (let i = assignedRoles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [assignedRoles[i], assignedRoles[j]] = [assignedRoles[j], assignedRoles[i]];
    }
    
    const specialRolePlayerIndex = Math.floor(Math.random() * players.length);
    const assignedSpecialRole = SPECIAL_ROLES[Math.floor(Math.random() * SPECIAL_ROLES.length)];

    const shuffledPlayers = [...players].sort(() => Math.random() - 0.5);

    const newPlayers = shuffledPlayers.map((player, index) => {
        const role = assignedRoles[index];
        const specialRole = index === specialRolePlayerIndex ? assignedSpecialRole : null;
        let word: string | null = null;
        if (role === 'Civilian') word = wordPair.civilian;
        if (role === 'Undercover') word = wordPair.undercover;
        return { ...player, role, specialRole, word, isEliminated: false, isBoomerangProtected: specialRole === 'Boomerang' };
    });

    setPlayers(newPlayers);
    if(assignedSpecialRole === 'Mr. Meme') {
        const activePlayers = newPlayers.filter(p => !p.isEliminated);
        const playerToMimeId = activePlayers[Math.floor(Math.random() * activePlayers.length)].id;
        setPlayerToMime(playerToMimeId);
    } else {
        setPlayerToMime(null);
    }
  }, [players]);

  const handleStartGame = () => {
    assignRolesAndWords();
    setGameState('reveal');
    setCurrentPlayerIndex(0);
    setRoundDescriptions([]);
    setVotes({});
    setEliminatedPlayer(null);
    setWinner(null);
    setRoleRevealIndex(0);
    setIsRoleVisible(false);
    setFirstElimination(true);
    setBoomerangEffect(false);
  };
  
  const handleShowRole = () => setIsRoleVisible(true);

  const handleNextPlayerReveal = () => {
    if (roleRevealIndex < players.length - 1) {
      setRoleRevealIndex(prev => prev + 1);
      setIsRoleVisible(false);
    } else {
      setGameState('describe');
    }
  }

  const handleDescriptionSubmit = (description: string) => {
    const newDescriptions = [...roundDescriptions, description];
    setRoundDescriptions(newDescriptions);
    
    if(newDescriptions.length === players.filter(p => !p.isEliminated).length) {
        setGameState('vote');
    } else {
        setCurrentPlayerIndex((prev) => (prev + 1) % players.length)
    }
  };
  
  const processVotes = useCallback((currentVotes: Record<number, number>) => {
      let voteCounts = Object.entries(currentVotes).map(([playerId, count]) => ({playerId: parseInt(playerId), count}));
      voteCounts.sort((a,b) => b.count - a.count);

      const maxVotes = voteCounts[0]?.count || 0;
      const tiedPlayers = voteCounts.filter(p => p.count === maxVotes);
      
      const goddess = players.find(p => p.specialRole === 'Déesse de la Justice');
      
      if(tiedPlayers.length > 1 && goddess) {
          setPlayersInTie(players.filter(p => tiedPlayers.some(tp => tp.playerId === p.id)));
          setTieBreakPlayer(goddess);
          setGameState('tie-break');
          return;
      }
      
      let playerToEliminateId = tiedPlayers[0]?.playerId;
      
      if(playerToEliminateId === undefined) {
          // No votes cast, just move on
          handleNextRound();
          return;
      }
      
      let playerToEliminate = players.find(p => p.id === playerToEliminateId)!;

      if (playerToEliminate.isBoomerangProtected) {
          setBoomerangEffect(true);
          const voters = players.filter(p => (votes as any)[p.id] === playerToEliminateId);
          const newVotes = { ...currentVotes };
          voters.forEach(voter => {
              newVotes[voter.id] = (newVotes[voter.id] || 0) + 1;
          });
          
          let playersToUpdate = players.map(p => p.id === playerToEliminateId ? { ...p, isBoomerangProtected: false } : p);
          setPlayers(playersToUpdate);

          processVotes(newVotes); // Re-process with bounced votes
          return;
      }


      let playersToUpdate = players.map(p => p.id === playerToEliminateId ? {...p, isEliminated: true} : p);

      if(firstElimination && playerToEliminate.specialRole === 'Fou de Joie'){
          playersToUpdate = playersToUpdate.map(p => p.id === playerToEliminateId ? {...p, score: p.score + 4} : p);
          toast({ title: "Fou de Joie!", description: `${playerToEliminate.name} gagne 4 points bonus !` });
      }

      setEliminatedPlayer(playerToEliminate);
      setPlayers(playersToUpdate);
      setFirstElimination(false);
      setGameState('eliminated');
  }, [players, firstElimination, toast, votes]);

  const handleVote = (voterId: number, votedPlayerId: number) => {
    // In a real multi-player game, you'd track who voted for whom.
    // For this single-device simulation, we just tally up.
    const newVotes = {...votes};
    newVotes[votedPlayerId] = (newVotes[votedPlayerId] || 0) + 1;
    setVotes(newVotes);

    const activePlayers = players.filter(p => !p.isEliminated && p.specialRole !== 'Fantôme');
    const ghosts = players.filter(p => p.isEliminated && p.specialRole === 'Fantôme');
    const totalVoters = activePlayers.length + ghosts.length;
    
    const votesCast = Object.values(newVotes).reduce((a,b) => a+b, 0);

    if (votesCast === totalVoters) {
        processVotes(newVotes);
    }
  };
  
  const handleTieBreakVote = (votedPlayerId: number) => {
    let playerToEliminate = players.find(p => p.id === votedPlayerId)!;
    setEliminatedPlayer(playerToEliminate);
        
    const newPlayers = players.map(p => p.id === votedPlayerId ? {...p, isEliminated: true} : p);
    setPlayers(newPlayers);
    
    setGameState('eliminated');
  }

  const checkWinCondition = useCallback(() => {
    const activePlayers = players.filter(p => !p.isEliminated);
    const activeCivilians = activePlayers.filter(p => p.role === 'Civilian');
    const activeUndercovers = activePlayers.filter(p => p.role === 'Undercover');
    const activeMrWhites = activePlayers.filter(p => p.role === 'Mr. White');
    
    let isGameOver = false;
    let newWinner: string | null = null;
    let playersToUpdate = [...players];

    if (activeUndercovers.length === 0 && activeMrWhites.length === 0) {
        newWinner = 'Les Civils';
        isGameOver = true;
        playersToUpdate = playersToUpdate.map(p => 
            p.role === 'Civilian' && !p.isEliminated ? { ...p, score: p.score + 1 } : p
        );
    }
    
    if (activeCivilians.length <= 1 && !isGameOver) {
        newWinner = 'Les Undercovers et Mr. White';
        isGameOver = true;
        playersToUpdate = playersToUpdate.map(p => 
            (p.role === 'Undercover' || p.role === 'Mr. White') && !p.isEliminated ? { ...p, score: p.score + 2 } : p
        );
    }

    if(isGameOver) {
        setWinner(newWinner);
        setPlayers(playersToUpdate);
    }
    return isGameOver;
  }, [players]);

  const handleNextRound = () => {
    if(checkWinCondition()) {
        setGameState('game-over');
    } else {
        setGameState('describe');
        setCurrentPlayerIndex(0);
        setRoundDescriptions([]);
        setVotes({});
        setEliminatedPlayer(null);
        setBoomerangEffect(false);

        if(players.some(p => p.specialRole === 'Mr. Meme' && !p.isEliminated)){
            const activePlayers = players.filter(p => !p.isEliminated);
            const playerToMimeId = activePlayers[Math.floor(Math.random() * activePlayers.length)].id;
            setPlayerToMime(playerToMimeId);
        }
    }
  }

  const handleRestartGame = () => {
      const resetPlayers = players.map(p => ({
          ...p,
          role: null,
          specialRole: null,
          word: null,
          isEliminated: false,
      }));
      setPlayers(resetPlayers);
      setGameState('setup');
  }

  const renderRoleIcon = (role: Role | null, forceShow = false) => {
    if (hideRole && !forceShow && (role === 'Civilian' || role === 'Undercover')) {
        return <Users className="w-8 h-8 text-gray-400" />
    }
    switch(role) {
        case 'Civilian': return <Shield className="w-8 h-8 text-blue-500"/>;
        case 'Undercover': return <Fingerprint className="w-8 h-8 text-red-500"/>;
        case 'Mr. White': return <FileQuestion className="w-8 h-8 text-gray-400"/>;
        default: return <Users className="w-8 h-8" />
    }
  }

  const renderSpecialRoleIcon = (specialRole: SpecialRole | null) => {
    switch(specialRole) {
        case 'Fou de Joie': return <Drama className="w-6 h-6 text-yellow-500" title="Fou de Joie"/>;
        case 'Boomerang': return <Repeat className="w-6 h-6 text-green-500" title="Boomerang"/>;
        case 'Déesse de la Justice': return <Scale className="w-6 h-6 text-purple-500" title="Déesse de la Justice"/>;
        case 'Fantôme': return <Ghost className="w-6 h-6 text-indigo-500" title="Fantôme"/>;
        case 'Mr. Meme': return <MicOff className="w-6 h-6 text-orange-500" title="Mr. Meme"/>;
        default: return null;
    }
  }
  
  const getPlayerRoleDisplay = (player: Player) => {
    if (hideRole && (player.role === 'Civilian' || player.role === 'Undercover')) {
        return 'Rôle Caché';
    }
    return player.role;
  }

  if (players.length === 0) {
    return <div className="flex items-center justify-center min-h-screen bg-background"><Users className="w-12 h-12 animate-pulse text-primary" /></div>;
  }
  
  return (
    <main className="bg-background text-foreground min-h-screen font-body flex flex-col items-center justify-center p-4">
        <AnimatePresence mode="wait">
        {gameState === 'setup' && (
            <motion.div
                key="setup"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center justify-center text-center"
            >
                <Eye className="w-24 h-24 text-accent" />
                <h1 className="text-6xl md:text-8xl font-headline text-primary my-4">Sous Couverture</h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8">
                    Un jeu de déduction sociale et de bluff. Découvrez qui sont vos alliés et démasquez les autres !
                </p>
                <UICard className="w-full max-w-sm mb-8">
                    <CardHeader>
                        <CardTitle>Scores des Joueurs</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-2 text-left">
                            {players.map(player => (
                                <li key={player.id} className="flex justify-between items-center">
                                    <span className="flex items-center gap-2">
                                      {player.name}
                                      {renderSpecialRoleIcon(player.specialRole)}
                                    </span>
                                    <span className="font-bold text-primary">{player.score} pts</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </UICard>
                 <div className="flex items-center space-x-2 mb-4">
                    <Switch id="hide-role-switch" checked={hideRole} onCheckedChange={setHideRole} />
                    <Label htmlFor="hide-role-switch">Ne pas montrer les rôles (Civil/Undercover)</Label>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                    <Button size="lg" onClick={handleStartGame} disabled={players.length < MIN_PLAYERS}>
                        <Users className="mr-2"/>
                        Commencer la partie ({players.length} joueurs)
                    </Button>
                     <Button size="lg" variant="outline" asChild>
                        <Link href="/rules">
                            <HelpCircle className="mr-2" />
                            Règles du jeu
                        </Link>
                    </Button>
                </div>
            </motion.div>
        )}

        {gameState === 'reveal' && (
            <motion.div
                key="reveal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center text-center w-full max-w-md"
            >
                <UICard className="w-full">
                    <CardHeader>
                        <CardTitle>Révélation des Rôles</CardTitle>
                        <CardDescription>Passez le téléphone à chaque joueur pour qu'il découvre son rôle secrètement.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center gap-4">
                        {!isRoleVisible ? (
                             <div className="flex flex-col items-center gap-4">
                                <Smartphone className="w-16 h-16 text-primary"/>
                                <p className="text-xl font-semibold">Passez le téléphone à</p>
                                <p className="text-3xl font-bold text-accent">{players[roleRevealIndex].name}</p>
                                <Button onClick={handleShowRole} size="lg"><Eye className="mr-2"/>Voir mon rôle</Button>
                             </div>
                        ) : (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
                                <p className="text-lg">Voici votre rôle, <strong>{players[roleRevealIndex].name}</strong>.</p>
                                <div className="flex justify-center items-center gap-4 my-4">
                                  {renderRoleIcon(players[roleRevealIndex].role)}
                                  {players[roleRevealIndex].specialRole && (<>
                                    <span className="text-2xl">+</span>
                                    {renderSpecialRoleIcon(players[roleRevealIndex].specialRole)}
                                  </>)}
                                </div>
                                <p className="text-2xl font-bold">{getPlayerRoleDisplay(players[roleRevealIndex])}</p>
                                {players[roleRevealIndex].specialRole && <p className='text-xl font-semibold text-purple-400'>{players[roleRevealIndex].specialRole}</p>}
                                <p className="text-4xl font-bold text-accent mt-2">{players[roleRevealIndex].word || '???'}</p>
                                <Button onClick={handleNextPlayerReveal} className="mt-6" size="lg">
                                   <CheckCircle className="mr-2"/>
                                   {roleRevealIndex < players.length - 1 ? "Cacher et passer au suivant" : "Commencer la partie"}
                                </Button>
                            </motion.div>
                        )}
                    </CardContent>
                </UICard>
            </motion.div>
        )}

        {gameState === 'describe' && (
            <motion.div key="describe" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl">
                <h2 className="text-3xl font-bold text-center mb-4">Tour de Description</h2>
                <p className="text-center text-muted-foreground mb-8">C'est au tour de <strong>{players[currentPlayerIndex].name}</strong> de donner un indice.</p>
                {playerToMime === players[currentPlayerIndex].id && (
                    <div className="text-center p-4 rounded-lg bg-accent/20 border border-accent mb-4">
                        <MicOff className="w-8 h-8 mx-auto text-accent"/>
                        <p className="font-bold text-accent">Mr. Meme a frappé !</p>
                        <p>{players[currentPlayerIndex].name}, vous devez mimer votre mot !</p>
                    </div>
                )}
                <div className="text-center">
                    <Button onClick={() => handleDescriptionSubmit('Un indice')}>Soumettre (simulation)</Button>
                </div>
                 <div className="mt-8">
                    <h3 className="font-bold">Indices déjà donnés :</h3>
                    <ul className="list-disc pl-5">
                        {roundDescriptions.map((desc, i) => <li key={i}>{desc}</li>)}
                    </ul>
                </div>
            </motion.div>
        )}
        
        {gameState === 'vote' && (
             <motion.div key="vote" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-2xl">
                <h2 className="text-3xl font-bold text-center mb-4">Votez !</h2>
                <p className="text-center text-muted-foreground mb-8">Discutez et votez pour éliminer le joueur que vous suspectez. C'est au tour de <strong>{players.filter(p => !p.isEliminated || p.specialRole === 'Fantôme')[Object.keys(votes).length]?.name || ''}</strong> de voter.</p>
                <div className="grid grid-cols-2 gap-4">
                    {players.filter(p => !p.isEliminated).map(player => (
                        <Button key={player.id} onClick={() => handleVote(players[0].id, player.id)} variant="outline" size="lg" className="h-20">
                           {player.name}
                        </Button>
                    ))}
                </div>
            </motion.div>
        )}
        </AnimatePresence>

        <AlertDialog open={gameState === 'eliminated'}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">Joueur Éliminé !</AlertDialogTitle>
                    {boomerangEffect && <AlertDialogDescription><strong>BOOMERANG !</strong> Les votes ont été retournés !</AlertDialogDescription>}
                    <AlertDialogDescription>
                       <strong>{eliminatedPlayer?.name}</strong> a été éliminé. Son rôle était :
                    </AlertDialogDescription>
                </AlertDialogHeader>
                 <div className="flex flex-col items-center gap-2 my-4">
                    <div className='flex items-center gap-4'>
                      {eliminatedPlayer && renderRoleIcon(eliminatedPlayer.role, true)}
                      {eliminatedPlayer?.specialRole && renderSpecialRoleIcon(eliminatedPlayer.specialRole)}
                    </div>
                    <p className="text-2xl font-bold">{eliminatedPlayer?.role}</p>
                    {eliminatedPlayer?.specialRole && <p className="text-lg font-semibold">{eliminatedPlayer.specialRole}</p>}
                 </div>
                <AlertDialogFooter>
                    <AlertDialogAction onClick={handleNextRound}>Tour Suivant</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={gameState === 'tie-break'}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2"><Scale/>Égalité !</AlertDialogTitle>
                    <AlertDialogDescription>
                       La Déesse de la Justice, <strong>{tieBreakPlayer?.name}</strong>, doit décider qui éliminer.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                 <div className="grid grid-cols-2 gap-4 my-4">
                    {playersInTie.map(player => (
                        <Button key={player.id} onClick={() => handleTieBreakVote(player.id)} variant="destructive" size="lg" className="h-20">
                            Éliminer {player.name}
                        </Button>
                    ))}
                </div>
            </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={gameState === 'game-over'}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2"><Crown className="text-accent"/>Fin de la partie !</AlertDialogTitle>
                </AlertDialogHeader>
                <div className="my-4 text-center">
                    <p className="text-xl mb-4">L'équipe gagnante est :</p>
                    <p className="text-3xl font-bold text-primary">{winner}</p>
                    <div className="mt-4 text-left text-sm space-y-2">
                        <p>Mot des civils: <strong>{civilianWord}</strong></p>
                        <p>Mot des Undercover: <strong>{undercoverWord}</strong></p>
                    </div>
                </div>
                <AlertDialogFooter>
                    <AlertDialogAction onClick={handleRestartGame}>Rejouer</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </main>
  );
}
