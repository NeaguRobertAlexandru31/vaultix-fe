import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  signal,
  input,
  ChangeDetectorRef,
  inject,
} from '@angular/core';
import * as pdfjs from 'pdfjs-dist';
import type { PDFDocumentProxy, PDFDocumentLoadingTask, RenderTask } from 'pdfjs-dist';

import { Icon } from '@shared/components/icon/icon';
import { Button } from '@shared/components/button/button';

pdfjs.GlobalWorkerOptions.workerSrc = '/assets/pdf.worker.min.mjs';

@Component({
  selector: 'app-pdf-viewer',
  imports: [Icon, Button],
  templateUrl: './pdf-viewer.html',
  styleUrl: './pdf-viewer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PdfViewer implements OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly cdr = inject(ChangeDetectorRef);

  readonly url = input.required<string>();

  readonly Icon = Icon;

  readonly loading = signal(true);
  readonly error = signal(false);
  readonly currentPage = signal(1);
  readonly totalPages = signal(0);
  readonly scale = signal(1.2);

  readonly canGoBack = computed(() => this.currentPage() > 1);
  readonly canGoForward = computed(() => this.currentPage() < this.totalPages());

  private loadingTask: PDFDocumentLoadingTask | null = null;
  private pdfDoc: PDFDocumentProxy | null = null;
  private renderTask: RenderTask | null = null;

  constructor() {
    effect(() => {
      const u = this.url();
      if (u) void this.loadPdf(u);
    });
  }

  private async loadPdf(url: string): Promise<void> {
    this.loading.set(true);
    this.error.set(false);
    this.currentPage.set(1);

    try {
      await this.loadingTask?.destroy();
      this.loadingTask = pdfjs.getDocument({ url });
      this.pdfDoc = await this.loadingTask.promise;
      this.totalPages.set(this.pdfDoc.numPages);

      // Togli loading per far apparire il canvas nel DOM, poi renderizza
      this.loading.set(false);
      this.cdr.detectChanges();
      await this.renderPage(1);
    } catch {
      this.loading.set(false);
      this.error.set(true);
    }
  }

  private async renderPage(pageNum: number): Promise<void> {
    if (!this.pdfDoc || !this.canvasRef) return;

    this.renderTask?.cancel();

    const page = await this.pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: this.scale() });
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d')!;

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    this.renderTask = page.render({ canvas, canvasContext: ctx as unknown as CanvasRenderingContext2D, viewport });
    await this.renderTask.promise;
    await page.cleanup();
  }

  async goToPrev(): Promise<void> {
    if (!this.canGoBack()) return;
    const page = this.currentPage() - 1;
    this.currentPage.set(page);
    await this.renderPage(page);
  }

  async goToNext(): Promise<void> {
    if (!this.canGoForward()) return;
    const page = this.currentPage() + 1;
    this.currentPage.set(page);
    await this.renderPage(page);
  }

  async zoomIn(): Promise<void> {
    this.scale.update(s => Math.min(s + 0.2, 3));
    await this.renderPage(this.currentPage());
  }

  async zoomOut(): Promise<void> {
    this.scale.update(s => Math.max(s - 0.2, 0.6));
    await this.renderPage(this.currentPage());
  }

  ngOnDestroy(): void {
    this.renderTask?.cancel();
    void this.loadingTask?.destroy();
  }
}
