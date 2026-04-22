import { Component } from '@angular/core';

import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

@Component({
  selector: 'app-page-shell',
  standalone: true,
  imports: [TopbarComponent, SidebarComponent],
  template: `
    <div class="w-shell">
      <app-topbar />
      <div class="w-shell__body">
        <div class="w-shell__sidebar">
          <app-sidebar />
        </div>
        <main class="w-shell__main">
          <ng-content select="[main]" />
        </main>
        <aside class="w-shell__rail">
          <ng-content select="[rail]" />
        </aside>
      </div>
    </div>
  `,
})
export class PageShellComponent {}
