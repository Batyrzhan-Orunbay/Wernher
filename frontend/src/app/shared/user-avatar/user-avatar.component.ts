import { Component, computed, input } from '@angular/core';

import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-user-avatar',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (anon()) {
      <span
        class="user-avatar"
        [style.width.px]="size()"
        [style.height.px]="size()">
        <app-icon name="mask" [size]="size() * 0.55" />
      </span>
    } @else if (avatarUrl()) {
      <img
        class="user-avatar user-avatar--img"
        [src]="avatarUrl()!"
        [alt]="name() || 'avatar'"
        [style.width.px]="size()"
        [style.height.px]="size()" />
    } @else {
      <span
        class="user-avatar"
        [style.width.px]="size()"
        [style.height.px]="size()"
        [style.fontSize.px]="size() * 0.38">{{ initials() }}</span>
    }
  `,
  styles: [`
    :host { display: inline-flex; line-height: 0; flex-shrink: 0; }
    .user-avatar {
      display: grid;
      place-items: center;
      border-radius: 999px;
      background: var(--color-surface-muted);
      color: var(--color-text-muted);
      font-weight: 600;
      letter-spacing: -0.01em;
      user-select: none;
    }
    .user-avatar--img {
      object-fit: cover;
    }
  `],
})
export class UserAvatarComponent {
  readonly name = input<string>('');
  readonly size = input<number>(36);
  readonly anon = input<boolean>(false);
  readonly avatarUrl = input<string | null>(null);

  readonly initials = computed(() => {
    const parts = (this.name() || 'U').split(' ').filter(Boolean);
    return parts
      .map((p) => p.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase();
  });
}
