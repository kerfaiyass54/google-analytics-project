import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EdaDocument, EdaService, EdaHistoryFilters } from '../../../core/services/eda.service';
import {
  PaginatedTable,
  PaginatedTableColumn,
  PaginatedTableRequest,
} from '../../../shared/components/paginated-table/paginated-table';
import { Location } from '@angular/common';

type EdaAnalysisKey =
  'ratings_by_category' | 'free_vs_paid' | 'install_distribution' | 'review_counts';

interface AnalysisButton {
  key: EdaAnalysisKey;
  label: string;
  shortLabel: string;
  icon: string;
  description: string;
}

interface MetricFilterDefinition {
  key: string;
  label: string;
  step: number;
}

interface MetricFilterGroup {
  title: string;
  description: string;
  metrics: MetricFilterDefinition[];
}

@Component({
  selector: 'app-manage-eda',
  standalone: true,
  imports: [PaginatedTable],
  templateUrl: './manage-eda.html',
  styleUrl: './manage-eda.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ManageEda {
  private readonly edaService = inject(EdaService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly location = inject(Location);

  readonly loading = signal(false);
  readonly filtersDialogVisible = signal(false);
  readonly edaIdFilter = signal('');
  readonly creatorEmailFilter = signal('');
  readonly dateFromFilter = signal('');
  readonly dateToFilter = signal('');
  readonly filterError = signal('');
  readonly metricRanges = signal<Record<string, { min: string; max: string }>>({});

  readonly metricFilterGroups: MetricFilterGroup[] = [
    {
      title: 'Ratings by Category',
      description: 'Filter by category count and overall application ratings.',
      metrics: [
        { key: 'ratings_by_category.total_categories', label: 'Total categories', step: 1 },
        {
          key: 'ratings_by_category.total_rated_applications',
          label: 'Rated applications',
          step: 1,
        },
        {
          key: 'ratings_by_category.overall_average_rating',
          label: 'Overall average rating',
          step: 0.01,
        },
      ],
    },
    {
      title: 'Free vs Paid',
      description: 'Filter by free/paid application counts and percentages.',
      metrics: [
        { key: 'free_vs_paid.free_applications', label: 'Free applications', step: 1 },
        { key: 'free_vs_paid.paid_applications', label: 'Paid applications', step: 1 },
        { key: 'free_vs_paid.free_percentage', label: 'Free percentage', step: 0.01 },
        { key: 'free_vs_paid.paid_percentage', label: 'Paid percentage', step: 0.01 },
      ],
    },
    {
      title: 'Install Distribution',
      description: 'Filter by total, average and median install statistics.',
      metrics: [
        { key: 'install_distribution.total_applications', label: 'Total applications', step: 1 },
        { key: 'install_distribution.total_installs', label: 'Total installs', step: 1 },
        { key: 'install_distribution.average_installs', label: 'Average installs', step: 1 },
        { key: 'install_distribution.median_installs', label: 'Median installs', step: 1 },
      ],
    },
    {
      title: 'Review Counts',
      description: 'Filter by review statistics and reviews/installs correlation.',
      metrics: [
        { key: 'review_counts.statistics.app_count', label: 'Applications counted', step: 1 },
        { key: 'review_counts.statistics.average_reviews', label: 'Average reviews', step: 1 },
        { key: 'review_counts.statistics.median_reviews', label: 'Median reviews', step: 1 },
        { key: 'review_counts.statistics.minimum_reviews', label: 'Minimum reviews', step: 1 },
        { key: 'review_counts.statistics.maximum_reviews', label: 'Maximum reviews', step: 1 },
        { key: 'review_counts.statistics.total_reviews', label: 'Total reviews', step: 1 },
        {
          key: 'review_counts.correlation_reviews_installs',
          label: 'Reviews / installs correlation',
          step: 0.01,
        },
      ],
    },
  ];

  private activeFilters: EdaHistoryFilters = {};

  readonly historyResponse = signal<any>({
    content: [],
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  });

  readonly selectedEda = signal<EdaDocument | null>(null);
  readonly selectedAnalysis = signal<EdaAnalysisKey>('ratings_by_category');
  readonly dialogVisible = signal(false);

  goBack(): void {
    this.location.back();
  }

  readonly tableColumns: PaginatedTableColumn[] = [
    { key: 'eda_id', label: 'EDA ID', type: 'text' },
    { key: 'email', label: 'Created by', type: 'text' },
    { key: 'date', label: 'Analysis date', type: 'date' },
  ];

  readonly analysisButtons: AnalysisButton[] = [
    {
      key: 'ratings_by_category',
      label: 'Ratings by Category',
      shortLabel: 'Ratings',
      icon: 'bi-bar-chart-line-fill',
      description: 'Average application rating grouped by Google Play category.',
    },
    {
      key: 'free_vs_paid',
      label: 'Free vs Paid',
      shortLabel: 'Free vs Paid',
      icon: 'bi-pie-chart-fill',
      description: 'Comparison between free and paid applications.',
    },
    {
      key: 'install_distribution',
      label: 'Install Distribution',
      shortLabel: 'Installs',
      icon: 'bi-graph-up-arrow',
      description: 'Distribution of applications across install ranges.',
    },
    {
      key: 'review_counts',
      label: 'Review Counts',
      shortLabel: 'Reviews',
      icon: 'bi-chat-square-text-fill',
      description: 'Review activity across the analyzed applications.',
    },
  ];

  constructor() {
    this.destroyRef.onDestroy(() => this.closeDialog());
    this.loadHistory(0, 10);
  }

  loadHistory(page: number, size: number, search = ''): void {
    this.loading.set(true);
    this.edaService.getHistory(page, size, { ...this.activeFilters, search }).subscribe({
      next: (response) => {
        this.historyResponse.set({
          content: response.content ?? [],
          page: response.page ?? page,
          size: response.size ?? size,
          totalElements: response.total_elements ?? 0,
          totalPages: response.total_pages ?? 0,
        });
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.historyResponse.set({
          content: [],
          page,
          size,
          totalElements: 0,
          totalPages: 0,
        });
      },
    });
  }

  updateMetricRange(key: string, bound: 'min' | 'max', value: string): void {
    this.metricRanges.update((current) => ({
      ...current,
      [key]: { min: current[key]?.min ?? '', max: current[key]?.max ?? '', [bound]: value },
    }));
  }

  openFiltersDialog(): void {
    this.filtersDialogVisible.set(true);
    document.body.classList.add('eda-dialog-open');
  }

  closeFiltersDialog(): void {
    this.filtersDialogVisible.set(false);
    document.body.classList.remove('eda-dialog-open');
  }

  get activeFilterCount(): number {
    let count = 0;
    if (this.edaIdFilter().trim()) count++;
    if (this.creatorEmailFilter().trim()) count++;
    if (this.dateFromFilter()) count++;
    if (this.dateToFilter()) count++;
    for (const range of Object.values(this.metricRanges())) {
      if (range.min.trim() || range.max.trim()) count++;
    }
    return count;
  }

  applyFilters(): void {
    this.filterError.set('');

    if (
      this.dateFromFilter() &&
      this.dateToFilter() &&
      this.dateFromFilter() > this.dateToFilter()
    ) {
      this.filterError.set('The start date must be earlier than or equal to the end date.');
      return;
    }

    const metricFilters: Record<string, { min?: number; max?: number }> = {};
    for (const group of this.metricFilterGroups) {
      for (const metric of group.metrics) {
        const range = this.metricRanges()[metric.key];
        const min = range?.min.trim() ? Number(range.min) : undefined;
        const max = range?.max.trim() ? Number(range.max) : undefined;

        if (
          (min !== undefined && !Number.isFinite(min)) ||
          (max !== undefined && !Number.isFinite(max))
        ) {
          this.filterError.set(`Enter valid numeric bounds for ${metric.label}.`);
          return;
        }
        if (min !== undefined && max !== undefined && min > max) {
          this.filterError.set(`Minimum cannot exceed maximum for ${metric.label}.`);
          return;
        }
        if (min !== undefined || max !== undefined) {
          metricFilters[metric.key] = { min, max };
        }
      }
    }

    this.activeFilters = {
      edaId: this.edaIdFilter().trim() || undefined,
      creatorEmail: this.creatorEmailFilter().trim() || undefined,
      dateFrom: this.dateFromFilter() ? `${this.dateFromFilter()}T00:00:00` : undefined,
      dateTo: this.dateToFilter() ? `${this.dateToFilter()}T23:59:59.999` : undefined,
      metricFilters,
    };

    this.loadHistory(0, this.historyResponse().size || 10);
    this.closeFiltersDialog();
  }

  resetFilters(): void {
    this.edaIdFilter.set('');
    this.creatorEmailFilter.set('');
    this.dateFromFilter.set('');
    this.dateToFilter.set('');
    this.metricRanges.set({});
    this.filterError.set('');
    this.activeFilters = {};
    this.loadHistory(0, this.historyResponse().size || 10);
  }

  onPageChange(request: PaginatedTableRequest): void {
    this.loadHistory(request.page, request.size, request.search);
  }

  onTableClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const row = target.closest('tbody tr.table-row') as HTMLTableRowElement | null;
    if (!row) return;

    const tableRows = Array.from(row.parentElement?.querySelectorAll('tr.table-row') ?? []);
    const rowIndex = tableRows.indexOf(row);
    if (rowIndex < 0) return;

    const eda = this.historyResponse().content[rowIndex];
    if (eda) this.openDialog(eda);
  }

  openDialog(eda: EdaDocument): void {
    this.selectedEda.set(eda);
    this.selectedAnalysis.set('ratings_by_category');
    this.dialogVisible.set(true);
    document.body.classList.add('eda-dialog-open');
  }

  closeDialog(): void {
    this.dialogVisible.set(false);
    document.body.classList.remove('eda-dialog-open');
    window.setTimeout(() => {
      if (!this.dialogVisible()) this.selectedEda.set(null);
    }, 250);
  }

  selectAnalysis(key: EdaAnalysisKey): void {
    if (this.selectedAnalysis() !== key) this.selectedAnalysis.set(key);
  }

  get selectedAnalysisButton(): AnalysisButton {
    return (
      this.analysisButtons.find((button) => button.key === this.selectedAnalysis()) ??
      this.analysisButtons[0]
    );
  }

  getSelectedAnalysisData(): unknown {
    const eda = this.selectedEda();
    return eda ? eda[this.selectedAnalysis()] : null;
  }

  getAnalysisDataEntries(): Array<{ key: string; value: string; icon: string }> {
    const data = this.getSelectedAnalysisData();
    if (!data || typeof data !== 'object') return [];

    return Object.entries(data as Record<string, unknown>).map(([key, value]) => ({
      key: this.formatKey(key),
      value: this.formatValue(value),
      icon: this.getMetricIcon(key),
    }));
  }

  private formatKey(value: string): string {
    return value.replace(/_/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());
  }

  private formatValue(value: unknown): string {
    if (value === null || value === undefined) return '—';
    if (Array.isArray(value)) return `${value.length} items`;
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }

  formatDate(date: string | Date | null | undefined): string {
    if (!date) return '—';
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return String(date);

    return new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(parsedDate);
  }

  exportEda(): void {
    const eda = this.selectedEda();
    if (eda?.eda_id) this.router.navigate(['/operations/export-eda', eda.eda_id]);
  }

  trackAnalysis(_index: number, item: AnalysisButton): string {
    return item.key;
  }

  private getMetricIcon(key: string): string {
    const normalized = key.toLowerCase();
    if (normalized.includes('rating')) return 'bi bi-star-fill';
    if (normalized.includes('percentage') || normalized.includes('paid') || normalized.includes('free')) return 'bi bi-pie-chart-fill';
    if (normalized.includes('install')) return 'bi bi-download';
    if (normalized.includes('review') || normalized.includes('correlation')) return 'bi bi-chat-square-text-fill';
    if (normalized.includes('category')) return 'bi bi-grid-fill';
    if (normalized.includes('price')) return 'bi bi-currency-euro';
    if (normalized.includes('date') || normalized.includes('time')) return 'bi bi-calendar3';
    if (normalized.includes('application') || normalized.includes('app_count')) return 'bi bi-phone-fill';
    if (normalized.includes('total')) return 'bi bi-calculator-fill';
    if (normalized.includes('average') || normalized.includes('median') || normalized.includes('minimum') || normalized.includes('maximum')) return 'bi bi-graph-up';
    return 'bi bi-bar-chart-fill';
  }

  trackEntry(_index: number, item: { key: string; value: string; icon: string }): string {
    return item.key;
  }
}
