import React, { useState, useEffect } from 'react';
import { fetchAPI } from '../api';
import { ExternalLink, Clock } from 'lucide-react';

export default function HomePage() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAPI('/articles?populate=source,symbols&sort=publishedAt:desc&pagination[limit]=20')
            .then(res => setArticles(res.data))
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="container" style={{ textAlign: 'center', marginTop: '2rem' }}>Loading latest news...</div>;

    return (
        <div className="animate-fade-in">
            <h2>Latest Market News</h2>
            <div style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
                {articles.length === 0 ? (
                    <p>No news articles found. Add some sources and run the crawler!</p>
                ) : (
                    articles.map((article) => (
                        <div key={article.id} className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: 0 }}>
                                    <a href={article.url} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        {article.title} <ExternalLink size={14} />
                                    </a>
                                </h3>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                {article.source && (
                                    <span style={{ fontWeight: 500, color: 'var(--accent-primary)' }}>{article.source.name}</span>
                                )}
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <Clock size={14} /> {new Date(article.publishedAt).toLocaleString()}
                                </span>
                            </div>

                            {article.symbols && article.symbols.length > 0 && (
                                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                                    {article.symbols.map(sym => (
                                        <span key={sym.id} className="badge">
                                            ${sym.ticker}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
