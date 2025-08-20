'use client';

import { useState, type ReactNode } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { getCombinationHints } from '@/ai/flows/combination-hints';
import type { Card } from '@/types';
import { getCardString } from '@/lib/game-logic';
import { Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface CombinationHintDialogProps {
  children: ReactNode;
  playerHand: Card[];
  discardPile: Card[];
}

export function CombinationHintDialog({ children, playerHand, discardPile }: CombinationHintDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hint, setHint] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const fetchHint = async () => {
    if (playerHand.length === 0) {
      toast({
        variant: 'destructive',
        title: 'No cards in hand',
        description: 'Cannot get a hint without any cards.',
      });
      return;
    }
    
    setIsLoading(true);
    setHint('');
    try {
      const handAsStrings = playerHand.map(getCardString);
      const discardAsStrings = discardPile.slice(0, 3).map(getCardString);

      const result = await getCombinationHints({ playerHand: handAsStrings, discardPile: discardAsStrings });
      setHint(result.hint);
    } catch (error) {
      console.error('Error getting hint:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not fetch a hint at this time.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      fetchHint();
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>AI Combination Hint</DialogTitle>
          <DialogDescription>
            Let our AI assistant help you find potential melds in your hand.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {isLoading && (
            <div className="flex items-center justify-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p>Analyzing your hand...</p>
            </div>
          )}
          {hint && (
            <Alert className="bg-accent/20 border-accent">
                <AlertTitle>Suggestion</AlertTitle>
                <AlertDescription>{hint}</AlertDescription>
            </Alert>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
