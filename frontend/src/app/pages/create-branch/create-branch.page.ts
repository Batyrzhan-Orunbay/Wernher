import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { BranchService } from '../../core/services/branch.service';
import { formatApiError } from '../../core/utils/api-error';
import { PageShellComponent } from '../../layout/page-shell/page-shell.component';
import { AboutCardComponent } from '../../layout/right-rail/about-card.component';
import { BranchAvatarComponent } from '../../shared/branch-avatar/branch-avatar.component';

const SLUG_RE = /^[a-z0-9_]{3,40}$/;

@Component({
  selector: 'app-create-branch-page',
  standalone: true,
  imports: [
    FormsModule,
    PageShellComponent,
    AboutCardComponent,
    BranchAvatarComponent,
  ],
  templateUrl: './create-branch.page.html',
  styleUrl: './create-branch.page.css',
})
export class CreateBranchPage {
  private readonly branches = inject(BranchService);
  private readonly router = inject(Router);

  readonly slug = signal('');
  readonly name = signal('');
  readonly description = signal('');

  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);

  readonly slugValid = computed(() => SLUG_RE.test(this.slug()));

  onSubmit(): void {
    if (!this.slugValid() || !this.name()) return;
    this.submitting.set(true);
    this.error.set(null);
    this.branches
      .create({
        slug: this.slug(),
        name: this.name(),
        description: this.description(),
      })
      .subscribe({
        next: (b) => {
          this.submitting.set(false);
          this.router.navigate(['/b', b.slug]);
        },
        error: (err) => {
          this.submitting.set(false);
          this.error.set(formatApiError(err));
        },
      });
  }
}
