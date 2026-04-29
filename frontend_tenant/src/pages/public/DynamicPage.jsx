import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../api/axios';
import { SectionComponentRegistry } from './HomePage';

/**
 * DynamicPage renders any custom page created in the Website Builder.
 * It fetches the page by slug and renders sections via SectionComponentRegistry.
 */
export default function DynamicPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['page', slug],
    queryFn: () => api.get(`/public/pages/${slug}`).then(r => r.data),
  });

  if (isLoading) return (
    <div style={{ padding: '80px 0', maxWidth: 800, margin: '0 auto' }}>
      <div className="skeleton" style={{ height: 60, borderRadius: 8, marginBottom: 20 }} />
      <div className="skeleton" style={{ height: 200, borderRadius: 8 }} />
    </div>
  );

  if (!data?.page) return (
    <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
      <h2 style={{ marginBottom: 8 }}>Page Not Found</h2>
      <p>This page doesn't exist or hasn't been published yet.</p>
    </div>
  );

  const { page } = data;
  const sections = page.sections || [];

  if (sections.length === 0) {
    return (
      <div style={{ padding: '60px 0', maxWidth: 900, margin: '0 auto', padding: '60px 24px' }}>
        <h1 style={{ fontSize: 40, fontWeight: 900, marginBottom: 24 }}>{page.title}</h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>This page has no content yet.</p>
      </div>
    );
  }

  return (
    <>
      {sections.map((section, i) => {
        if (!section.is_visible && section.is_visible !== undefined) return null;
        const Component = SectionComponentRegistry[section.type];
        if (!Component) return null;
        return <Component key={i} {...section.props} />;
      })}
    </>
  );
}
