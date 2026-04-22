import { Component, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Comment, VoteValue } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { CommentService } from '../../../core/services/comment.service';
import { formatApiError } from '../../../core/utils/api-error';
import { IconComponent } from '../../icon/icon.component';
import { TimeAgoPipe } from '../../pipes/time-ago.pipe';
import { UserAvatarComponent } from '../../user-avatar/user-avatar.component';
import { VoteInlineComponent } from '../../vote-inline/vote-inline.component';

@Component({
  selector: 'app-comment-item',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    IconComponent,
    UserAvatarComponent,
    VoteInlineComponent,
    TimeAgoPipe,
  ],
  templateUrl: './comment-item.component.html',
  styleUrl: './comment-item.component.css',
})
export class CommentItemComponent {
  private readonly comments = inject(CommentService);
  private readonly auth = inject(AuthService);

  readonly comment = input.required<Comment>();
  readonly postId = input.required<number>();
  readonly depth = input<number>(0);

  readonly replyAdded = output<Comment>();
  readonly changed = output<Comment>();
  readonly removed = output<number>();

  readonly isAuthenticated = this.auth.isAuthenticated;
  readonly currentUser = this.auth.currentUser;

  readonly replyOpen = signal(false);
  readonly replyBody = signal('');
  readonly editOpen = signal(false);
  readonly editBody = signal('');
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly hasReplies = computed(() => (this.comment().replies ?? []).length > 0);
  readonly authorName = computed(() => {
    const a = this.comment().author;
    return a ? a.display_name || a.username : 'Anonymous';
  });
  readonly authorHandle = computed(() => {
    const a = this.comment().author;
    return a ? '@' + a.username : '';
  });

  openReply(): void { this.replyOpen.set(true); this.replyBody.set(''); }
  cancelReply(): void { this.replyOpen.set(false); }

  submitReply(): void {
    const body = this.replyBody().trim();
    if (!body) return;
    this.busy.set(true);
    this.error.set(null);
    this.comments
      .create(this.postId(), { body, parent: this.comment().id })
      .subscribe({
        next: (created) => {
          this.busy.set(false);
          this.replyOpen.set(false);
          this.replyBody.set('');
          this.replyAdded.emit(created);
        },
        error: (err) => {
          this.busy.set(false);
          this.error.set(formatApiError(err));
        },
      });
  }

  openEdit(): void { this.editOpen.set(true); this.editBody.set(this.comment().body); }
  cancelEdit(): void { this.editOpen.set(false); }

  submitEdit(): void {
    const body = this.editBody().trim();
    if (!body) return;
    this.busy.set(true);
    this.error.set(null);
    this.comments.update(this.comment().id, { body }).subscribe({
      next: (updated) => {
        this.busy.set(false);
        this.editOpen.set(false);
        this.changed.emit(updated);
      },
      error: (err) => {
        this.busy.set(false);
        this.error.set(formatApiError(err));
      },
    });
  }

  onDelete(): void {
    if (!confirm('Delete this comment?')) return;
    this.busy.set(true);
    this.comments.remove(this.comment().id).subscribe({
      next: () => {
        this.busy.set(false);
        this.removed.emit(this.comment().id);
      },
      error: (err) => {
        this.busy.set(false);
        this.error.set(formatApiError(err));
      },
    });
  }

  onVote(value: VoteValue): void {
    const current = this.comment();
    this.busy.set(true);
    this.comments.vote(current.id, value).subscribe({
      next: (res) => {
        this.busy.set(false);
        this.changed.emit({
          ...current,
          score: res.score,
          my_vote: res.my_vote,
        });
      },
      error: (err) => {
        this.busy.set(false);
        this.error.set(formatApiError(err));
      },
    });
  }

  isOwner(): boolean {
    const author = this.comment().author;
    const user = this.currentUser();
    return !!(author && user && author.id === user.id);
  }

  onReplyAdded(child: Comment): void { this.replyAdded.emit(child); }
  onChildChanged(child: Comment): void { this.changed.emit(child); }
  onChildRemoved(id: number): void { this.removed.emit(id); }
}
