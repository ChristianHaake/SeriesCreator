import React from 'react';
import type { ProjectData } from '../types';
import { displayCompletion } from '../domain/completion';

interface Props {
  data: ProjectData;
  completionLabel: string;
  castLabel: string;
  genreLabel: string;
  authorLabel: string;
  episodesLabel: string;
  noCoverLabel: string;
  noImageLabel: string;
  episodeLearningDepthLabel: string;
  reflectionLabel: string;
  noReflectionLabel: string;
  customSectionLabel: string;
  sourcesLabel: string;
  noSourcesLabel: string;
}

// Native browser printing only; the direct PDF download uses domain/exportPdf.
export const PrintLayout = React.memo(function PrintLayout({
  data,
  completionLabel,
  castLabel,
  genreLabel,
  authorLabel,
  episodesLabel,
  noCoverLabel,
  noImageLabel,
  episodeLearningDepthLabel,
  reflectionLabel,
  noReflectionLabel,
  customSectionLabel,
  sourcesLabel,
  noSourcesLabel,
}: Props) {
  const completion = displayCompletion(data);

  return (
    <div
      id="print-layout-container"
      // Hidden from screen and from assistive tech; `@media print` reveals it.
      aria-hidden="true"
      style={{
        width: '1200px', // Fixed high-res width
        backgroundColor: '#141414', // Dark mode background
        color: '#ffffff',
        fontFamily: 'sans-serif',
        padding: '60px',
        boxSizing: 'border-box'
      }}
    >
      {/* Header / Hero */}
      <div style={{ display: 'flex', gap: '40px', marginBottom: '60px' }}>
        {data.coverUrl ? (
          <img src={data.coverUrl} alt={data.title} style={{ width: '400px', height: '600px', objectFit: 'cover', borderRadius: '8px' }} />
        ) : (
          <div style={{ width: '400px', height: '600px', backgroundColor: '#333', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#666', fontSize: '24px' }}>{noCoverLabel}</span>
          </div>
        )}
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h1 style={{ fontSize: '64px', margin: '0 0 20px 0', fontWeight: 'bold' }}>{data.title}</h1>
          
          <div style={{ display: 'flex', gap: '20px', fontSize: '24px', fontWeight: 'bold', marginBottom: '30px', alignItems: 'center' }}>
            <span style={{ color: '#fb923c' }}>{completionLabel} {completion}%</span>
            <span>{new Date().getFullYear()}</span>
            <span style={{ border: '2px solid #a3a3a3', padding: '4px 10px', borderRadius: '4px' }}>{data.ageRating}</span>
          </div>
          
          <p style={{ fontSize: '28px', lineHeight: '1.4', marginBottom: '40px' }}>{data.description}</p>
          
          <div style={{ fontSize: '24px', color: '#a3a3a3' }}>
            {data.author && <p style={{ margin: '10px 0' }}><strong style={{ color: 'white' }}>{authorLabel}:</strong> {data.author}</p>}
            <p style={{ margin: '10px 0' }}><strong style={{ color: 'white' }}>{castLabel}</strong> {data.cast}</p>
            <p style={{ margin: '10px 0' }}><strong style={{ color: 'white' }}>{genreLabel}</strong> {data.genre}</p>
          </div>
        </div>
      </div>

      {/* Episodes grouped by season */}
      <h2 style={{ fontSize: '48px', borderBottom: '4px solid #fb923c', display: 'inline-block', paddingBottom: '10px', marginBottom: '40px' }}>{episodesLabel}</h2>

      {data.seasons.map((season, seasonIndex) => (
        <section key={season.id} data-print-season style={{ marginBottom: seasonIndex < data.seasons.length - 1 ? '48px' : 0 }}>
          {season.title && (
            <h3 style={{ fontSize: '34px', color: '#fb923c', margin: '0 0 24px 0' }}>{season.title}</h3>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '40px' }}>
            {season.episodes.map((ep, index) => (
              <div key={ep.id} data-print-episode style={{ display: 'flex', gap: '20px', backgroundColor: '#222', padding: '20px', borderRadius: '8px' }}>
                <div style={{ width: '200px', height: '112px', flexShrink: 0, backgroundColor: '#333', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                  {ep.thumbnailUrl ? (
                    <img src={ep.thumbnailUrl} alt={ep.altText || ep.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>{noImageLabel}</div>
                  )}
                </div>
                <div>
                  <h4 style={{ fontSize: '28px', margin: '0 0 10px 0' }}>{index + 1}. {ep.title}</h4>
                  <p style={{ fontSize: '20px', color: '#a3a3a3', margin: 0, lineHeight: '1.4' }}>{ep.summary}</p>
                  {ep.learningDepth && (
                    <section style={{ marginTop: '16px' }}>
                      <h5 style={{ fontSize: '18px', margin: '0 0 6px', color: '#fb923c' }}>{episodeLearningDepthLabel}</h5>
                      <p style={{ fontSize: '18px', color: '#d4d4d4', margin: 0, lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{ep.learningDepth}</p>
                    </section>
                  )}
                  {ep.contentBlocks?.map((block) => block.type === 'text' ? (
                    <section key={block.id} style={{ marginTop: '16px' }}>
                      {block.title && <h5 style={{ fontSize: '18px', margin: '0 0 6px', color: '#fb923c' }}>{block.title}</h5>}
                      <p style={{ fontSize: '18px', color: '#d4d4d4', margin: 0, lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>{block.body}</p>
                    </section>
                  ) : (
                    <figure key={block.id} style={{ margin: '16px 0 0' }}>
                      <img src={block.imageUrl} alt={block.altText} style={{ borderRadius: '4px', display: 'block', maxWidth: '100%' }} />
                      {block.caption && <figcaption style={{ color: '#d4d4d4', fontSize: '16px', marginTop: '6px' }}>{block.caption}</figcaption>}
                    </figure>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Details: reflection, optional custom section, sources — mirrors exportHtml */}
      <section data-print-section style={{ marginTop: '60px' }}>
        <h2 style={{ fontSize: '48px', borderBottom: '4px solid #fb923c', display: 'inline-block', paddingBottom: '10px', marginBottom: '30px' }}>{reflectionLabel}</h2>
        <p style={{ fontSize: '20px', lineHeight: '1.5', margin: 0, whiteSpace: 'pre-wrap' }}>{data.reflection || noReflectionLabel}</p>
      </section>

      {(data.customConceptTitle || data.customConceptText) && (
        <section data-print-section style={{ marginTop: '50px' }}>
          <h2 style={{ fontSize: '48px', borderBottom: '4px solid #fb923c', display: 'inline-block', paddingBottom: '10px', marginBottom: '30px' }}>{data.customConceptTitle || customSectionLabel}</h2>
          <p style={{ fontSize: '20px', lineHeight: '1.5', margin: 0, whiteSpace: 'pre-wrap' }}>{data.customConceptText}</p>
        </section>
      )}

      <section data-print-section style={{ marginTop: '50px' }}>
        <h2 style={{ fontSize: '48px', borderBottom: '4px solid #fb923c', display: 'inline-block', paddingBottom: '10px', marginBottom: '30px' }}>{sourcesLabel}</h2>
        <p style={{ fontSize: '20px', lineHeight: '1.5', margin: 0, whiteSpace: 'pre-wrap' }}>{data.sources || noSourcesLabel}</p>
      </section>
    </div>
  );
});
