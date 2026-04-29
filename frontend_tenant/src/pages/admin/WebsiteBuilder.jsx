import React, { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Layout, Plus, Trash2, Eye, Save, Settings,
  GripVertical, ChevronDown, ChevronUp, ToggleLeft, ToggleRight,
  Palette, Type, Image, Globe, Link2, Smartphone
} from 'lucide-react';
import api from '../../api/axios';

// ===== Available Section Types in the Builder =====
const SECTION_TEMPLATES = [
  { type: 'HeroSection', label: 'Hero Banner', icon: '🖼️', description: 'Main banner with headline and CTA button', defaultProps: { headline: 'Your Academy Headline', subtext: 'Empower your students with world-class education.', buttonText: 'Explore Courses', buttonLink: '/courses' } },
  { type: 'FeaturedCourses', label: 'Featured Courses', icon: '📚', description: 'Auto-synced course grid from your LMS', defaultProps: { title: 'Popular Courses', count: 3 } },
  { type: 'StatsSection', label: 'Stats/Numbers', icon: '📊', description: 'Highlight your academy achievements', defaultProps: { stats: [{ value: '1000+', label: 'Students', icon: '👨‍🎓' }, { value: '20+', label: 'Courses', icon: '📖' }] } },
  { type: 'TestimonialsSection', label: 'Testimonials', icon: '⭐', description: 'Student success stories', defaultProps: { title: 'What Students Say', testimonials: [] } },
  { type: 'ContactSection', label: 'CTA / Contact', icon: '📞', description: 'Call-to-action and contact info', defaultProps: { title: 'Ready to Start?', subtext: 'Join our community of learners today.' } },
];

