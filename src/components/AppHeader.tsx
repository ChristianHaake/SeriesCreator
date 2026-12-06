import { CreatorHeader, CreatorLanguageMenu } from '../creator/CreatorShell';
import React, { useRef, useState } from 'react';
import { CheckCircle2, MoreHorizontal, Download, FileText, GraduationCap, Trash2, Upload, Printer } from "lucide-react";
import type { ProjectData } from "../types";
import { useTranslation } from "../i18n";
import { PROJECT_FILE_EXTENSION } from '../domain/projectCodec';
import { resourceLimits } from '../domain/constraints';
import type { ProjectParseError } from '../domain/projectCodec';
import { parseProjectTextInWorker } from '../domain/projectImport';
import { BrandLogo } from './BrandLogo';
import { localizedPath } from '../seo/routes';

export type ProjectImportFailure = ProjectParseError | 'readFailed';

interface Props {
  isHome?: boolean;
  dialogTriggerRef?: React.RefObject<HTMLElement | null>;
  onExport?: () => void;
  onHtmlExport?: () => void;
  onImportValidated?: (data: ProjectData) => void;
  onImportStart?: () => void;
  onImportFailure?: (failure: ProjectImportFailure) => void;
  onShowExamples?: () => void;
  onReset?: () => void;
  onPrint?: () => void;
}

export function AppHeader({
  isHome = false,
  dialogTriggerRef,
  onExport,
  onHtmlExport,
  onImportValidated,
  onImportStart,
  onImportFailure,
  onShowExamples,
  onReset,
  onPrint,
}: Props) {
  const { t, locale, setLocale } = useTranslation();
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > resourceLimits.projectFileBytes) {
      onImportFailure?.('tooLarge');
      input.value = '';
      return;
    }

    setIsImporting(true);
    onImportStart?.();
    try {
      const content = await file.text();
      const parsed = await parseProjectTextInWorker(content, t.seasonFallbackLabel, t.newEpisode);
      if (parsed.ok) {
        onImportValidated?.(parsed.data);
      } else {
        onImportFailure?.(parsed.code);
      }
    } catch {
      onImportFailure?.('readFailed');
    } finally {
      input.value = '';
      setIsImporting(false);
    }
  };

  return (
    <CreatorHeader
      className="app-header"
      identity={
        <a href={localizedPath('/', locale)} className="brand">
          <BrandLogo className="brand__logo" label={t.appTitle} />
          {isHome
            ? <h1 className="brand__tagline">{t.appSubtitle}</h1>
            : <span className="brand__tagline">{t.appSubtitle}</span>}
        </a>
      }
      controls={
        <div className="header-meta">
          <div className="header-meta__top">
            <CreatorLanguageMenu
              value={locale}
              onChange={setLocale}
              languages={['de', 'en', 'fr', 'es', 'nl']}
              label={t.languageLabel}
              selectClassName="language-switcher"
            />

            <span className="local-badge">
              <CheckCircle2 aria-hidden="true" size={16} strokeWidth={2.5} />
              <span>{t.localProcessing}</span>
            </span>
          </div>

          <div className="app-header__controls" role="toolbar" aria-label={t.headerActionsLabel}>
            {/* Save stays out of the menu: this app has no accounts and no server
                copy, so the action that preserves work must never be buried. */}
            {onExport && (
              <button type="button" className="btn-header ui-button ui-button--primary" onClick={onExport} aria-label={t.btnSave} title={t.btnSave}>
                <Download size={16} />
                <span>{t.btnSave}</span>
              </button>
            )}

            <button
              type="button"
              className="btn-header ui-button header-actions__toggle"
              popoverTarget="header-actions-menu"
              aria-label={t.moreActions}
              title={t.moreActions}
            >
              <MoreHorizontal size={16} />
            </button>

            {/* A native popover: Escape, light dismiss and top-layer stacking come
                from the platform. On wide viewports CSS renders it inline instead,
                so the desktop toolbar is unchanged and the toggle is hidden. */}
            <div
              id="header-actions-menu"
              popover="auto"
              className="header-actions__menu"
              // Choosing an action should dismiss the menu; a popover does not
              // close itself when something inside it is activated, so the
              // gallery would otherwise open behind an open menu.
              onClick={(event) => {
                if ((event.target as HTMLElement).closest('button, a')) {
                  event.currentTarget.hidePopover();
                }
              }}
            >
              {onImportValidated && (
                <>
                  <button
                    type="button"
                    className="btn-header ui-button"
                    onClick={(event) => {
                      if (dialogTriggerRef) dialogTriggerRef.current = event.currentTarget;
                      importInputRef.current?.click();
                    }}
                    aria-label={t.btnLoad}
                    title={t.btnLoad}
                    disabled={isImporting}
                    aria-busy={isImporting || undefined}
                  >
                    <Upload size={16} />
                    <span>{t.btnLoad}</span>
                  </button>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept={`.${PROJECT_FILE_EXTENSION},.json,application/json`}
                    className="visually-hidden"
                    aria-label={t.btnLoad}
                    tabIndex={-1}
                    onChange={handleFileUpload}
                    disabled={isImporting}
                  />
                </>
              )}
              {onShowExamples && (
                <button
                  type="button"
                  className="btn-header ui-button"
                  onClick={(event) => {
                    if (dialogTriggerRef) dialogTriggerRef.current = event.currentTarget;
                    onShowExamples();
                  }}
                  aria-label={t.btnExamples}
                  title={t.btnExamples}
                >
                  <FileText size={16} />
                  <span>{t.btnExamples}</span>
                </button>
              )}
              {onHtmlExport && (
                <button type="button" className="btn-header ui-button" onClick={onHtmlExport} aria-label={t.btnHtml} title={t.btnHtml}>
                  <Download size={16} />
                  <span>{t.btnHtml}</span>
                </button>
              )}
              {onPrint && (
                <button type="button" className="btn-header ui-button" onClick={onPrint} aria-label={t.btnPdf} title={t.btnPdf}>
                  <Printer size={16} />
                  <span>{t.btnPdf}</span>
                </button>
              )}
              <a href={localizedPath('/lehrkraefte', locale)} className="btn-header ui-button" aria-label={t.btnTeachers} title={t.btnTeachers}>
                <GraduationCap size={16} />
                <span>{t.btnTeachers}</span>
              </a>
              {/* Destructive, so it sits last rather than first as it did before. */}
              {onReset && (
                <button
                  type="button"
                  className="btn-header ui-button ui-button--danger"
                  onClick={(event) => {
                    if (dialogTriggerRef) dialogTriggerRef.current = event.currentTarget;
                    onReset();
                  }}
                  aria-label={t.btnReset}
                  title={t.btnReset}
                >
                  <Trash2 size={16} />
                  <span>{t.btnReset}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      }
    />
  );
}
