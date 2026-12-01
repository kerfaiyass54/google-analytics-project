import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { PredictionRecord, PredictionService } from '../../core/services/prediction.service';

@Component({
  selector: 'app-prediction-history-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './prediction-history-page.html',
  styleUrl: './prediction-history-page.css',
})
export class PredictionHistoryPage implements OnInit {
  private readonly predictions = inject(PredictionService);
  readonly records = signal<PredictionRecord[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly selected = signal<PredictionRecord | null>(null);
  readonly filter = signal<'all' | 'regression' | 'classification'>('all');

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.predictions.mine().subscribe({
      next: rows => { this.records.set(rows ?? []); this.loading.set(false); },
      error: err => {
        this.error.set(err?.error?.detail || 'Could not load your prediction history.');
        this.loading.set(false);
      },
    });
  }

  get visibleRecords(): PredictionRecord[] {
    const rows = this.records();
    return this.filter() === 'all' ? rows : rows.filter(row => row.task === this.filter());
  }

  inputAttributes(record: PredictionRecord): Array<{ key: string; value: unknown }> {
    return Object.entries(record.input_data ?? {}).map(([key, value]) => ({ key, value }));
  }

  showDetails(record: PredictionRecord): void { this.selected.set(record); }
  closeDetails(): void { this.selected.set(null); }
}
