import { Component } from '@angular/core';

import { RailCardComponent } from './rail-card.component';

@Component({
  selector: 'app-about-card',
  standalone: true,
  imports: [RailCardComponent],
  template: `
    <app-rail-card>
      <div class="about__title">About Wernher</div>
      <div class="about__text">
        The student network for KBTU. Post in branches, chase the signal,
        stay anonymous when it matters.
      </div>
      <div class="about__links">
        <span>About</span><span>·</span>
        <span>Rules</span><span>·</span>
        <span>Privacy</span>
      </div>
    </app-rail-card>
  `,
  styles: [`
    .about__title { font-size: 14px; font-weight: 600; margin-bottom: 8px; }
    .about__text {
      font-size: 13px;
      color: var(--color-text-muted);
      line-height: 20px;
    }
    .about__links {
      display: flex;
      gap: 12px;
      margin-top: 12px;
      font-size: 12px;
      color: var(--color-text-subtle);
    }
    .about__copy {
      margin-top: 12px;
      font-size: 12px;
      color: var(--color-text-subtle);
    }
  `],
})
export class AboutCardComponent {}
