import type { Document } from '@/lib/types';
import { DocumentCard } from './document-card';
import { FileQuestion } from 'lucide-react';

interface DocumentCatalogProps {
  documents: Document[];
}

export function DocumentCatalog({ documents }: DocumentCatalogProps) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 px-4 border-2 border-dashed rounded-lg">
        <FileQuestion className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Documents Found</h2>
        <p className="text-muted-foreground max-w-sm">
          Sorry, we couldn't find any documents matching your search or filter. Try adjusting your criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {documents.map(doc => (
        <DocumentCard key={doc.id} document={doc} />
      ))}
    </div>
  );
}
