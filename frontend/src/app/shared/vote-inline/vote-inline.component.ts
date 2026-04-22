import { Component, computed, input, output } from '@angular/core';

import { VoteValue } from '../../core/models';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-vote-inline',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div
      class="vote-inline"
      [style.background]="bg()"
      [style.color]="color()">
      <button
        type="button"
        class="vote-inline__btn"
        [disabled]="disabled()"
        (click)="onClick(1)"
        aria-label="Upvote">
        <app-icon
          name="chev-up"
          [size]="16"
          [filled]="myVote() === 1"
          [strokeWidth]="myVote() === 1 ? 2.25 : 1.75" />
      </button>
      <span class="vote-inline__score">{{ score() }}</span>
      <button
        type="button"
        class="vote-inline__btn"
        [disabled]="disabled()"
        (click)="onClick(-1)"
        aria-label="Downvote">
        <app-icon
          name="chev-down"
          [size]="16"
          [filled]="myVote() === -1"
          [strokeWidth]="myVote() === -1 ? 2.25 : 1.75" />
      </button>
    </div>
  `,
  styles: [`
    :host { display: inline-flex; }
    .vote-inline {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 2px 4px;
      height: 28px;
      border-radius: 999px;
      transition: background 150ms var(--ease-out), color 150ms var(--ease-out);
    }
    .vote-inline__btn {
      width: 24px;
      height: 24px;
      display: grid;
      place-items: center;
      border-radius: 999px;
      color: inherit;
    }
    .vote-inline__btn:hover:not(:disabled) { background: rgba(15, 23, 42, 0.05); }
    .vote-inline__score {
      font-size: 12px;
      font-weight: 600;
      min-width: 12px;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
  `],
})
export class VoteInlineComponent {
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

  onClick(target: 1 | -1): void {
    const next: VoteValue = this.myVote() === target ? 0 : target;
    this.vote.emit(next);
  }
}
