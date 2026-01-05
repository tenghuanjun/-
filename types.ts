
export interface Product {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  children: Product[];
}

export interface SelectedProduct {
  id: string;
  name: string;
}
