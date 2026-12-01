import React, { useEffect, useState } from 'react';
import { Search, Download, ArrowLeft, Bookmark, BookOpen } from 'lucide-react';
import { api } from '../services/api';
import type { Resource } from '../types';

export const Materials: React.FC = () => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState<'all' | 'note' | 'pyq'>('all');
  const [activeSubject, setActiveSubject] = useState('All');
  
  // Selected note for reader mode
  const [readingResource, setReadingResource] = useState<Resource | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResources = async () => {
      setLoading(true);
      try {
        const subFilter = activeSubject === 'All' ? undefined : activeSubject;
        const typeFilter = activeType === 'all' ? undefined : activeType;
        const data = await api.resources.getResources(subFilter, typeFilter);
        setResources(data);
      } catch (e) {
        console.error('Failed to load study materials', e);
      } finally {
        setLoading(false);
      }
    };
    fetchResources();
  }, [activeSubject, activeType]);

  const toggleBookmark = (id: string) => {
    if (bookmarks.includes(id)) {
      setBookmarks(bookmarks.filter(b => b !== id));
    } else {
      setBookmarks([...bookmarks, id]);
    }
  };

  const filteredResources = resources.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.topic.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      
      {!readingResource ? (
        <>
          {/* Filters & Search Toolbar */}
          <div className="glass-panel p-4 rounded-2xl flex flex-wrap gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-500" />
              <input
                type="text"
                placeholder="Search notes or papers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-sm"
              />
            </div>

            {/* Subject Selector */}
            <div className="flex gap-2 flex-wrap">
              {['All', 'Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Technical', 'General Aptitude'].map(sub => (
                <button
                  key={sub}
                  onClick={() => setActiveSubject(sub)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                    activeSubject === sub 
                      ? 'bg-brand-500 border-brand-400 text-white' 
                      : 'bg-[#0b0717]/60 border-violet-500/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>

            {/* Type selector */}
            <div className="flex gap-1.5 p-1 rounded-xl bg-[#0b0717]/80 border border-violet-500/10 text-xs">
              <button
                onClick={() => setActiveType('all')}
                className={`px-3 py-1.5 rounded-lg transition-all ${activeType === 'all' ? 'bg-brand-500 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                All
              </button>
              <button
                onClick={() => setActiveType('note')}
                className={`px-3 py-1.5 rounded-lg transition-all ${activeType === 'note' ? 'bg-brand-500 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                Notes
              </button>
              <button
                onClick={() => setActiveType('pyq')}
                className={`px-3 py-1.5 rounded-lg transition-all ${activeType === 'pyq' ? 'bg-brand-500 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                PYQs
              </button>
            </div>
          </div>

          {/* Resources Grid */}
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-500"></div>
            </div>
          ) : filteredResources.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((res) => {
                const isBookmarked = bookmarks.includes(res._id);
                return (
                  <div key={res._id} className="glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-4 hover:border-brand-500/35 transition-all duration-300 group">
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-brand-300 uppercase tracking-wider bg-brand-500/10 px-2.5 py-1 rounded-md">
                          {res.subject}
                        </span>
                        
                        <button 
                          onClick={() => toggleBookmark(res._id)}
                          className={`p-1.5 rounded-lg border transition-all ${
                            isBookmarked 
                              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                              : 'border-transparent text-gray-500 hover:text-white'
                          }`}
                        >
                          <Bookmark className={`h-4.5 w-4.5 ${isBookmarked ? 'fill-amber-500' : ''}`} />
                        </button>
                      </div>

                      <h3 className="font-bold text-white text-md leading-snug group-hover:text-brand-300 transition-colors">
                        {res.title}
                      </h3>
                      
                      <p className="text-xs text-gray-400 leading-relaxed font-sans line-clamp-2">
                        {res.content.replace(/###/g, '').replace(/\*\*/g, '')}
                      </p>
                    </div>

                    <div className="pt-2 flex justify-between items-center border-t border-violet-500/5">
                      <span className="text-[10px] text-gray-500 font-semibold font-mono">
                        {res.type === 'note' ? 'STUDY NOTE' : `PYQ PAPER • ${res.year}`}
                      </span>

                      {res.type === 'note' ? (
                        <button
                          onClick={() => setReadingResource(res)}
                          className="px-4 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold transition-all flex items-center gap-1"
                        >
                          <BookOpen className="h-3.5 w-3.5" /> Read Notes
                        </button>
                      ) : (
                        <a
                          href={res.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-gray-300 hover:text-white text-xs font-semibold border border-slate-700 transition-all flex items-center gap-1"
                        >
                          <Download className="h-3.5 w-3.5" /> Download PDF
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-panel p-8 text-center rounded-2xl py-12 text-gray-400">
              No resources found matching search or filter constraints.
            </div>
          )}
        </>
      ) : (
        /* Reading Resource Overlay/Page */
        <div className="glass-panel p-8 rounded-2xl space-y-6 relative max-w-3xl mx-auto">
          {/* Back button */}
          <button
            onClick={() => setReadingResource(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-300 hover:text-brand-200 transition-all mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Library
          </button>

          <div className="flex justify-between items-start border-b border-violet-500/10 pb-4">
            <div>
              <span className="text-[10px] font-bold text-brand-300 bg-brand-500/10 px-2 py-1 rounded">
                {readingResource.subject} • {readingResource.topic}
              </span>
              <h2 className="text-2xl font-bold text-white mt-2">{readingResource.title}</h2>
            </div>

            <button 
              onClick={() => toggleBookmark(readingResource._id)}
              className={`p-2 rounded-xl border transition-all ${
                bookmarks.includes(readingResource._id) 
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-400' 
                  : 'bg-slate-800 border-slate-700 text-gray-500 hover:text-white'
              }`}
            >
              <Bookmark className={`h-5 w-5 ${bookmarks.includes(readingResource._id) ? 'fill-amber-500' : ''}`} />
            </button>
          </div>

          {/* Formatted Content */}
          <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed space-y-4 font-sans whitespace-pre-line text-sm">
            {readingResource.content}
          </div>
        </div>
      )}
    </div>
  );
};
