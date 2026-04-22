import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Paginated, Post } from '../models';

export interface FeedParams {
  page?: number;
  page_size?: number;
}

@Injectable({ providedIn: 'root' })
export class FeedService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;

  list(params: FeedParams = {}): Observable<Paginated<Post>> {
    let httpParams = new HttpParams();
    if (params.page) httpParams = httpParams.set('page', String(params.page));
    if (params.page_size)
      httpParams = httpParams.set('page_size', String(params.page_size));
    return this.http.get<Paginated<Post>>(`${this.api}/feed/`, {
      params: httpParams,
    });
  }
}
