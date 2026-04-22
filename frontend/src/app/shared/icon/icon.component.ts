import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

export type IconName =
  | 'home'
  | 'compass'
  | 'branch'
  | 'bell'
  | 'user'
  | 'plus'
  | 'search'
  | 'chev-up'
  | 'chev-down'
  | 'chev-right'
  | 'chev-left'
  | 'message'
  | 'share'
  | 'more'
  | 'mask'
  | 'check'
  | 'check-badge'
  | 'bookmark'
  | 'logout'
  | 'settings'
  | 'flame'
  | 'clock'
  | 'sparkle'
  | 'bars'
  | 'close'
  | 'image'
  | 'gif'
  | 'poll'
  | 'emoji'
  | 'hash'
  | 'eye';

const PATHS: Record<IconName, string> = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  compass:
    '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5.5-5.5 2 2-5.5z"/>',
  branch:
    '<circle cx="6" cy="6" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="8" r="2.2"/><path d="M6 8.2v7.6"/><path d="M16 9.5c-3 1.5-6 2-10 2"/>',
  bell: '<path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-3.5 4-5 7-5s6 1.5 7 5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-3.5-3.5"/>',
  'chev-up': '<path d="m6 14 6-6 6 6"/>',
  'chev-down': '<path d="m6 10 6 6 6-6"/>',
  'chev-right': '<path d="m9 6 6 6-6 6"/>',
  'chev-left': '<path d="m15 6-6 6 6 6"/>',
  message:
    '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5V15a1.5 1.5 0 0 1-1.5 1.5H10l-4 3.5v-3.5H5.5A1.5 1.5 0 0 1 4 15z"/>',
  share:
    '<path d="M8 12 16 6"/><path d="M8 12l8 6"/><circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="5" r="2.2"/><circle cx="18" cy="19" r="2.2"/>',
  more: '<circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
  mask: '<path d="M4 8c0-1 1-2 3-2 3 0 3.5 1.5 5 1.5S14 6 17 6c2 0 3 1 3 2v3c0 4-4 7-8 7s-8-3-8-7z"/><circle cx="8.5" cy="11" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="11" r="1.1" fill="currentColor" stroke="none"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  'check-badge':
    '<path d="M12 2.5c.7-.7 1.9-.7 2.6 0l1.1 1.1c.3.3.8.5 1.2.5h1.6c1 0 1.8.8 1.8 1.8v1.6c0 .5.2.9.5 1.2l1.1 1.1c.7.7.7 1.9 0 2.6l-1.1 1.1c-.3.3-.5.8-.5 1.2v1.6c0 1-.8 1.8-1.8 1.8h-1.6c-.5 0-.9.2-1.2.5l-1.1 1.1c-.7.7-1.9.7-2.6 0l-1.1-1.1c-.3-.3-.8-.5-1.2-.5H7.1c-1 0-1.8-.8-1.8-1.8v-1.6c0-.5-.2-.9-.5-1.2L3.6 13c-.7-.7-.7-1.9 0-2.6l1.1-1.1c.3-.3.5-.8.5-1.2V6.5c0-1 .8-1.8 1.8-1.8h1.6c.5 0 .9-.2 1.2-.5z" fill="currentColor" stroke="none"/><path d="m8.5 12 2.3 2.3L15.5 9.5" stroke="#fff" stroke-width="2" fill="none"/>',
  bookmark: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/>',
  logout:
    '<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="m16 8 4 4-4 4"/><path d="M20 12H10"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.5 1.5 0 0 0 .3 1.6l.1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.5 1.5 0 0 0-1.6-.3 1.5 1.5 0 0 0-.9 1.4V20a1.8 1.8 0 0 1-3.6 0v-.1a1.5 1.5 0 0 0-1-1.4 1.5 1.5 0 0 0-1.6.3l-.1.1A1.8 1.8 0 1 1 4.8 16.4l.1-.1a1.5 1.5 0 0 0 .3-1.6 1.5 1.5 0 0 0-1.4-.9H3.7a1.8 1.8 0 1 1 0-3.6h.1a1.5 1.5 0 0 0 1.4-1 1.5 1.5 0 0 0-.3-1.6l-.1-.1A1.8 1.8 0 1 1 7.3 5l.1.1a1.5 1.5 0 0 0 1.6.3h.1a1.5 1.5 0 0 0 .9-1.4V3.8a1.8 1.8 0 1 1 3.6 0v.1a1.5 1.5 0 0 0 .9 1.4 1.5 1.5 0 0 0 1.6-.3l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.5 1.5 0 0 0-.3 1.6v.1a1.5 1.5 0 0 0 1.4.9h.1a1.8 1.8 0 1 1 0 3.6h-.1a1.5 1.5 0 0 0-1.4.9z"/>',
  flame:
    '<path d="M12 3s4 4 4 8a4 4 0 0 1-8 0c0-1 .3-1.8.8-2.5C9.5 9 10 7 10 6c0 0 1 1 2 1 0-1-.5-2 0-4z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sparkle:
    '<path d="M12 4v4"/><path d="M12 16v4"/><path d="M4 12h4"/><path d="M16 12h4"/><path d="m6.5 6.5 2.5 2.5"/><path d="m15 15 2.5 2.5"/><path d="m17.5 6.5-2.5 2.5"/><path d="m9 15-2.5 2.5"/>',
  bars: '<path d="M4 6h16"/><path d="M4 12h10"/><path d="M4 18h16"/>',
  close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  image:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5" fill="currentColor" stroke="none"/><path d="m3 17 5-4 4 3 4-5 5 6"/>',
  gif: '<rect x="3" y="5" width="18" height="14" rx="2"/><text x="12" y="15.5" text-anchor="middle" font-size="7" font-weight="700" fill="currentColor" stroke="none">GIF</text>',
  poll: '<rect x="4" y="10" width="3.5" height="10" rx="1"/><rect x="10.25" y="5" width="3.5" height="15" rx="1"/><rect x="16.5" y="14" width="3.5" height="6" rx="1"/>',
  emoji:
    '<circle cx="12" cy="12" r="9"/><path d="M8.5 14s1.2 2 3.5 2 3.5-2 3.5-2"/><circle cx="9" cy="10" r="0.8" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="0.8" fill="currentColor" stroke="none"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
};

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `<span class="icon-wrap" [innerHTML]="fullSvg()"></span>`,
  styles: [`
    :host { display: inline-flex; line-height: 0; }
    .icon-wrap { display: inline-flex; line-height: 0; }
    .icon-wrap :first-child { display: block; }
  `],
})
export class IconComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly name = input.required<IconName>();
  readonly size = input<number>(20);
  readonly filled = input<boolean>(false);
  readonly strokeWidth = input<number>(1.75);

  readonly fullSvg = computed<SafeHtml>(() => {
    const body = PATHS[this.name()] ?? '';
    const fill = this.filled() ? 'currentColor' : 'none';
    const sw = this.strokeWidth();
    const sz = this.size();
    const svg = `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
    return this.sanitizer.bypassSecurityTrustHtml(svg);
  });
}
