import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ContactPage } from './ContactPage';
import { SupportPage } from './SupportPage';
import {
  BUY_ME_A_COFFEE_URL,
  CONTACT_MAILTO,
  CREATOR_ERROR_FORM_URL,
  CREATOR_FEATURE_FORM_URL,
} from './feedbackLinks';
import type { Language } from '../i18n';

const locales: Language[] = ['de', 'en', 'fr', 'es', 'nl'];

describe('SupportPage', () => {
  it.each(locales)('renders canonical SMC-style support structure in %s', (locale) => {
    const { container } = render(<SupportPage locale={locale} />);

    expect(container.querySelector('.support-page__hero')).not.toBeNull();
    expect(container.querySelector('.support-page__icon')).not.toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(2);

    const links = screen.getAllByRole('link');
    const hrefs = links.map((link) => link.getAttribute('href'));
    expect(hrefs).toContain(BUY_ME_A_COFFEE_URL);
    expect(hrefs).toContain(CREATOR_ERROR_FORM_URL);
    expect(hrefs).toContain(CREATOR_FEATURE_FORM_URL);
    expect(hrefs).toContain(CONTACT_MAILTO);

    for (const url of [BUY_ME_A_COFFEE_URL, CREATOR_ERROR_FORM_URL, CREATOR_FEATURE_FORM_URL]) {
      const externalLink = links.find((link) => link.getAttribute('href') === url);
      expect(externalLink).toHaveAttribute('target', '_blank');
      expect(externalLink).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});

describe('ContactPage', () => {
  it.each(locales)('renders combined contact standard in %s', (locale) => {
    const { container } = render(<ContactPage locale={locale} />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(container.querySelector('.contact-page__pills')).not.toBeNull();
    expect(container.querySelector('.contact-page__profiles')).not.toBeNull();

    const links = screen.getAllByRole('link');
    const hrefs = links.map((link) => link.getAttribute('href'));
    expect(hrefs).toContain(CONTACT_MAILTO);
    expect(hrefs).toContain(CREATOR_ERROR_FORM_URL);
    expect(hrefs).toContain(CREATOR_FEATURE_FORM_URL);
    expect(hrefs).toContain('https://www.linkedin.com/in/christianhaake/');
    expect(hrefs).toContain('https://www.instagram.com/_haake/');
    expect(hrefs).toContain('https://www.threads.com/@_haake');
  });
});
