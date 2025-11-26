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
import { Loader2, FileUp, Sparkles } from 'lucide-react';
import type { Document, DocumentCategory } from '@/lib/types';
import { useFirestore } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useAuth } from '@/hooks/use-auth';

interface UploadDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function UploadDialog({ isOpen, setIsOpen }: UploadDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [fileDataUri, setFileDataUri] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [suggestedCategories, setSuggestedCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory | null>(null);
  const [documentName, setDocumentName] = useState('');
  const [description, setDescription] = useState('');
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useAuth();
  
  const isFirebaseConfigured = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

  const resetState = () => {
    setFile(null);
    setFileDataUri(null);
    setIsAiLoading(false);
    setIsUploading(false);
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
    
    if (!isFirebaseConfigured) {
      setSuggestedCategories(['Inventory', 'Customer Order', 'Staff Schedule']);
      return;
    }
    
    setIsAiLoading(true);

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
        setIsAiLoading(false);
      }
    };
    reader.readAsDataURL(currentFile);
  };

  const handleUpload = async () => {
    if (!file || !selectedCategory || !documentName || !description) {
      toast({
        title: 'Missing Information',
        description: 'Please fill out all fields and select a category.',
        variant: 'destructive',
      });
      return;
    }
    
    // If firebase is not configured, simulate the upload for UI/UX purposes.
    if (!isFirebaseConfigured || !firestore || !user) {
      setIsUploading(true);
      setTimeout(() => {
        toast({
          title: 'Simulated Upload Successful',
          description: `This is a mock upload. Please configure Firebase to enable real uploads.`,
        });
        setIsUploading(false);
        setIsOpen(false);
        resetState();
      }, 1500);
      return;
    }

    setIsUploading(true);
    try {
      // 1. Upload file to Firebase Storage
      const storage = getStorage();
      const storageRef = ref(storage, `documents/${user.uid}/${Date.now()}-${file.name}`);
      const uploadResult = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(uploadResult.ref);

      // 2. Add document metadata to Firestore
      const documentsCollection = collection(firestore, 'documents');
      await addDoc(documentsCollection, {
        name: documentName,
        category: selectedCategory,
        description,
        url: downloadURL,
        lastUpdated: new Date().toISOString().split('T')[0],
        createdAt: serverTimestamp(),
        uploaderUid: user.uid,
      });

      toast({
        title: 'Upload Successful',
        description: `"${documentName}" has been added to the catalog.`,
      });
      
      setIsOpen(false);
      resetState();

    } catch (error) {
      console.error("Upload failed", error);
      toast({
        title: 'Upload Failed',
        description: 'There was an error uploading your document. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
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
                <Input id="document-file" type="file" className="pl-12" onChange={handleFileChange} disabled={isAiLoading || isUploading} />
                <FileUp className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>
          </div>
          
          {(isAiLoading || suggestedCategories.length > 0) && (
            <div>
              <Label className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-accent" />
                AI Suggested Categories
              </Label>
              {isAiLoading ? (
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
                      onClick={() => !isUploading && setSelectedCategory(cat as DocumentCategory)}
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
                  disabled={isUploading}
                />
              </div>
              <div className="grid w-full items-center gap-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="A short description of the document"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isUploading}
                />
              </div>
            </>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)} disabled={isUploading}>Cancel</Button>
          <Button onClick={handleUpload} disabled={!file || !selectedCategory || isUploading || isAiLoading}>
            {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isUploading ? 'Uploading...' : 'Upload Document'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
