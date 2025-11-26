import type { Document } from '@/lib/types';
import { DocumentCard } from './document-card';
import { FileQuestion } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

interface DocumentCatalogProps {
  documents: Document[];
  loading: boolean;
}

export function DocumentCatalog({ documents, loading }: DocumentCatalogProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex flex-col space-y-3">
            <Skeleton className="h-[125px] w-full rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 px-4 border-2 border-dashed rounded-lg">
        <FileQuestion className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Documents Found</h2>
        <p className="text-muted-foreground max-w-sm">
          Sorry, we couldn't find any documents matching your search or filter. Try adjusting your criteria or uploading a new document.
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
