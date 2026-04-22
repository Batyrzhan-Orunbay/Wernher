import { Component, computed, input } from '@angular/core';

const BRANCH_EMOJI: Record<string, string> = {
  main: '🏛️',
  incognito: '🎭',
  lost_and_found: '🔍',
  home: '🏠',
  work: '💼',
  help: '🆘',
  dorm_life: '🛏️',
  side_hustles: '💸',
  tournaments: '🏆',
  student_life: '🎓',
};

@Component({
  selector: 'app-branch-avatar',
  standalone: true,
  template: `
    @if (emoji()) {
      <span
        class="branch-avatar branch-avatar--emoji"
        [style.width.px]="size()"
        [style.height.px]="size()"
        [style.fontSize.px]="size() * 0.55">{{ emoji() }}</span>
    } @else {
      <span
        class="branch-avatar"
        [style.width.px]="size()"
        [style.height.px]="size()"
        [style.fontSize.px]="size() * 0.42"
        [style.background]="bg()"
        [style.color]="fg()"
        >{{ letter() }}</span>
    }
  `,
  styles: [`
    :host { display: inline-flex; line-height: 0; flex-shrink: 0; }
    .branch-avatar {
      display: grid;
      place-items: center;
      border-radius: 999px;
      font-weight: 700;
      letter-spacing: -0.02em;
      user-select: none;
    }
    .branch-avatar--emoji {
      background: var(--color-surface-muted);
      line-height: 1;
    }
  `],
})
export class BranchAvatarComponent {
  readonly slug = input<string>('');
  readonly name = input<string>('');
  readonly size = input<number>(40);
  readonly official = input<boolean>(false);

  readonly emoji = computed(() => BRANCH_EMOJI[this.slug()] ?? null);

  readonly letter = computed(() =>
    (this.name() || this.slug() || '?').charAt(0).toUpperCase(),
  );

  private readonly hue = computed(() => {
    const s = this.slug() || 'x';
    let sum = 0;
    for (let i = 0; i < s.length; i++) sum += s.charCodeAt(i);
    return sum % 360;
  });

  readonly bg = computed(() => {
    if (this.official()) {
      return 'linear-gradient(135deg, #EEF3FF 0%, #DCE6FF 100%)';
    }
    const h = this.hue();
    return `linear-gradient(135deg, hsl(${h} 60% 95%) 0%, hsl(${h} 55% 88%) 100%)`;
  });

  readonly fg = computed(() =>
    this.official() ? '#3B6CF6' : `hsl(${this.hue()} 55% 38%)`,
  );
}
