import { ChangeDetectionStrategy, Component, input, Type } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import type { LucideIconBase } from '@lucide/angular';
import * as Icons from '@core/utils/icons';

@Component({
  selector: 'app-icon',
  imports: [NgComponentOutlet],
  templateUrl: './icon.html',
  styleUrl: './icon.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Icon {
  static readonly Eye = Icons.Eye;
  static readonly EyeOff = Icons.EyeOff;
  static readonly Circle = Icons.Circle;
  static readonly CircleCheck = Icons.CircleCheck;
  static readonly LayoutDashboard = Icons.LayoutDashboard;
  static readonly Settings = Icons.Settings;
  static readonly LogOut = Icons.LogOut;
  static readonly Mail = Icons.Mail;
  static readonly Plus = Icons.Plus;
  static readonly Trash2 = Icons.Trash2;
  static readonly RefreshCw = Icons.RefreshCw;
  static readonly CheckCircle2 = Icons.CheckCircle2;
  static readonly AlertCircle = Icons.AlertCircle;
  static readonly Clock = Icons.Clock;
  static readonly ChevronRight = Icons.ChevronRight;
  static readonly ChevronUp = Icons.ChevronUp;
  static readonly ChevronDown = Icons.ChevronDown;
  static readonly Server = Icons.Server;
  static readonly Filter = Icons.Filter;
  static readonly X = Icons.X;
  static readonly Info = Icons.Info;
  static readonly User = Icons.User;
  static readonly Phone = Icons.Phone;
  static readonly Bell = Icons.Bell;
  static readonly BellOff = Icons.BellOff;
  static readonly Send = Icons.Send;
  static readonly XCircle = Icons.XCircle;
  static readonly Unlink2 = Icons.Unlink2;
  static readonly FileText = Icons.FileText;
  static readonly ExternalLink = Icons.ExternalLink;
  static readonly Download = Icons.Download;
  static readonly MoreHorizontal = Icons.MoreHorizontal;
  static readonly ZoomIn = Icons.ZoomIn;
  static readonly ZoomOut = Icons.ZoomOut;
  static readonly ChevronLeft = Icons.ChevronLeft;
  static readonly ScanLine = Icons.ScanLine;

  readonly icon = input.required<Type<LucideIconBase>>();
  readonly size = input<number>(20);
  readonly strokeWidth = input<number>(1.5);
  readonly class = input<string>('');
}
