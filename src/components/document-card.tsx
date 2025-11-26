import { Download, Calendar } from 'lucide-react';
import type { Document } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface DocumentCardProps {
  document: Document;
}

export function DocumentCard({ document }: DocumentCardProps) {
  const Icon = document.icon;

  return (
    <Card className="flex flex-col h-full transition-transform transform-gpu hover:-translate-y-1 hover:shadow-xl duration-300">
      <CardHeader className="flex-row items-start gap-4 space-y-0 pb-4">
        <div className="bg-primary/10 p-3 rounded-lg">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1">
          <CardTitle className="text-lg leading-tight">{document.name}</CardTitle>
          <Badge variant="secondary" className="mt-1">{document.category}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <CardDescription>{document.description}</CardDescription>
      </CardContent>
      <CardFooter className="flex justify-between items-center text-sm text-muted-foreground pt-4 border-t">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4" />
          <span>{new Date(document.lastUpdated).toLocaleDateString()}</span>
        </div>
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <a href={document.url} download>
                        <Button size="sm" variant="outline">
                            <Download className="mr-2 h-4 w-4" />
                            Download
                        </Button>
                    </a>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Download {document.name}</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
      </CardFooter>
    </Card>
  );
}
