export type Product = {
  id: number;
  name: string;
  category: string;
  unit: string;
  price: number;
  originalPrice?: number;
  store: string;
  image: string;
  stock: number;
  tag?: string;
};

export const products: Product[] = [
  { id: 1, name: "Organic Avocados", category: "Fruit", unit: "4 pcs", price: 7.49, originalPrice: 9.99, store: "Green Valley", image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=700&q=85", stock: 18, tag: "-25%" },
  { id: 2, name: "Cherry Tomatoes", category: "Vegetables", unit: "500 g", price: 3.29, originalPrice: 4.49, store: "Urban Farms", image: "https://images.unsplash.com/photo-1561136594-7f68413baa99?auto=format&fit=crop&w=700&q=85", stock: 24, tag: "-27%" },
  { id: 3, name: "Organic Baby Spinach", category: "Vegetables", unit: "200 g", price: 2.89, store: "Leaf & Love", image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=700&q=85", stock: 12 },
  { id: 4, name: "Golden Sweet Corn", category: "Vegetables", unit: "2 pcs", price: 2.19, originalPrice: 2.99, store: "Green Valley", image: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=700&q=85", stock: 30, tag: "-20%" },
  { id: 5, name: "Fresh Strawberries", category: "Fruit", unit: "400 g", price: 5.49, store: "Berry Best", image: "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=700&q=85", stock: 15 },
  { id: 6, name: "Farm Eggs", category: "Dairy & Eggs", unit: "12 pcs", price: 4.79, originalPrice: 5.49, store: "Happy Hen Farm", image: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?auto=format&fit=crop&w=700&q=85", stock: 20, tag: "-13%" },
  { id: 7, name: "Wholegrain Bread", category: "Bakery", unit: "1 loaf", price: 3.99, store: "Daily Bake", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=700&q=85", stock: 9 },
  { id: 8, name: "Greek Yogurt", category: "Dairy & Eggs", unit: "500 g", price: 4.29, store: "Dairy Pure", image: "https://images.unsplash.com/photo-1571212515416-fca77afa3b6d?auto=format&fit=crop&w=700&q=85", stock: 0 },
];
