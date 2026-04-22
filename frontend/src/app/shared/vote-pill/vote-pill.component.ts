import { Component, computed, input, output } from '@angular/core';

import { VoteValue } from '../../core/models';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-vote-pill',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div
      class="vote-pill"
      [style.background]="bg()"
      [style.color]="color()">
      <button
        type="button"
        class="vote-pill__btn"
        [disabled]="disabled()"
        (click)="onClick(1)"
        aria-label="Upvote">
        <app-icon
          name="chev-up"
          [size]="20"
          [filled]="myVote() === 1"
          [strokeWidth]="myVote() === 1 ? 2.25 : 1.75" />
      </button>
      <span class="vote-pill__score">{{ formatted() }}</span>
      <button
        type="button"
        class="vote-pill__btn"
        [disabled]="disabled()"
        (click)="onClick(-1)"
        aria-label="Downvote">
        <app-icon
          name="chev-down"
          [size]="20"
          [filled]="myVote() === -1"
          [strokeWidth]="myVote() === -1 ? 2.25 : 1.75" />
      </button>
    </div>
  `,
  styles: [`
    :host { display: inline-flex; flex-shrink: 0; }
    .vote-pill {
      width: 44px;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 8px 0;
      border-radius: 999px;
      gap: 2px;
      transition: background 150ms var(--ease-out), color 150ms var(--ease-out);
    }
    .vote-pill__btn {
      display: grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: 999px;
      color: inherit;
      transition: background 150ms var(--ease-out);
    }
    .vote-pill__btn:hover:not(:disabled) { background: rgba(15, 23, 42, 0.05); }
    .vote-pill__score {
      font-size: 14px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
  `],
})
export class VotePillComponent {
  readonly score = input<number>(0);
  readonly myVote = input<VoteValue>(0);
  readonly disabled = input<boolean>(false);

  readonly vote = output<VoteValue>();

  readonly color = computed(() => {
    const v = this.myVote();
    if (v === 1) return 'var(--color-accent-500)';
    if (v === -1) return 'var(--color-danger)';
    return 'var(--color-text-muted)';
  });

  readonly bg = computed(() => {
    const v = this.myVote();
    if (v === 1) return 'var(--color-accent-50)';
    if (v === -1) return 'var(--color-danger-bg)';
    return 'var(--color-surface-muted)';
  });

  readonly formatted = computed(() => {
    const s = this.score();
    return s > 999 ? `${(s / 1000).toFixed(1)}k` : String(s);
  });

  onClick(target: 1 | -1): void {
    const next: VoteValue = this.myVote() === target ? 0 : target;
    this.vote.emit(next);
  }
}
