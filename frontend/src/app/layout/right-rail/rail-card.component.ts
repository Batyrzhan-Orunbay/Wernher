import { Component, input } from '@angular/core';

@Component({
  selector: 'app-rail-card',
  standalone: true,
  template: `
    <section class="rail-card">
      @if (title()) {
        <header class="rail-card__head">
          <div class="rail-card__title">{{ title() }}</div>
          @if (action()) {
            <a class="rail-card__action">{{ action() }}</a>
          }
        </header>
      }
      <ng-content />
    </section>
  `,
  styles: [`
    .rail-card {
      background: var(--color-surface);
      border-radius: 16px;
      padding: 20px;
      box-shadow: var(--shadow-sm);
      margin-bottom: 16px;
    }
    .rail-card__head {
      display: flex;
      align-items: center;
      margin-bottom: 14px;
    }
    .rail-card__title {
      font-size: 16px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .rail-card__action {
      margin-left: auto;
      font-size: 13px;
      color: var(--color-accent-500);
      font-weight: 500;
      cursor: pointer;
    }
  `],
})
export class RailCardComponent {
  readonly title = input<string>('');
  readonly action = input<string>('');
}
