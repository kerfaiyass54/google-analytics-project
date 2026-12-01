import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-history-sessions-redirect',
  standalone: true,
  template: '<div class="redirect-loading" role="status">Opening your session history…</div>',
})
export class HistorySessionsRedirect implements OnInit {
  private readonly router = inject(Router);

  ngOnInit(): void {
    void this.router.navigate(['/profile'], {
      fragment: 'session-history',
      replaceUrl: true,
    });
  }
}
