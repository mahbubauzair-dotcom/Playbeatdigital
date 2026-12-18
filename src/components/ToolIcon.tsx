import React from 'react';
import {
  Files,
  FileArchive,
  ImageDown,
  FileImage,
  Contact,
  QrCode,
  Calendar,
  FileText,
  Scaling,
  Keyboard,
  Scissors,
  Receipt,
  Percent,
  KeyRound,
  Ruler,
  ArrowLeftRight,
  Braces,
  Binary,
  Fingerprint,
  GitCompareArrows,
  Wrench,
} from 'lucide-react';

interface ToolIconProps {
  name: string;
  className?: string;
}

export const ToolIcon: React.FC<ToolIconProps> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'Files':
      return <Files className={className} aria-hidden="true" />;
    case 'FileArchive':
      return <FileArchive className={className} aria-hidden="true" />;
    case 'ImageDown':
      return <ImageDown className={className} aria-hidden="true" />;
    case 'FileImage':
      return <FileImage className={className} aria-hidden="true" />;
    case 'Contact':
      return <Contact className={className} aria-hidden="true" />;
    case 'QrCode':
      return <QrCode className={className} aria-hidden="true" />;
    case 'Calendar':
      return <Calendar className={className} aria-hidden="true" />;
    case 'FileText':
      return <FileText className={className} aria-hidden="true" />;
    case 'Scaling':
      return <Scaling className={className} aria-hidden="true" />;
    case 'Keyboard':
      return <Keyboard className={className} aria-hidden="true" />;
    case 'Scissors':
      return <Scissors className={className} aria-hidden="true" />;
    case 'Receipt':
      return <Receipt className={className} aria-hidden="true" />;
    case 'Percent':
      return <Percent className={className} aria-hidden="true" />;
    case 'KeyRound':
      return <KeyRound className={className} aria-hidden="true" />;
    case 'Ruler':
      return <Ruler className={className} aria-hidden="true" />;
    case 'ArrowLeftRight':
      return <ArrowLeftRight className={className} aria-hidden="true" />;
    case 'Braces':
      return <Braces className={className} aria-hidden="true" />;
    case 'Binary':
      return <Binary className={className} aria-hidden="true" />;
    case 'Fingerprint':
      return <Fingerprint className={className} aria-hidden="true" />;
    case 'GitCompareArrows':
      return <GitCompareArrows className={className} aria-hidden="true" />;
    default:
      return <Wrench className={className} aria-hidden="true" />;
  }
};
