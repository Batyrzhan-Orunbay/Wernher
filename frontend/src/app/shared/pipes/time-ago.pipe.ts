import { Pipe, PipeTransform } from '@angular/core';

import { timeAgo } from '../../core/utils/time-ago';

@Pipe({
  name: 'timeAgo',
  standalone: true,
  pure: true,
})
export class TimeAgoPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    return timeAgo(value);
  }
}
