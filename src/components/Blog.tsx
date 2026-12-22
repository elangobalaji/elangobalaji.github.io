import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Calendar,
  Tag,
  X,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import { BlogPost, BlogCategory } from '../types';

interface BlogProps {
  initialPosts: BlogPost[];
  isDark: boolean;
}

const CATEGORIES: Array<'All' | BlogCategory> = [
  'All',
  'Achievement',
  'Research',
  'Conference',
  'Update',
];

function getCategoryBadgeClass(category: BlogCategory): string {
  switch (category) {
    case 'Achievement':
      return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-200 dark:border-amber-800';
    case 'Research':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800';
    case 'Conference':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-200 dark:border-purple-800';
    default:
      return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800';
  }
}

export const Blog: React.FC<BlogProps> = ({ initialPosts, isDark }) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  const filteredPosts = useMemo(() => {
    return initialPosts.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.content.some((p) => p.toLowerCase().includes(q)) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [initialPosts, selectedCategory, searchQuery]);

  // Close modal on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activePost) {
        setActivePost(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePost]);

  return (
    <section id="blog" className="py-12 border-t border-rule dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="mb-6 pb-4 border-b border-rule dark:border-slate-800">
          <h2 className="text-xl font-bold tracking-tight text-ink dark:text-white">
            Blog &amp; Updates
          </h2>
          <p className="text-xs sm:text-sm text-ink-soft dark:text-slate-400 mt-1">
            Achievements, conference reflections, beamtime stories, and detailed research updates.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded text-xs font-medium border transition-colors ${
                  selectedCategory === cat
                    ? 'bg-terracotta text-white border-terracotta'
                    : isDark
                    ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    : 'bg-surface border-rule text-ink-soft hover:border-terracotta hover:text-terracotta'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full sm:w-56 pl-8 pr-3 py-1.5 text-xs rounded border transition-colors ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-slate-200 placeholder-slate-500 focus:border-orange-400'
                  : 'bg-surface border-slate-300 text-ink placeholder-slate-400 focus:border-terracotta'
              }`}
            />
          </div>
        </div>

        {/* Posts Feed */}
        {filteredPosts.length === 0 ? (
          <div
            className={`p-10 rounded-xl border text-center space-y-2 ${
              isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-surface border-rule'
            }`}
          >
            <BookOpen className="w-6 h-6 mx-auto text-muted" />
            <p className="text-sm font-medium text-ink dark:text-white">
              No posts found matching your filter.
            </p>
            <p className="text-xs text-muted">
              Try selecting another category or clearing your search query.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                onClick={() => setActivePost(post)}
                className={`group rounded-xl border overflow-hidden cursor-pointer transition-all duration-200 ${
                  isDark
                    ? 'bg-slate-900/60 border-slate-800 hover:border-slate-600'
                    : 'bg-surface border-rule hover:border-terracotta/50 hover:shadow-sm'
                }`}
              >
                <div className={`flex flex-col ${post.image ? 'md:flex-row' : ''}`}>
                  {post.image && (
                    <div className="md:w-72 lg:w-80 shrink-0 h-52 md:h-auto overflow-hidden bg-slate-100 dark:bg-slate-800 relative">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                  )}

                  <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      {/* Meta Row */}
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-semibold ${getCategoryBadgeClass(
                            post.category
                          )}`}
                        >
                          {post.category}
                        </span>
                        <span className="inline-flex items-center space-x-1 font-mono text-xs text-muted dark:text-slate-400">
                          <Calendar className="w-3 h-3" />
                          <span>{post.date}</span>
                        </span>
                      </div>

                      {/* Title */}
                      <h3 className="font-display text-lg sm:text-xl font-medium tracking-tight text-ink dark:text-white group-hover:text-terracotta dark:group-hover:text-orange-400 transition-colors leading-snug">
                        {post.title}
                      </h3>

                      {/* Summary */}
                      <p className="text-xs sm:text-sm text-ink-soft dark:text-slate-300 leading-relaxed">
                        {post.summary}
                      </p>
                    </div>

                    {/* Footer Tags & Action */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-rule/70 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {post.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className={`inline-flex items-center space-x-1 text-[11px] px-2 py-0.5 rounded ${
                              isDark
                                ? 'bg-slate-800 text-slate-300'
                                : 'bg-paper text-muted border border-rule/80'
                            }`}
                          >
                            <Tag className="w-2.5 h-2.5" />
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>

                      <span className="inline-flex items-center space-x-1 text-xs font-semibold text-terracotta dark:text-orange-400">
                        <span>Read Full Post</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Full Post Reader Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-xs"
          onClick={() => setActivePost(null)}
        >
          <div
            className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border shadow-2xl ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-100'
                : 'bg-surface border-rule text-ink'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Sticky Modal Top Bar */}
            <div
              className={`sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b backdrop-blur-md ${
                isDark
                  ? 'bg-slate-900/95 border-slate-800'
                  : 'bg-surface/95 border-rule'
              }`}
            >
              <div className="flex items-center space-x-2">
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-semibold ${getCategoryBadgeClass(
                    activePost.category
                  )}`}
                >
                  {activePost.category}
                </span>
                <span className="font-mono text-xs text-muted dark:text-slate-400">
                  {activePost.date}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActivePost(null)}
                className="p-1.5 rounded-lg text-muted hover:text-ink dark:hover:text-white"
                aria-label="Close post"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Post Body */}
            <div className="p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-ink dark:text-white leading-snug">
                {activePost.title}
              </h2>

              {activePost.image && (
                <figure className="space-y-2">
                  <div className="rounded-xl overflow-hidden border border-rule dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                    <img
                      src={activePost.image}
                      alt={activePost.title}
                      className="w-full max-h-[420px] object-cover"
                    />
                  </div>
                  {activePost.imageCaption && (
                    <figcaption className="text-xs text-muted dark:text-slate-400 italic text-center">
                      {activePost.imageCaption}
                    </figcaption>
                  )}
                </figure>
              )}

              <div className="space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                {activePost.content.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {activePost.tags.length > 0 && (
                <div className="pt-4 border-t border-rule dark:border-slate-800 flex flex-wrap gap-1.5">
                  {activePost.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`inline-flex items-center space-x-1 text-xs px-2.5 py-0.5 rounded ${
                        isDark
                          ? 'bg-slate-800 text-slate-300'
                          : 'bg-paper text-muted border border-rule'
                      }`}
                    >
                      <Tag className="w-3 h-3" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
