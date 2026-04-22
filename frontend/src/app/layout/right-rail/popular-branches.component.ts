import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { Branch } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { BranchService } from '../../core/services/branch.service';
import { BranchAvatarComponent } from '../../shared/branch-avatar/branch-avatar.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { RailCardComponent } from './rail-card.component';

@Component({
  selector: 'app-popular-branches',
  standalone: true,
  imports: [RouterLink, RailCardComponent, BranchAvatarComponent, IconComponent],
  templateUrl: './popular-branches.component.html',
  styleUrl: './popular-branches.component.css',
})
export class PopularBranchesComponent implements OnInit {
  private readonly branches = inject(BranchService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly items = signal<Branch[]>([]);

  ngOnInit(): void {
    this.branches
      .list({ ordering: '-subscribers_count', page_size: 5 })
      .subscribe({
        next: (res) => this.items.set(res.results),
        error: () => this.items.set([]),
      });
  }

  formatCount(n: number): string {
    return n.toLocaleString();
  }

  onJoin(b: Branch, ev: MouseEvent): void {
    ev.preventDefault();
    ev.stopPropagation();
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url },
      });
      return;
    }
    const req = b.is_subscribed
      ? this.branches.unsubscribe(b.slug)
      : this.branches.subscribe(b.slug);
    req.subscribe({
      next: () =>
        this.items.update((list) =>
          list.map((x) =>
            x.id === b.id
              ? {
                  ...x,
                  is_subscribed: !x.is_subscribed,
                  subscribers_count:
                    x.subscribers_count + (x.is_subscribed ? -1 : 1),
                }
              : x,
          ),
        ),
    });
  }
}
