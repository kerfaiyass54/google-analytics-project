import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  input,
  signal,
} from '@angular/core';

export interface SidebarItem {
  id: string;
  name: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar-page',
  standalone: true,
  imports: [],
  templateUrl: './sidebar-page.html',
  styleUrl: './sidebar-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarPage implements AfterViewChecked {
  /**
   * Sections that exist on the current page.
   *
   * Example:
   * [
   *   { id: 'overview', name: 'Overview', icon: 'bi bi-house' },
   *   { id: 'statistics', name: 'Statistics', icon: 'bi bi-bar-chart' }
   * ]
   */
  readonly items = input<SidebarItem[]>([]);

  /**
   * Currently visible section.
   */
  readonly activeId = signal<string>('');

  private observer?: IntersectionObserver;
  private sectionsObserved = false;

  constructor(private readonly destroyRef: DestroyRef) {
    this.destroyRef.onDestroy(() => {
      this.observer?.disconnect();
    });
  }

  ngAfterViewChecked(): void {
    // Some pages render their sections after an asynchronous data request.
    // Retry until those targets exist, then attach the observer only once.
    if (!this.sectionsObserved) this.observeSections();
  }

  /**
   * Scroll to a page section.
   */
  scrollToSection(id: string): void {
    const element = document.getElementById(id);

    if (!element) {
      return;
    }

    this.activeId.set(id);

    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  /**
   * Observe sections to automatically update
   * the active sidebar item while scrolling.
   */
  private observeSections(): void {
    const elements = this.items()
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);

    if (!elements.length) {
      return;
    }

    this.sectionsObserved = true;
    this.observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);
        if (!visibleEntries.length) return;

        // Pick the last section whose top edge has crossed the reading line.
        const readingLine = window.innerHeight * 0.38;
        const currentSection = elements
          .map((element) => ({ element, top: element.getBoundingClientRect().top }))
          .filter(({ top }) => top <= readingLine)
          .sort((a, b) => b.top - a.top)[0]?.element;

        this.activeId.set(currentSection?.id ?? visibleEntries[0].target.id);
      },
      {
        root: null,
        rootMargin: '-20% 0px -60% 0px',
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

    elements.forEach((element) => {
      this.observer?.observe(element);
    });
  }
}
