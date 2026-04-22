import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-chip',
  standalone: true,
  template: `
    <button
      type="button"
      class="chip"
      [class.is-active]="active()"
      (click)="clicked.emit()">
      <ng-content />
    </button>
  `,
  styles: [`
    :host { display: inline-flex; }
    .chip {
      height: 32px;
      padding: 0 14px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--color-surface);
      color: var(--color-text);
      border: 1px solid var(--color-border);
      transition: all 150ms var(--ease-out);
    }
    .chip:hover { background: var(--color-surface-muted); }
    .chip.is-active {
      background: var(--color-accent-500);
      color: var(--color-text-inverse);
      border-color: var(--color-accent-500);
    }
    .chip.is-active:hover { background: var(--color-accent-600); border-color: var(--color-accent-600); }
  `],
})
export class ChipComponent {
  readonly active = input<boolean>(false);
  readonly clicked = output<void>();
}
