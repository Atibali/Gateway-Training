export interface Product {
    id: number;
    name: string;
    price: number;
    stock: number;
}

export type CreateProduct = Omit<Product, 'id'>;