'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { adminUploadReasoning } from '@/ai/flows/admin-upload-reasoning';
import { useToast } from '@/hooks/use-toast';
import { Badge } from './ui/badge';
import { Loader2, FileUp, Sparkles, FileText, ClipboardList, Users, Utensils, Building2 } from 'lucide-react';
import type { Document, DocumentCategory } from '@/lib/types';

interface UploadDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onUploadComplete: (newDocument: Document) => void;
}

const categoryIcons = {
  'Inventory': ClipboardList,
  'Customer Order': FileText,
  'Staff Schedule': Users,
  'Menu': Utensils,
  'Internal': Building2,
};

export function UploadDialog({ isOpen, setIsOpen, onUploadComplete }: UploadDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [fileDataUri, setFileDataUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedCategories, setSuggestedCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory | null>(null);
  const [documentName, setDocumentName] = useState('');
  const [description, setDescription] = useState('');
  const { toast } = useToast();

  const resetState = () => {
    setFile(null);
    setFileDataUri(null);
    setIsLoading(false);
    setSuggestedCategories([]);
    setSelectedCategory(null);
    setDocumentName('');
    setDescription('');
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const currentFile = event.target.files?.[0];
    if (!currentFile) return;

    resetState();
    setFile(currentFile);
    setDocumentName(currentFile.name.replace(/\.[^/.]+$/, ''));
    setIsLoading(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const dataUri = reader.result as string;
      setFileDataUri(dataUri);
      try {
        const result = await adminUploadReasoning({
          fileDataUri: dataUri,
          fileName: currentFile.name,
        });
        setSuggestedCategories(result.suggestedCategories);
      } catch (error) {
        console.error(error);
        toast({
          title: 'AI Analysis Failed',
          description: 'Could not suggest categories for the uploaded file.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsDataURL(currentFile);
  };

  const handleUpload = () => {
    if (!file || !selectedCategory || !documentName || !description) {
      toast({
        title: 'Missing Information',
        description: 'Please fill out all fields and select a category.',
        variant: 'destructive',
      });
      return;
    }

    const newDocument: Document = {
      id: new Date().toISOString(),
      name: documentName,
      category: selectedCategory,
      description,
      lastUpdated: new Date().toISOString().split('T')[0],
      url: '#', // Placeholder URL
      icon: categoryIcons[selectedCategory] || FileText,
    };

    onUploadComplete(newDocument);
    toast({
      title: 'Upload Successful',
      description: `"${documentName}" has been added to the catalog.`,
    });
    setIsOpen(false);
    resetState();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) resetState();
      setIsOpen(open);
    }}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Upload New Document</DialogTitle>
          <DialogDescription>
            Select a file and our AI will suggest categories. Confirm the details to add it to the catalog.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid w-full items-center gap-2">
            <Label htmlFor="document-file">Document File</Label>
            <div className="relative">
                <Input id="document-file" type="file" className="pl-12" onChange={handleFileChange} />
                <FileUp className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>
          </div>
          
          {(isLoading || suggestedCategories.length > 0) && (
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-accent" />
                AI Suggested Categories
              </Label>
              {isLoading ? (
                <div className="flex items-center space-x-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing document...</span>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {suggestedCategories.map((cat, index) => (
                    <Badge
                      key={index}
                      variant={selectedCategory === cat ? 'default' : 'secondary'}
                      onClick={() => setSelectedCategory(cat as DocumentCategory)}
                      className="cursor-pointer transition-all hover:scale-105"
                    >
                      {cat}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}

          {file && (
            <>
              <div className="grid w-full items-center gap-2">
                <Label htmlFor="document-name">Document Name</Label>
                <Input
                  id="document-name"
                  value={documentName}
                  onChange={(e) => setDocumentName(e.target.value)}
                />
              </div>
              <div className="grid w-full items-center gap-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="A short description of the document"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button onClick={handleUpload} disabled={!file || !selectedCategory}>Upload Document</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
