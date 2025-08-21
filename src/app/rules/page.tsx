import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Award, Drama, Repeat, Scale, Ghost, MicOff, Shield, Fingerprint, FileQuestion, Users, Home } from 'lucide-react';

export default function RulesPage() {
  return (
    <main className="bg-background text-foreground min-h-screen font-body flex flex-col items-center p-4 sm:p-8">
      <div className="w-full max-w-4xl">
        <h1 className="text-5xl md:text-7xl font-headline text-primary my-8 text-center">Règles du jeu</h1>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Award className="text-accent"/> Système de Points</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p>Les points sont attribués à la fin de chaque manche pour récompenser les gagnants.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-secondary/30 rounded-lg border">
                <h3 className="font-bold text-lg flex items-center gap-2"><Users className="text-blue-500" /> Victoire des Civils</h3>
                <p>Si les Civils réussissent à éliminer tous les Undercovers et Mr. White, chaque Civil encore en jeu gagne <strong>1 point</strong>.</p>
              </div>
              <div className="p-4 bg-secondary/30 rounded-lg border">
                <h3 className="font-bold text-lg flex items-center gap-2"><Fingerprint className="text-red-500" /> Victoire des Menteurs</h3>
                <p>Si les Undercovers et Mr. White sont au moins aussi nombreux que les Civils, leur équipe gagne. Chaque membre de l'équipe encore en jeu gagne <strong>2 points</strong>.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">Les Rôles de Base</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="p-4 bg-secondary/30 rounded-lg border">
                <h3 className="font-bold text-lg flex items-center gap-2"><Shield className="text-blue-500"/> Civil</h3>
                <p>Reçoit un mot. L'objectif est de trouver et d'éliminer les Undercovers et Mr. White.</p>
              </div>
               <div className="p-4 bg-secondary/30 rounded-lg border">
                <h3 className="font-bold text-lg flex items-center gap-2"><Fingerprint className="text-red-500"/> Undercover</h3>
                <p>Reçoit un mot légèrement différent de celui des Civils. L'objectif est de survivre et de bluffer pour ne pas être démasqué.</p>
              </div>
             <div className="p-4 bg-secondary/30 rounded-lg border">
                <h3 className="font-bold text-lg flex items-center gap-2"><FileQuestion className="text-gray-400"/> Mr. White</h3>
                <p>Ne reçoit aucun mot. Doit deviner le mot des Civils pour gagner.</p>
              </div>
          </CardContent>
        </Card>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">Les Rôles Spéciaux</CardTitle>
            <CardDescription>Un joueur par partie reçoit un rôle spécial en plus de son rôle de base, ajoutant une nouvelle dimension au jeu.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-secondary/30 rounded-lg border">
                <h3 className="font-bold text-lg flex items-center gap-2"><Drama className="text-yellow-500"/> Le Fou de Joie</h3>
                <p>Gagne <strong>4 points bonus</strong> s'il est éliminé dès le premier tour de vote !</p>
            </div>
            <div className="p-4 bg-secondary/30 rounded-lg border">
                <h3 className="font-bold text-lg flex items-center gap-2"><Repeat className="text-green-500"/> Le Boomerang</h3>
                <p>La première fois qu'il est la cible majoritaire des votes, il n'est pas éliminé. Les votes se retournent contre ceux qui ont voté pour lui !</p>
            </div>
             <div className="p-4 bg-secondary/30 rounded-lg border">
                <h3 className="font-bold text-lg flex items-center gap-2"><Scale className="text-purple-500"/> Déesse de la Justice</h3>
                <p>En cas d'égalité lors d'un vote, c'est elle qui tranche et décide qui sera éliminé, même si elle a déjà été éliminée.</p>
            </div>
             <div className="p-4 bg-secondary/30 rounded-lg border">
                <h3 className="font-bold text-lg flex items-center gap-2"><Ghost className="text-indigo-500"/> Le Fantôme</h3>
                <p>Même après son élimination, il continue de participer aux votes à chaque tour.</p>
            </div>
            <div className="p-4 bg-secondary/30 rounded-lg border md:col-span-2">
                <h3 className="font-bold text-lg flex items-center gap-2"><MicOff className="text-orange-500"/> Mr. Meme</h3>
                <p>À chaque tour, un joueur (choisi au hasard) est réduit au silence et doit décrire son mot en utilisant uniquement des gestes et des mimes.</p>
            </div>
          </CardContent>
        </Card>
        
        <div className="text-center mt-8">
            <Button asChild size="lg">
                <Link href="/">
                    <Home className="mr-2"/>
                    Retour à l'accueil
                </Link>
            </Button>
        </div>
      </div>
    </main>
  );
}
