import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ToastService {

  showError(message: string): void {
    alert(message);
  }

  showSuccess(message: string): void {
    alert(message);
  }
}