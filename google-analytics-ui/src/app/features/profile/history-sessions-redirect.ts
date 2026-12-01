import { Component, OnInit, inject } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-history-sessions-redirect',
  standalone: true,
  template: '<div class="redirect-loading" role="status">Opening your session history…</div>',
})
export class HistorySessionsRedirect implements OnInit {
  private readonly router = inject(Router);
  private readonly viewportScroller = inject(ViewportScroller);

  ngOnInit(): void {
    void this.router.navigate(['/profile'], { replaceUrl: true }).then(navigated => {
      if (navigated) this.viewportScroller.scrollToAnchor('session-history');
    });
  }
}
