'use client';

import { useState, useMemo, useCallback } from 'react';
import { PlusCircle, Search, FileText, ClipboardList, Users, Utensils, Building2 } from 'lucide-react';
import type { Document, DocumentCategory } from '@/lib/types';
import { DocumentCatalog } from '@/components/document-catalog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/use-auth';
import { UploadDialog } from '@/components/upload-dialog';
import { Button } from '@/components/ui/button';
import { useCollection } from '@/firebase';
import { collection, orderBy, query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

const categories: ['All', ...DocumentCategory[]] = ['All', 'Inventory', 'Customer Order', 'Staff Schedule', 'Menu', 'Internal'];

const categoryIcons = {
  'Inventory': ClipboardList,
  'Customer Order': FileText,
  'Staff Schedule': Users,
  'Menu': Utensils,
  'Internal': Building2,
};

export default function DashboardPage() {
  const firestore = useFirestore();
  const documentsRef = collection(firestore, 'documents');
  const documentsQuery = query(documentsRef, orderBy('createdAt', 'desc'));
  const { data: documents, loading } = useCollection<Document>(documentsQuery);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<DocumentCategory | 'All'>('All');
  const [isUploadDialogOpen, setUploadDialogOpen] = useState(false);
  const { user } = useAuth();
  
  const documentsWithIcons = useMemo(() => {
    return documents?.map(doc => ({
      ...doc,
      icon: categoryIcons[doc.category] || FileText,
    })) || [];
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    return documentsWithIcons
      .filter(doc => {
        if (filterCategory === 'All') return true;
        return doc.category === filterCategory;
      })
      .filter(doc => {
        if (searchTerm === '') return true;
        return (
          doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (doc.description && doc.description.toLowerCase().includes(searchTerm.toLowerCase()))
        );
      });
  }, [documentsWithIcons, searchTerm, filterCategory]);

  return (
    <>
      <div className="container mx-auto py-8 px-4 md:px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Document Catalog</h1>
            <p className="text-muted-foreground">Find and download all necessary restaurant forms.</p>
          </div>
          {user?.role === 'admin' && (
             <Button onClick={() => setUploadDialogOpen(true)} className="bg-accent text-accent-foreground hover:bg-accent/90">
                <PlusCircle className="mr-2 h-4 w-4" />
                Upload New Document
            </Button>
          )}
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4 mb-8 p-4 bg-card rounded-lg border">
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search documents by name or description..."
              className="w-full pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="w-full md:w-auto md:min-w-[200px]">
            <Select
              value={filterCategory}
              onValueChange={(value: DocumentCategory | 'All') => setFilterCategory(value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DocumentCatalog documents={filteredDocuments} loading={loading} />
      </div>
      {user?.role === 'admin' && (
        <UploadDialog
          isOpen={isUploadDialogOpen}
          setIsOpen={setUploadDialogOpen}
        />
      )}
    </>
  );
}
