import { Injectable,inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateProduct, Product } from './product.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http=inject(HttpClient);
  private apiUrl=`${environment.apiUrl}/api/products`;

  //Get: fetch all products
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl, {
      headers: this.readerHeaders()
    });
  }

  // GET: Fetch product by ID
  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`, {
      headers: this.readerHeaders()
    });
  }

  // POST: Add a new product
  addProduct(product: CreateProduct): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product, {
      headers: this.writerHeaders()
    });
  }

  private readerHeaders(): HttpHeaders {
    return environment.readerApiKey
      ? new HttpHeaders({ Authorization: `Bearer ${environment.readerApiKey}` })
      : new HttpHeaders();
  }

  private writerHeaders(): HttpHeaders {
    return environment.writerApiKey
      ? new HttpHeaders({ Authorization: `Bearer ${environment.writerApiKey}` })
      : new HttpHeaders();
  }
}