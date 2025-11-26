import type { LucideIcon } from 'lucide-react';
import { FieldValue } from 'firebase/firestore';

export type DocumentCategory = 'Inventory' | 'Customer Order' | 'Staff Schedule' | 'Menu' | 'Internal';

export type Document = {
  id: string;
  name: string;
  category: DocumentCategory;
  description: string;
  url: string;
  icon?: LucideIcon;
  createdAt?: FieldValue;
  lastUpdated: string;
};

export type User = {
  uid: string;
  name: string;
  role: 'admin' | 'user';
} | null;
