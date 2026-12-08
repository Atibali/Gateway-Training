import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { ProductListComponent } from './product-list';
import { Product } from '../product.model';
import { ProductService } from '../product';

describe('ProductList', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let products: Subject<Product[]>;

  beforeEach(async () => {
    products = new Subject<Product[]>();
    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        {
          provide: ProductService,
          useValue: { getProducts: () => products.asObservable() },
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
});
