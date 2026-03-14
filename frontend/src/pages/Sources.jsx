import React, { useState, useEffect } from 'react';
import { fetchAPI } from '../api';
import { Plus, Trash2 } from 'lucide-react';

export default function SourcesPage() {
    const [sources, setSources] = useState([]);
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [selector, setSelector] = useState('');

    const loadSources = async () => {
        try {
            const res = await fetchAPI('/sources');
            setSources(res.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { loadSources(); }, []);

    const addSource = async (e) => {
        e.preventDefault();
        try {
            await fetchAPI('/sources', {
                method: 'POST',
                body: JSON.stringify({
                    data: {
                        name, url, articleSelector: selector || 'a'
                    }
                })
            });
            setName(''); setUrl(''); setSelector('');
            loadSources();
        } catch (error) {
            alert(error.message);
        }
    };

    const deleteSource = async (id, documentId) => {
        try {
            // Strapi 5 uses documentId for deletion often, but id works too if REST is configured. 
            // Using documentId is safer in Strapi 5 REST API for delete: /api/sources/:documentId
            await fetchAPI(`/sources/${documentId || id}`, { method: 'DELETE' });
            loadSources();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
            <div>
                <div className="glass-panel" style={{ position: 'sticky', top: '2rem' }}>
                    <h3>Add Source</h3>
                    <form onSubmit={addSource}>
                        <div className="form-group">
                            <label className="form-label">Name (e.g. Yahoo Finance)</label>
                            <input type="text" className="form-input" value={name} onChange={e => setName(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">URL to Scrape</label>
                            <input type="url" className="form-input" value={url} onChange={e => setUrl(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">CSS Selector (Optional)</label>
                            <input type="text" className="form-input" value={selector} onChange={e => setSelector(e.target.value)} placeholder="e.g. h3 a" />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                            <Plus size={18} style={{ marginRight: '8px' }} /> Add Source
                        </button>
                    </form>
                </div>
            </div>

            <div>
                <h3>Your Sources</h3>
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {sources.length === 0 && <p>No sources found.</p>}
                    {sources.map(s => (
                        <div key={s.id} className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h4 style={{ marginBottom: '0.25rem' }}>{s.name}</h4>
                                <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.875rem' }}>{s.url}</a>
                                {s.articleSelector && <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'var(--text-secondary)' }}>Selector: {s.articleSelector}</div>}
                            </div>
                            <button className="btn btn-secondary" onClick={() => deleteSource(s.id, s.documentId)} style={{ padding: '0.5rem', color: '#ef4444', borderColor: '#ef4444' }}>
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
