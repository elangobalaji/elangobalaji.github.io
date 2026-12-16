import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  PenLine,
  Plus,
  Search,
  Calendar,
  Tag,
  Image as ImageIcon,
  Upload,
  X,
  ArrowRight,
  Trash2,
  Copy,
  Check,
  Code,
} from 'lucide-react';
import { BlogPost, BlogCategory } from '../types';

interface BlogProps {
  initialPosts: BlogPost[];
  isDark: boolean;
}

const STORAGE_KEY = 'portfolio_custom_blog_posts_v1';
const CATEGORIES: Array<'All' | BlogCategory> = [
  'All',
  'Achievement',
  'Research',
  'Conference',
  'Update',
];

function getDefaultDateString(): string {
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date());
}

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
  const [customPosts, setCustomPosts] = useState<BlogPost[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore malformed local storage
    }
    return [];
  });

  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  // Composer Form State
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(getDefaultDateString);
  const [category, setCategory] = useState<BlogCategory>('Achievement');
  const [summary, setSummary] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [image, setImage] = useState('');
  const [imageCaption, setImageCaption] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allPosts = useMemo(() => [...customPosts, ...initialPosts], [customPosts, initialPosts]);

  const filteredPosts = useMemo(() => {
    return allPosts.filter((post) => {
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
  }, [allPosts, selectedCategory, searchQuery]);

  // Close modals on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (composerOpen) setComposerOpen(false);
        else if (activePost) setActivePost(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [composerOpen, activePost]);

  const persistCustomPosts = (nextPosts: BlogPost[]) => {
    setCustomPosts(nextPosts);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPosts));
      setStorageWarning(null);
    } catch {
      setStorageWarning(
        'Browser storage is full for large images. Your post is visible for this session—use "Copy Code" to save it permanently in src/data/profileData.ts.'
      );
    }
  };

  const resetComposer = () => {
    setEditingPostId(null);
    setTitle('');
    setDate(getDefaultDateString());
    setCategory('Achievement');
    setSummary('');
    setBodyText('');
    setImage('');
    setImageCaption('');
    setTagsInput('');
  };

  const openNewComposer = () => {
    resetComposer();
    setComposerOpen(true);
  };

  const openEditComposer = (post: BlogPost) => {
    setEditingPostId(post.id);
    setTitle(post.title);
    setDate(post.date);
    setCategory(post.category);
    setSummary(post.summary);
    setBodyText(post.content.join('\n\n'));
    setImage(post.image || '');
    setImageCaption(post.imageCaption || '');
    setTagsInput(post.tags.join(', '));
    setActivePost(null);
    setComposerOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;

      // Compress image slightly to keep localStorage fast & reliable
      const imgEl = new window.Image();
      imgEl.onload = () => {
        const maxDim = 1400;
        let { width, height } = imgEl;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(imgEl, 0, 0, width, height);
          setImage(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          setImage(dataUrl);
        }
      };
      imgEl.onerror = () => setImage(dataUrl);
      imgEl.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleSavePost = (e: React.FormEvent) => {
    e.preventDefault();
    const paragraphs = bodyText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const trimmedSummary =
      summary.trim() ||
      (paragraphs[0]
        ? paragraphs[0].slice(0, 180) + (paragraphs[0].length > 180 ? '...' : '')
        : title.trim());

    const postData: BlogPost = {
      id: editingPostId || `blog-custom-${Date.now()}`,
      title: title.trim(),
      date: date.trim() || getDefaultDateString(),
      category,
      summary: trimmedSummary,
      content: paragraphs.length > 0 ? paragraphs : [trimmedSummary],
      image: image.trim() || undefined,
      imageCaption: imageCaption.trim() || undefined,
      tags: parsedTags.length > 0 ? parsedTags : [category],
      isLocalDraft: true,
    };

    if (editingPostId) {
      const updated = customPosts.map((p) => (p.id === editingPostId ? postData : p));
      persistCustomPosts(updated);
    } else {
      persistCustomPosts([postData, ...customPosts]);
    }

    setComposerOpen(false);
    resetComposer();
  };

  const handleDeletePost = (postId: string) => {
    const next = customPosts.filter((p) => p.id !== postId);
    persistCustomPosts(next);
    if (activePost?.id === postId) {
      setActivePost(null);
    }
  };

  const handleCopyCodeSnippet = (post: BlogPost) => {
    const isDataUrl = post.image?.startsWith('data:');
    const exportObj = {
      id: post.id,
      title: post.title,
      date: post.date,
      category: post.category,
      summary: post.summary,
      content: post.content,
      ...(post.image
        ? { image: isDataUrl ? './your-post-image.jpg' : post.image }
        : {}),
      ...(post.imageCaption ? { imageCaption: post.imageCaption } : {}),
      tags: post.tags,
    };

    const snippet = JSON.stringify(exportObj, null, 2) + ',';
    navigator.clipboard.writeText(snippet);
    setCopiedId(post.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <section id="blog" className="py-12 border-t border-rule dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-rule dark:border-slate-800">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ink dark:text-white">
              Blog &amp; Updates
            </h2>
            <p className="text-xs sm:text-sm text-ink-soft dark:text-slate-400 mt-1">
              Achievements, conference reflections, beamtime stories, and detailed research updates.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewComposer}
            className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-lg bg-terracotta hover:bg-terracotta-hover text-white text-xs font-semibold transition-colors shadow-xs shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Post</span>
          </button>
        </div>

        {/* Storage Notice if applicable */}
        {storageWarning && (
          <div className="mb-5 p-3 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/50 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-2">
            <span>{storageWarning}</span>
            <button
              type="button"
              onClick={() => setStorageWarning(null)}
              className="text-amber-700 dark:text-amber-300 hover:underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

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
            <PenLine className="w-6 h-6 mx-auto text-muted" />
            <p className="text-sm font-medium text-ink dark:text-white">
              No posts found matching your filter.
            </p>
            <p className="text-xs text-muted">
              Try another category or click &ldquo;New Post&rdquo; to publish an update with images.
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
                        {post.isLocalDraft && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-muted dark:text-slate-400">
                            Saved in Browser
                          </span>
                        )}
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

        {/* Helpful Permanent Publishing Note */}
        <div
          className={`mt-8 p-4 rounded-lg border text-xs leading-relaxed ${
            isDark
              ? 'bg-slate-900/50 border-slate-800 text-slate-300'
              : 'bg-surface border-rule text-ink-soft'
          }`}
        >
          <span className="font-semibold text-ink dark:text-white">Tip for Permanent Updates: </span>
          Posts added via <strong>New Post</strong> appear immediately in your browser. To publish a post permanently for all visitors on GitHub Pages, open the post, click{' '}
          <strong>Copy Code</strong>, and paste it into <code className="font-mono text-terracotta dark:text-orange-400">defaultBlogPosts</code> inside{' '}
          <code className="font-mono">src/data/profileData.ts</code> (and place any image in <code className="font-mono">public/</code>).
        </div>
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

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handleCopyCodeSnippet(activePost)}
                  className="al-folio-btn"
                  title="Copy TypeScript object for src/data/profileData.ts"
                >
                  {copiedId === activePost.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Code className="w-3 h-3" />
                      <span>Copy Code</span>
                    </>
                  )}
                </button>

                {activePost.isLocalDraft && (
                  <>
                    <button
                      type="button"
                      onClick={() => openEditComposer(activePost)}
                      className="al-folio-btn"
                    >
                      <PenLine className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePost(activePost.id)}
                      className="al-folio-btn !text-red-600 hover:!border-red-500"
                      title="Delete custom post"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  className="p-1.5 rounded-lg text-muted hover:text-ink dark:hover:text-white"
                  aria-label="Close post"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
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

      {/* New / Edit Post Composer Modal */}
      {composerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-xs"
          onClick={() => setComposerOpen(false)}
        >
          <div
            className={`relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border shadow-2xl ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-100'
                : 'bg-surface border-rule text-ink'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b backdrop-blur-md ${
                isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-surface/95 border-rule'
              }`}
            >
              <div className="flex items-center space-x-2">
                <PenLine className="w-4 h-4 text-terracotta dark:text-orange-400" />
                <h3 className="text-base font-bold text-ink dark:text-white">
                  {editingPostId ? 'Edit Post' : 'Create New Blog Post'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink dark:hover:text-white"
                aria-label="Close composer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePost} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-ink dark:text-slate-200 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Presented Operando TXM Findings at NSRRC Users' Meeting"
                  className={`w-full px-3 py-2 rounded-lg border text-sm transition-colors ${
                    isDark
                      ? 'bg-slate-950 border-slate-700 text-slate-100 focus:border-orange-400'
                      : 'bg-paper border-slate-300 text-ink focus:border-terracotta'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-ink dark:text-slate-200 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as BlogCategory)}
                    className={`w-full px-3 py-2 rounded-lg border text-xs transition-colors ${
                      isDark
                        ? 'bg-slate-950 border-slate-700 text-slate-100 focus:border-orange-400'
                        : 'bg-paper border-slate-300 text-ink focus:border-terracotta'
                    }`}
                  >
                    <option value="Achievement">Achievement</option>
                    <option value="Research">Research</option>
                    <option value="Conference">Conference</option>
                    <option value="Update">Update</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-ink dark:text-slate-200 mb-1">
                    Date
                  </label>
                  <input
                    type="text"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    placeholder="December 2026"
                    className={`w-full px-3 py-2 rounded-lg border text-xs transition-colors ${
                      isDark
                        ? 'bg-slate-950 border-slate-700 text-slate-100 focus:border-orange-400'
                        : 'bg-paper border-slate-300 text-ink focus:border-terracotta'
                    }`}
                  />
                </div>
              </div>

              {/* Cover Image Upload or Path */}
              <div
                className={`p-3.5 rounded-lg border space-y-2.5 ${
                  isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-paper border-rule'
                }`}
              >
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-ink dark:text-slate-200 flex items-center space-x-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-terracotta dark:text-orange-400" />
                    <span>Cover Photo (Optional)</span>
                  </label>

                  <div className="flex items-center space-x-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="al-folio-btn"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload Image</span>
                    </button>
                    {image && (
                      <button
                        type="button"
                        onClick={() => setImage('')}
                        className="text-[11px] text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  value={image.startsWith('data:') ? '' : image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="Or paste an image URL / public file path (e.g., ./award-photo.jpg)"
                  className={`w-full px-3 py-1.5 rounded border text-xs ${
                    isDark
                      ? 'bg-slate-900 border-slate-700 text-slate-200 placeholder-slate-500'
                      : 'bg-surface border-slate-300 text-ink placeholder-slate-400'
                  }`}
                />

                {image && (
                  <div className="space-y-2 pt-1">
                    <img
                      src={image}
                      alt="Cover preview"
                      className="w-full max-h-48 object-cover rounded-lg border border-rule dark:border-slate-700"
                    />
                    <input
                      type="text"
                      value={imageCaption}
                      onChange={(e) => setImageCaption(e.target.value)}
                      placeholder="Optional photo caption..."
                      className={`w-full px-3 py-1.5 rounded border text-xs ${
                        isDark
                          ? 'bg-slate-900 border-slate-700 text-slate-200 placeholder-slate-500'
                          : 'bg-surface border-slate-300 text-ink placeholder-slate-400'
                      }`}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold text-ink dark:text-slate-200 mb-1">
                  Short Summary
                </label>
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="A 1–2 sentence preview shown on the blog feed card..."
                  className={`w-full px-3 py-2 rounded-lg border text-xs transition-colors ${
                    isDark
                      ? 'bg-slate-950 border-slate-700 text-slate-100 focus:border-orange-400'
                      : 'bg-paper border-slate-300 text-ink focus:border-terracotta'
                  }`}
                />
              </div>

              <div>
                <label className="block font-semibold text-ink dark:text-slate-200 mb-1">
                  Detailed Description *
                </label>
                <textarea
                  rows={6}
                  required
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  placeholder="Write the full story of your achievement, event, or research update. Leave a blank line between paragraphs..."
                  className={`w-full px-3 py-2 rounded-lg border text-xs leading-relaxed transition-colors ${
                    isDark
                      ? 'bg-slate-950 border-slate-700 text-slate-100 focus:border-orange-400'
                      : 'bg-paper border-slate-300 text-ink focus:border-terracotta'
                  }`}
                />
              </div>

              <div>
                <label className="block font-semibold text-ink dark:text-slate-200 mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g., Award, Synchrotron, Battery Research, Taipei"
                  className={`w-full px-3 py-2 rounded-lg border text-xs transition-colors ${
                    isDark
                      ? 'bg-slate-950 border-slate-700 text-slate-100 focus:border-orange-400'
                      : 'bg-paper border-slate-300 text-ink focus:border-terracotta'
                  }`}
                />
              </div>

              <div className="pt-2 flex items-center justify-end space-x-2 border-t border-rule dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  className="px-4 py-2 rounded-lg border border-rule dark:border-slate-700 text-xs font-semibold text-ink-soft dark:text-slate-300 hover:bg-paper dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-terracotta hover:bg-terracotta-hover text-white text-xs font-semibold transition-colors shadow-xs"
                >
                  <Copy className="w-3.5 h-3.5 hidden" />
                  <span>{editingPostId ? 'Save Changes' : 'Publish Post'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
