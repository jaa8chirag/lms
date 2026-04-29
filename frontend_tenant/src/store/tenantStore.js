import { create } from 'zustand';
import api from '../api/axios';

/**
 * Tenant Website Store
 * Fetches and caches the tenant's branding + nav pages from the API.
 * Applies CSS variables to the document root for dynamic theming.
 */
export const useTenantStore = create((set, get) => ({
  tenant: null,
  settings: null,
  navPages: [],
  isLoaded: false,
  error: null,

  /**
   * Fetches tenant site data from the API.
   * Should be called once when the app mounts.
   */
  loadTenant: async () => {
    if (get().isLoaded) return;
    try {
      const { data } = await api.get('/public/website');
      if (data.success) {
        set({
          tenant: data.tenant,
          settings: data.settings,
          navPages: data.nav_pages || [],
          isLoaded: true,
        });
        // Apply tenant's brand colors as CSS variables
        get().applyTheme(data.settings);
      }
    } catch (error) {
      console.error('Failed to load tenant:', error);
      set({ error: 'Failed to load site.', isLoaded: true });
    }
  },

  /**
   * Injects the tenant's color palette into :root CSS variables.
   * This is how we achieve "no-CSS-rebuild" multi-tenancy theming.
   */
  applyTheme: (settings) => {
    if (!settings) return;
    const root = document.documentElement;

    if (settings.primary_color) root.style.setProperty('--color-primary', settings.primary_color);
    if (settings.secondary_color) root.style.setProperty('--color-secondary', settings.secondary_color);
    if (settings.accent_color) root.style.setProperty('--color-accent', settings.accent_color);
    if (settings.font_body) root.style.setProperty('--font-body', `'${settings.font_body}', sans-serif`);
    if (settings.font_heading) root.style.setProperty('--font-heading', `'${settings.font_heading}', sans-serif`);

    // Update document title and favicon
    if (settings.meta_title) document.title = settings.meta_title;
    if (settings.favicon_url) {
      const favicon = document.getElementById('dynamic-favicon');
      if (favicon) favicon.href = settings.favicon_url;
    }
  },
}));