export default function WebsiteBuilder() {
  const queryClient = useQueryClient();
  const [activePageId, setActivePageId] = useState(null);
  const [sections, setSections] = useState([]);
  const [selectedSectionIdx, setSelectedSectionIdx] = useState(null);
  const [activePanel, setActivePanel] = useState('pages'); // pages | sections | theme | seo
  const [themeSettings, setThemeSettings] = useState({});
  const [isDirty, setIsDirty] = useState(false);

  const { data: pagesData, isLoading: pagesLoading } = useQuery({
    queryKey: ['admin-pages'],
    queryFn: () => api.get('/admin/website/pages').then(r => r.data),
    onSuccess: (d) => {
      const firstPage = d.pages?.[0];
      if (firstPage && !activePageId) {
        setActivePageId(firstPage.id);
        setSections(firstPage.sections || []);
      }
    },
  });

  const { data: settingsData } = useQuery({
    queryKey: ['website-settings'],
    queryFn: () => api.get('/admin/website/settings').then(r => r.data),
    onSuccess: (d) => setThemeSettings(d.settings || {}),
  });

  const savePageMutation = useMutation({
    mutationFn: ({ id, sections }) => api.put(`/admin/website/pages/${id}`, { sections }),
    onSuccess: () => { toast.success('Page saved!'); setIsDirty(false); queryClient.invalidateQueries(['admin-pages']); },
    onError: () => toast.error('Failed to save.'),
  });

  const saveThemeMutation = useMutation({
    mutationFn: (data) => api.put('/admin/website/settings', data),
    onSuccess: () => toast.success('Theme updated!'),
  });

  const loadPage = (page) => {
    setActivePageId(page.id);
    setSections(page.sections || []);
    setSelectedSectionIdx(null);
    setIsDirty(false);
  };

  const addSection = (template) => {
    const newSection = { type: template.type, is_visible: true, props: { ...template.defaultProps } };
    setSections(s => [...s, newSection]);
    setSelectedSectionIdx(sections.length);
    setIsDirty(true);
    toast.success(`${template.label} section added!`);
  };

  const updateSection = useCallback((idx, propKey, value) => {
    setSections(s => s.map((sec, i) => i === idx ? { ...sec, props: { ...sec.props, [propKey]: value } } : sec));
    setIsDirty(true);
  }, []);

  const toggleVisibility = (idx) => {
    setSections(s => s.map((sec, i) => i === idx ? { ...sec, is_visible: !sec.is_visible } : sec));
    setIsDirty(true);
  };

  const removeSection = (idx) => {
    setSections(s => s.filter((_, i) => i !== idx));
    if (selectedSectionIdx === idx) setSelectedSectionIdx(null);
    setIsDirty(true);
  };

  const handleSave = () => {
    if (!activePageId) return;
    savePageMutation.mutate({ id: activePageId, sections });
  };

  const pages = pagesData?.pages || [];
  const activePage = pages.find(p => p.id === activePageId);
  const selectedSection = selectedSectionIdx !== null ? sections[selectedSectionIdx] : null;
  const template = selectedSection ? SECTION_TEMPLATES.find(t => t.type === selectedSection.type) : null;

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 60px)', gap: 0, overflow: 'hidden' }}>
      {/* ===== LEFT PANEL: Pages + Sections + Theme ===== */}
      <div style={{ width: 300, flexShrink: 0, background: 'var(--color-surface)', borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Panel Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--color-border)' }}>
          {[
            { key: 'pages', icon: Layout, label: 'Pages' },
            { key: 'sections', icon: Plus, label: 'Add' },
            { key: 'theme', icon: Palette, label: 'Theme' },
          ].map(({ key, icon: Icon, label }) => (
            <button key={key} onClick={() => setActivePanel(key)} style={{
              flex: 1, padding: '12px 4px', background: 'none', border: 'none',
              borderBottom: activePanel === key ? '2px solid var(--color-primary)' : '2px solid transparent',
              color: activePanel === key ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              cursor: 'pointer', fontSize: 12, fontWeight: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
            }}>
              <Icon size={16} />{label}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
          {/* ---- PAGES PANEL ---- */}
          {activePanel === 'pages' && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>Website Pages</div>
              {pages.map(page => (
                <button key={page.id} onClick={() => loadPage(page)} style={{
                  width: '100%', padding: '10px 14px', borderRadius: 8, marginBottom: 4,
                  background: activePageId === page.id ? 'rgba(99,102,241,0.15)' : 'transparent',
                  border: activePageId === page.id ? '1px solid rgba(99,102,241,0.3)' : '1px solid transparent',
                  color: activePageId === page.id ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  cursor: 'pointer', textAlign: 'left', fontSize: 14, fontWeight: 500,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <span>{page.title}</span>
                  <span style={{ fontSize: 10, color: page.is_published ? 'var(--color-success)' : 'var(--color-text-muted)', background: page.is_published ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: 99 }}>
                    {page.is_published ? 'Live' : 'Draft'}
                  </span>
                </button>
              ))}

              {/* Section list for the active page */}
              {activePage && sections.length > 0 && (
                <div style={{ marginTop: 20 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>
                    Sections on "{activePage.title}"
                  </div>
                  <Reorder.Group axis="y" values={sections} onReorder={(s) => { setSections(s); setIsDirty(true); }} style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {sections.map((section, idx) => {
                      const tpl = SECTION_TEMPLATES.find(t => t.type === section.type);
                      return (
                        <Reorder.Item key={`${section.type}-${idx}`} value={section}>
                          <div
                            onClick={() => setSelectedSectionIdx(idx)}
                            style={{
                              padding: '10px 12px', borderRadius: 8, marginBottom: 4, cursor: 'pointer',
                              background: selectedSectionIdx === idx ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.03)',
                              border: `1px solid ${selectedSectionIdx === idx ? 'rgba(99,102,241,0.3)' : 'transparent'}`,
                              display: 'flex', alignItems: 'center', gap: 8,
                              opacity: section.is_visible ? 1 : 0.5,
                            }}
                          >
                            <GripVertical size={14} color="var(--color-text-muted)" style={{ cursor: 'grab', flexShrink: 0 }} />
                            <span style={{ fontSize: 16 }}>{tpl?.icon}</span>
                            <span style={{ flex: 1, fontSize: 13 }}>{tpl?.label || section.type}</span>
                            <button onClick={(e) => { e.stopPropagation(); toggleVisibility(idx); }}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: 2 }}>
                              {section.is_visible ? <ToggleRight size={14} color="var(--color-primary)" /> : <ToggleLeft size={14} />}
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); removeSection(idx); }}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-error)', padding: 2 }}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </Reorder.Item>
                      );
                    })}
                  </Reorder.Group>
                </div>
              )}
            </div>
          )}

          {/* ---- ADD SECTIONS PANEL ---- */}
          {activePanel === 'sections' && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>Add Section</div>
              {SECTION_TEMPLATES.map(template => (
                <button key={template.type} onClick={() => addSection(template)} style={{
                  width: '100%', padding: '12px 14px', borderRadius: 10, marginBottom: 8,
                  background: 'rgba(255,255,255,0.04)', border: '1px solid var(--color-border)',
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <span style={{ fontSize: 20 }}>{template.icon}</span>
                    <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>{template.label}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginLeft: 30 }}>{template.description}</div>
                </button>
              ))}
            </div>
          )}

          {/* ---- THEME PANEL ---- */}
          {activePanel === 'theme' && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 16 }}>Brand & Theme</div>
              {[
                { label: 'Primary Color', key: 'primary_color', type: 'color' },
                { label: 'Secondary Color', key: 'secondary_color', type: 'color' },
                { label: 'Accent Color', key: 'accent_color', type: 'color' },
              ].map(({ label, key, type }) => (
                <div key={key} className="form-group">
                  <label className="form-label">{label}</label>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <input type="color" value={themeSettings[key] || '#6366f1'}
                      onChange={e => setThemeSettings(s => ({ ...s, [key]: e.target.value }))}
                      style={{ width: 40, height: 36, border: 'none', borderRadius: 6, cursor: 'pointer', background: 'none' }} />
                    <input type="text" className="form-input" value={themeSettings[key] || ''} style={{ fontFamily: 'monospace', fontSize: 13 }}
                      onChange={e => setThemeSettings(s => ({ ...s, [key]: e.target.value }))} />
                  </div>
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Meta Title (SEO)</label>
                <input type="text" className="form-input" value={themeSettings.meta_title || ''} placeholder="My Academy"
                  onChange={e => setThemeSettings(s => ({ ...s, meta_title: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Meta Description (SEO)</label>
                <textarea className="form-textarea" value={themeSettings.meta_description || ''} placeholder="About your academy..."
                  onChange={e => setThemeSettings(s => ({ ...s, meta_description: e.target.value }))} />
              </div>
              <button className="btn btn-primary" style={{ width: '100%' }}
                onClick={() => saveThemeMutation.mutate(themeSettings)}
                disabled={saveThemeMutation.isPending}>
                {saveThemeMutation.isPending ? 'Saving...' : 'Save Theme'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ===== MIDDLE: PREVIEW ===== */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--color-bg)' }}>
        {/* Builder Toolbar */}
        <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 12, background: 'var(--color-surface)' }}>
          <span style={{ fontSize: 14, fontWeight: 600, flex: 1, color: 'var(--color-text-secondary)' }}>
            {activePage ? `Editing: ${activePage.title}` : 'Select a page'}
          </span>
          <a href="/" target="_blank" className="btn btn-secondary btn-sm"><Eye size={13} /> Preview</a>
          <button className="btn btn-primary btn-sm" onClick={handleSave}
            disabled={!activePageId || savePageMutation.isPending || !isDirty}>
            <Save size={13} /> {savePageMutation.isPending ? 'Saving...' : isDirty ? 'Save Changes' : 'Saved'}
          </button>
        </div>

        {/* Live Preview iframe (simplified as section list) */}
        <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
          {sections.length === 0 ? (
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-secondary)', gap: 12 }}>
              <Layout size={48} strokeWidth={1} />
              <h3 style={{ fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)' }}>Start Building</h3>
              <p style={{ fontSize: 14, textAlign: 'center', maxWidth: 300 }}>
                Click the <strong>"Add"</strong> tab to add sections to this page.
              </p>
            </div>
          ) : (
            <div>
              {sections.map((section, idx) => {
                const tpl = SECTION_TEMPLATES.find(t => t.type === section.type);
                const isSelected = selectedSectionIdx === idx;
                return (
                  <motion.div
                    key={`${section.type}-${idx}`}
                    onClick={() => setSelectedSectionIdx(idx)}
                    layout
                    style={{
                      marginBottom: 12, borderRadius: 12,
                      border: `2px solid ${isSelected ? 'var(--color-primary)' : 'transparent'}`,
                      cursor: 'pointer', position: 'relative', overflow: 'hidden',
                      opacity: section.is_visible ? 1 : 0.4,
                      transition: 'border-color 0.2s, opacity 0.2s',
                    }}
                  >
                    {/* Section Preview Card */}
                    <div style={{ background: 'var(--color-surface)', padding: '20px 24px', borderRadius: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <span style={{ fontSize: 20 }}>{tpl?.icon}</span>
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{tpl?.label}</span>
                        {!section.is_visible && <span className="badge badge-warning" style={{ fontSize: 10 }}>Hidden</span>}
                      </div>
                      {/* Show key props as preview */}
                      {section.props?.headline && <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>"{section.props.headline}"</div>}
                      {section.props?.title && <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>"{section.props.title}"</div>}
                    </div>

                    {isSelected && (
                      <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 4 }}>
                        <button onClick={(e) => { e.stopPropagation(); toggleVisibility(idx); }}
                          className="btn btn-secondary btn-sm btn-icon">
                          {section.is_visible ? <ToggleRight size={13} color="var(--color-primary)" /> : <ToggleLeft size={13} />}
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); removeSection(idx); }}
                          className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--color-error)', border: '1px solid rgba(239,68,68,0.3)', padding: '4px 8px' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ===== RIGHT PANEL: Section Properties Editor ===== */}
      <AnimatePresence>
        {selectedSection && (
          <motion.div
            key="props-panel"
            initial={{ x: 320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 320, opacity: 0 }}
            style={{ width: 300, flexShrink: 0, background: 'var(--color-surface)', borderLeft: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
          >
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 20 }}>{template?.icon}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{template?.label}</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Edit Properties</div>
              </div>
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
              {/* Dynamic property editors based on section type */}
              {Object.entries(selectedSection.props || {}).map(([key, value]) => {
                if (key === 'testimonials' || key === 'stats') return null; // Complex arrays: skip for now
                return (
                  <div key={key} className="form-group">
                    <label className="form-label" style={{ textTransform: 'capitalize' }}>
                      {key.replace(/_/g, ' ')}
                    </label>
                    {typeof value === 'boolean' ? (
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input type="checkbox" checked={value}
                          onChange={e => updateSection(selectedSectionIdx, key, e.target.checked)} />
                        <span style={{ fontSize: 13 }}>{value ? 'Enabled' : 'Disabled'}</span>
                      </label>
                    ) : typeof value === 'number' ? (
                      <input type="number" className="form-input" value={value}
                        onChange={e => updateSection(selectedSectionIdx, key, parseInt(e.target.value))} />
                    ) : (
                      <input type="text" className="form-input" value={value || ''}
                        onChange={e => updateSection(selectedSectionIdx, key, e.target.value)} />
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
