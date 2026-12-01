import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { NotificationService, AppNotification } from '../../core/services/notification.service';
import { NotificationsPage } from './notifications-page';

describe('NotificationsPage', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<NotificationsPage>>;
  let service: {
    history: ReturnType<typeof signal<AppNotification[]>>;
    refreshHistory: () => void;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
  };
  let refreshCalls: number;
  let readIds: string[];
  let markAllCalls: number;

  beforeEach(() => {
    refreshCalls = 0;
    readIds = [];
    markAllCalls = 0;
    service = {
      history: signal<AppNotification[]>([
        { id: '1', event_id: 'e1', event_type: 'APP_CREATED', title: 'Added', message: 'Added app',
          payload: {}, created_at: '2026-01-01T00:00:00Z', read_at: null },
        { id: '2', event_id: 'e2', event_type: 'MODEL_PUBLISHED', title: 'Model', message: 'New model',
          payload: {}, created_at: '2026-01-02T00:00:00Z', read_at: '2026-01-02T01:00:00Z' },
      ]),
      refreshHistory: () => refreshCalls++,
      markAsRead: id => readIds.push(id),
      markAllAsRead: () => markAllCalls++,
    };

    TestBed.configureTestingModule({
      imports: [NotificationsPage],
      providers: [{ provide: NotificationService, useValue: service }],
    });
    fixture = TestBed.createComponent(NotificationsPage);
    fixture.detectChanges();
  });

  it('loads notification history when the page initializes', () => {
    expect(refreshCalls).toBe(1);
  });

  it('shows all notifications by default and filters unread notifications', () => {
    const component = fixture.componentInstance;
    expect(component.visibleNotifications.length).toBe(2);

    component.filter = 'UNREAD';
    expect(component.visibleNotifications.map(item => item.id)).toEqual(['1']);
  });

  it('delegates read actions to the notification service', () => {
    const component = fixture.componentInstance;
    component.markRead('1');
    component.markAll();

    expect(readIds).toEqual(['1']);
    expect(markAllCalls).toBe(1);
  });

  it('chooses semantic icons for application and EDA events', () => {
    const component = fixture.componentInstance;
    expect(component.icon('APP_CREATED')).toBe('bi-phone');
    expect(component.icon('EDA_CREATED')).toBe('bi-bar-chart');
    expect(component.icon('MODEL_PUBLISHED')).toBe('bi-cpu');
  });
});
