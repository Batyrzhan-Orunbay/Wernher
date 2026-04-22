import { Component, input, output } from '@angular/core';

import { IconComponent, IconName } from '../../icon/icon.component';

export interface FeedTab {
  id: string;
  label: string;
  icon?: IconName;
}

@Component({
  selector: 'app-feed-tabs',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="tabs">
      @for (t of tabs(); track t.id) {
        <button
          type="button"
          class="tabs__btn"
          [class.is-active]="t.id === active()"
          (click)="change.emit(t.id)">
          @if (t.icon) {
            <app-icon [name]="t.icon" [size]="16" />
          }
          <span>{{ t.label }}</span>
          @if (t.id === active()) {
            <span class="tabs__ind"></span>
          }
        </button>
      }
    </div>
  `,
  styles: [`
    .tabs {
      background: var(--color-surface);
      border-radius: 16px;
      box-shadow: var(--shadow-sm);
      padding: 0 8px;
      display: flex;
      margin-bottom: 12px;
      position: relative;
    }
    .tabs__btn {
      height: 48px;
      padding: 0 16px;
      font-size: 14px;
      font-weight: 600;
      color: var(--color-text-muted);
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      letter-spacing: -0.005em;
      transition: color 150ms var(--ease-out);
    }
    .tabs__btn:hover { color: var(--color-text); }
    .tabs__btn.is-active { color: var(--color-text); }
    .tabs__ind {
      position: absolute;
      left: 16px;
      right: 16px;
      bottom: 6px;
      height: 2.5px;
      border-radius: 999px;
      background: var(--color-accent-500);
    }
  `],
})
export class FeedTabsComponent {
  readonly tabs = input.required<FeedTab[]>();
  readonly active = input.required<string>();
  readonly change = output<string>();
}
