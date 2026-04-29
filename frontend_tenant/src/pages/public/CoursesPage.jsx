import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, ChevronDown } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../api/axios';
import { CourseCard } from './HomePage';

export default function CoursesPage() {
  const [filters, setFilters] = useState({ search: '', category: '', sort: 'newest', page: 1 });

  const { data, isLoading } = useQuery({
    queryKey: ['public-courses', filters],
    queryFn: () => api.get('/public/courses', { params: filters }).then(r => r.data),
    keepPreviousData: true,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/public/categories').then(r => r.data),
  });

  const updateFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));

  return (
    <div style={{ padding: '48px 0', background: 'var(--color-bg)', minHeight: '100vh' }}>
      <div className="container">
        {/* ---- Header ---- */}
        <div style={{ marginBottom: 40, textAlign: 'center' }}>
          <h1 style={{ fontSize: 40, fontWeight: 900, marginBottom: 12 }}>All Courses</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 16 }}>
            {data?.total ? `${data.total} courses available` : 'Explore our catalog'}
          </p>
        </div>

        {/* ---- Filters Bar ---- */}
        <div style={{
          display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 32,
          padding: '16px 20px', background: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)',
          alignItems: 'center',
        }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input
              type="text"
              placeholder="Search courses..."
              className="form-input"
              style={{ paddingLeft: 36 }}
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
            />
          </div>

          {/* Category */}
          <select className="form-select" style={{ width: 'auto', minWidth: 160 }}
            value={filters.category}
            onChange={(e) => updateFilter('category', e.target.value)}>
            <option value="">All Categories</option>
            {categoriesData?.categories?.map(cat => (
              <option key={cat.id} value={cat.slug}>{cat.name}</option>
            ))}
          </select>

          {/* Sort */}
          <select className="form-select" style={{ width: 'auto', minWidth: 160 }}
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}>
            <option value="newest">Newest First</option>
            <option value="popular">Most Popular</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
          </select>
        </div>

        {/* ---- Course Grid ---- */}
        {isLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
            {Array(6).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 320, borderRadius: 16 }} />)}
          </div>
        ) : data?.courses?.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--color-text-secondary)' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
            <h3 style={{ marginBottom: 8 }}>No courses found</h3>
            <p>Try adjusting your filters or search term.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
            {data?.courses?.map((course, i) => (
              <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <CourseCard course={course} />
              </motion.div>
            ))}
          </div>
        )}

        {/* ---- Pagination ---- */}
        {data?.pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
            {Array.from({ length: data.pages }, (_, i) => i + 1).map(page => (
              <button key={page}
                className={`btn ${page === filters.page ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => setFilters(f => ({ ...f, page }))}>
                {page}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
