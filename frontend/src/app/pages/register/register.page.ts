import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { formatApiError } from '../../core/utils/api-error';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.page.html',
  styleUrl: '../login/auth.css',
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly username = signal('');
  readonly email = signal('');
  readonly displayName = signal('');
  readonly password = signal('');
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  onSubmit(): void {
    this.busy.set(true);
    this.error.set(null);
    this.auth
      .register({
        username: this.username(),
        email: this.email(),
        display_name: this.displayName(),
        password: this.password(),
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.router.navigateByUrl('/');
        },
        error: (err) => {
          this.busy.set(false);
          this.error.set(formatApiError(err));
        },
      });
  }
}
