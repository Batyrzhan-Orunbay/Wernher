import { Component, input } from '@angular/core';

@Component({
  selector: 'app-logo',
  standalone: true,
  template: `
    <span class="logo" [style.fontSize.px]="size()">
      <span>wernher</span>
      <span class="logo__dot" [style.width.px]="size() * 0.27" [style.height.px]="size() * 0.27"></span>
    </span>
  `,
  styles: [`
    :host { display: inline-flex; line-height: 0; }
    .logo {
      display: inline-flex;
      align-items: baseline;
      gap: 2px;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--color-text);
    }
    .logo__dot {
      border-radius: 999px;
      background: var(--color-accent-500);
      display: inline-block;
      margin-left: 1px;
      transform: translateY(-2px);
    }
  `],
})
export class LogoComponent {
  readonly size = input<number>(22);
}
