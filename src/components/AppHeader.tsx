import { CreatorHeader } from '../creator/CreatorShell';
import { creatorCopy } from '../creator/creator-copy';
import React, { useRef, useState } from 'react';
import { CheckCircle2, Menu, Download, Trash2, Upload, FileDown } from "lucide-react";
import type { ProjectData } from "../types";
import { useTranslation } from "../i18n";
import { PROJECT_FILE_EXTENSION } from '../domain/projectCodec';
import { resourceLimits } from '../domain/constraints';
import type { ProjectParseError } from '../domain/projectCodec';
import { parseProjectTextInWorker } from '../domain/projectImport';
import { BrandLogo } from './BrandLogo';
import { localizedPath } from '../seo/routes';

const LANGUAGE_CODES = ['de', 'en', 'fr', 'es', 'nl'] as const;
const LANGUAGE_FLAGS = { de: '🇩🇪', en: '🇬🇧', fr: '🇫🇷', es: '🇪🇸', nl: '🇳🇱' } as const;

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
  onPdfExport?: () => void;
  pdfBusy?: boolean;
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
  onPdfExport,
  pdfBusy = false,
}: Props) {
  const { t, locale, setLocale } = useTranslation();
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const menuToggleRef = useRef<HTMLButtonElement | null>(null);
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
        <div className="header-identity">
          <a href={localizedPath('/', locale)} className="brand">
            <BrandLogo className="brand__logo" label={t.appTitle} />
            {isHome
              ? <h1 className="brand__tagline">{t.appSubtitle}</h1>
              : <span className="brand__tagline">{t.appSubtitle}</span>}
          </a>

        </div>
      }
      controls={
        <div className="header-meta">
          <span className="local-badge">
            <CheckCircle2 aria-hidden="true" size={16} strokeWidth={2.5} />
            <span>{t.localProcessing}</span>
          </span>
          <div className="app-header__controls" role="toolbar" aria-label={t.headerControlsLabel}>
            {/* Save stays out of the menu: this app has no accounts and no server
                copy, so the action that preserves work must never be buried. */}
            {onExport && (
              <button type="button" className="btn-header ui-button ui-button--primary" onClick={onExport} aria-label={t.btnSave} title={t.btnSave}>
                <Download size={16} />
                <span>{t.btnSave}</span>
              </button>
            )}

            {/* The language control shows the flag only, like the other haak3
                apps. The label stays in the accessibility tree, so the select
                keeps its accessible name. */}
            <label data-creator-language="">
              <span className="visually-hidden">{t.languageLabel}</span>
              <select className="language-switcher" value={locale} onChange={(event) => {
                const selected = LANGUAGE_CODES.find(code => code === event.currentTarget.value);
                if (selected) setLocale(selected);
              }}>
                {LANGUAGE_CODES.map(code => (
                  <option key={code} value={code} lang={code} aria-label={creatorCopy[code].name}>
                    {LANGUAGE_FLAGS[code]}
                  </option>
                ))}
              </select>
            </label>

            {/* The burger closes the row, so the flag sits directly next to it.
                Icon only, like in the other apps; the name comes from the
                aria-label and the tooltip. */}
            <button
              ref={menuToggleRef}
              type="button"
              className="btn-header ui-button header-actions__toggle"
              popoverTarget="header-actions-menu"
              aria-label={t.moreActions}
              title={t.moreActions}
            >
              <Menu size={18} aria-hidden="true" />
            </button>

            {/* The native popover supports Escape and light dismiss on every viewport. */}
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
              <nav className="header-actions__links" aria-label={t.moreActions}>
                <a href={localizedPath('/hilfe', locale)}>{t.footerHelp}</a>
                <a
                  href={localizedPath('/beispiele', locale)}
                  onClick={(event) => {
                    if (!onShowExamples || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    if (dialogTriggerRef) dialogTriggerRef.current = menuToggleRef.current ?? event.currentTarget;
                    onShowExamples();
                  }}
                >
                  {t.footerExamples}
                </a>
                <a href={localizedPath('/ueber', locale)}>{t.footerAbout}</a>
                <a href={localizedPath('/lehrkraefte', locale)}>{t.footerTeachers}</a>
                <a href={localizedPath('/kontakt', locale)}>{t.footerContact}</a>
                <a href={localizedPath('/unterstuetzung', locale)}>{t.footerSupport}</a>
                <div className="header-actions__legal">
                <a href={localizedPath('/nutzungsbedingungen', locale)}>{t.footerTerms}</a>
                <a href={localizedPath('/datenschutz', locale)}>{t.footerPrivacyPolicy}</a>
                <a href={localizedPath('/impressum', locale)}>{t.footerImprint}</a>
                </div>
              </nav>
              <div className="header-actions__tools">
              {onImportValidated && (
                <>
                  <button
                    type="button"
                    className="btn-header ui-button"
                    onClick={(event) => {
                      if (dialogTriggerRef) dialogTriggerRef.current = menuToggleRef.current ?? event.currentTarget;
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
              {onHtmlExport && (
                <button type="button" className="btn-header ui-button" onClick={onHtmlExport} aria-label={t.btnHtml} title={t.btnHtml}>
                  <Download size={16} />
                  <span>{t.btnHtml}</span>
                </button>
              )}
              {onPdfExport && (
                <button type="button" className="btn-header ui-button" onClick={onPdfExport} disabled={pdfBusy} aria-busy={pdfBusy} aria-label={pdfBusy ? t.msgPdfPreparing : t.btnPdf} title={t.btnPdf}>
                  <FileDown aria-hidden="true" size={16} />
                  <span>{pdfBusy ? t.msgPdfPreparing : t.btnPdf}</span>
                </button>
              )}
              {/* Destructive, so it sits last rather than first as it did before. */}
              {onReset && (
                <button
                  type="button"
                  className="btn-header ui-button ui-button--danger"
                  onClick={(event) => {
                    if (dialogTriggerRef) dialogTriggerRef.current = menuToggleRef.current ?? event.currentTarget;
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
        </div>
      }
    />
  );
}
