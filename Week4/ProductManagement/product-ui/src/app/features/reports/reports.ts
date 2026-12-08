import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-reports',
  standalone: true,
  template: `
    <main>
      <h1>Reports</h1>
      <p>Product reports are coming soon.</p>
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReportsComponent {}
