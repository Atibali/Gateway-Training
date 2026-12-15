import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';
import { vi } from 'vitest';

import { ProductListComponent } from './product-list';
import { CreateProduct, Product } from '../product.model';
import { ProductService } from '../product';

describe('ProductList', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let products: Subject<Product[]>;
  let addProduct: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    products = new Subject<Product[]>();
    addProduct = vi.fn((product: CreateProduct) => of({ id: 2, ...product }));
    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        {
          provide: ProductService,
          useValue: { getProducts: () => products.asObservable(), addProduct },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders products when the request completes asynchronously', async () => {
    products.next([{ id: 1, name: 'Laptop', price: 55000, stock: 10 }]);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Laptop');
    expect(fixture.nativeElement.textContent).not.toContain('Loading products...');
  });

  it('renders the empty state when no products are returned', async () => {
    products.next([]);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('No products available.');
  });

  it('copies the product array when applying API results', () => {
    const response = [{ id: 1, name: 'Laptop', price: 55000, stock: 10 }];

    products.next(response);
    response.push({ id: 2, name: 'Mouse', price: 800, stock: 25 });

    expect(component.products()).toHaveLength(1);
  });

  it('does not submit invalid input', () => {
    component.productForm.setValue({ name: 'x', price: 0, stock: -1 });

    component.submitProduct();

    expect(addProduct).not.toHaveBeenCalled();
  });

  it('submits valid input and renders product names as text', async () => {
    const unsafeMarkup = '<img src=x onerror=alert(1)>';
    products.next([]);
    fixture.detectChanges();
    component.productForm.setValue({ name: unsafeMarkup, price: 50, stock: 2 });

    component.submitProduct();
    fixture.detectChanges();

    expect(addProduct).toHaveBeenCalledWith({ name: unsafeMarkup, price: 50, stock: 2 });
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain(unsafeMarkup);
    expect(component.saveSuccessMessage()).toBe('Product added successfully.');
  });
});
