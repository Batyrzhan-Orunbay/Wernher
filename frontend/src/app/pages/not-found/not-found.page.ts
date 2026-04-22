import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { IconComponent } from '../../shared/icon/icon.component';
import { PageShellComponent } from '../../layout/page-shell/page-shell.component';
import { AboutCardComponent } from '../../layout/right-rail/about-card.component';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [RouterLink, PageShellComponent, AboutCardComponent, IconComponent],
  template: `
    <app-page-shell>
      <div main class="nf">
        <div class="nf__icon">
          <app-icon name="compass" [size]="48" />
        </div>
        <h1 class="nf__title">404</h1>
        <p class="nf__text">This page does not exist.</p>
        <a routerLink="/" class="w-btn w-btn--md w-btn--primary">Go home</a>
      </div>
      <ng-container rail>
        <app-about-card />
      </ng-container>
    </app-page-shell>
  `,
  styles: [`
    .nf {
      text-align: center;
      padding: 80px 20px;
      color: var(--color-text-muted);
    }
    .nf__icon { color: var(--color-text-subtle); margin-bottom: 16px; display: inline-flex; }
    .nf__title { font-size: 48px; margin: 0 0 8px; }
    .nf__text { font-size: 16px; margin-bottom: 24px; }
  `],
})
export class NotFoundPage {}
