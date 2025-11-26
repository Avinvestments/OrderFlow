import type { LucideIcon } from 'lucide-react';

export type DocumentCategory = 'Inventory' | 'Customer Order' | 'Staff Schedule' | 'Menu' | 'Internal';

export type Document = {
  id: string;
  name: string;
  category: DocumentCategory;
  lastUpdated: string;
  description: string;
  icon: LucideIcon;
  url: string;
};

export type User = {
  name: string;
  role: 'admin' | 'user';
} | null;
