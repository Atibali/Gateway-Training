import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { Product } from '../product.model';
import { ProductService } from '../product';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductListComponent implements OnInit {

  private productService = inject(ProductService);

  readonly products = signal<readonly Product[]>([]);

  readonly isLoading = signal(false);

  readonly errorMessage = signal('');

  readonly isSaving = signal(false);

  readonly saveErrorMessage = signal('');

  readonly saveSuccessMessage = signal('');

  readonly productForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(50)]
    }),
    price: new FormControl(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), Validators.max(1000000)]
    }),
    stock: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0), Validators.max(10000)]
    })
  });

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products.set([...data]);
        this.isLoading.set(false);
      },

      error: (error) => {
        console.error('Error fetching products:', error);

        this.errorMessage.set('Unable to load products.');
        this.isLoading.set(false);
      }
    });
  }

  submitProduct(): void {
    if (this.productForm.invalid || this.isSaving()) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.saveErrorMessage.set('');
    this.saveSuccessMessage.set('');

    this.productService.addProduct(this.productForm.getRawValue()).subscribe({
      next: (product) => {
        this.products.update((current) => [product, ...current]);
        this.productForm.reset({ name: '', price: 1, stock: 0 });
        this.saveSuccessMessage.set('Product added successfully.');
        this.isSaving.set(false);
      },
      error: (error: unknown) => {
        console.error('Error creating product:', error);
        this.saveErrorMessage.set(
          error instanceof HttpErrorResponse && error.status === 409
            ? 'A product with this name already exists.'
            : 'Unable to save product.'
        );
        this.isSaving.set(false);
      }
    });
  }
}