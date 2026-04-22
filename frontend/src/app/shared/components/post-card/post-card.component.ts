import { Component, computed, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Post, VoteValue } from '../../../core/models';
import { PostService } from '../../../core/services/post.service';
import { formatApiError } from '../../../core/utils/api-error';
import { IconComponent } from '../../icon/icon.component';
import { TimeAgoPipe } from '../../pipes/time-ago.pipe';
import { VotePillComponent } from '../../vote-pill/vote-pill.component';
import { BranchChipComponent } from '../branch-chip/branch-chip.component';

@Component({
  selector: 'app-post-card',
  standalone: true,
  imports: [
    RouterLink,
    IconComponent,
    VotePillComponent,
    BranchChipComponent,
    TimeAgoPipe,
  ],
  templateUrl: './post-card.component.html',
  styleUrl: './post-card.component.css',
})
export class PostCardComponent {
  private readonly posts = inject(PostService);

  readonly post = input.required<Post>();
  readonly changed = output<Post>();

  readonly voting = signal(false);
  readonly error = signal<string | null>(null);

  readonly anon = computed(() => {
    const p = this.post();
    return p.is_anonymous || !p.author;
  });

  onVote(value: VoteValue): void {
    const current = this.post();
    this.voting.set(true);
    this.error.set(null);
    this.posts.vote(current.id, value).subscribe({
      next: (res) => {
        this.voting.set(false);
        this.changed.emit({
          ...current,
          score: res.score,
          upvotes: res.upvotes,
          downvotes: res.downvotes,
          my_vote: res.my_vote,
        });
      },
      error: (err) => {
        this.voting.set(false);
        this.error.set(formatApiError(err));
      },
    });
  }
}
