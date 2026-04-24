export interface Category {
  id?: string;
  name: string;
  description: string;
  slug: string;
  displayOrder: number;
  isActive: boolean;
}

export interface CategoriesResponse {
  items: Category[];
  totalCount: number;
}