import React, { useState, useEffect } from 'react';
import { fetchAPI } from '../api';
import { Plus, Trash2, Search } from 'lucide-react';

export default function WatchListsPage() {
    const [lists, setLists] = useState([]);
    const [symbols, setSymbols] = useState([]);
    const [name, setName] = useState('');

    // Symbol Add state
    const [ticker, setTicker] = useState('');
    const [companyName, setCompanyName] = useState('');

    const loadData = async () => {
        try {
            const [wlRes, symRes] = await Promise.all([
                fetchAPI('/watch-lists?populate=symbols'),
                fetchAPI('/symbols')
            ]);
            setLists(wlRes.data || []);
            setSymbols(symRes.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { loadData(); }, []);

    const addList = async (e) => {
        e.preventDefault();
        try {
            await fetchAPI('/watch-lists', {
                method: 'POST',
                body: JSON.stringify({ data: { name } })
            });
            setName('');
            loadData();
        } catch (error) {
            alert(error.message);
        }
    };

    const addSymbol = async (e) => {
        e.preventDefault();
        try {
            await fetchAPI('/symbols', {
                method: 'POST',
                body: JSON.stringify({ data: { ticker: ticker.toUpperCase(), name: companyName } })
            });
            setTicker(''); setCompanyName('');
            loadData();
        } catch (error) {
            alert(error.message);
        }
    };

    const onAddSymbolToList = async (listId, listDocumentId, listSymbols, newSymbolId) => {
        try {
            // Strapi 5 relations: just send array of IDs or connect object
            const updatedSymbols = [...listSymbols.map(s => s.id), newSymbolId];
            await fetchAPI(`/watch-lists/${listDocumentId || listId}`, {
                method: 'PUT',
                body: JSON.stringify({ data: { symbols: updatedSymbols } })
            });
            loadData();
        } catch (error) {
            console.error(error);
        }
    };

    const onRemoveSymbolFromList = async (listId, listDocumentId, listSymbols, symbolIdToRemove) => {
        try {
            const updatedSymbols = listSymbols.map(s => s.id).filter(id => id !== symbolIdToRemove);
            await fetchAPI(`/watch-lists/${listDocumentId || listId}`, {
                method: 'PUT',
                body: JSON.stringify({ data: { symbols: updatedSymbols } })
            });
            loadData();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="glass-panel">
                    <h3>Create Watchlist</h3>
                    <form onSubmit={addList}>
                        <div className="form-group">
                            <input type="text" className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="Watchlist Name" required />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create</button>
                    </form>
                </div>

                <div className="glass-panel">
                    <h3>Add Global Symbol</h3>
                    <p style={{ fontSize: '0.875rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Add a stock symbol so the crawler can track it in news articles.</p>
                    <form onSubmit={addSymbol}>
                        <div className="form-group">
                            <input type="text" className="form-input" value={ticker} onChange={e => setTicker(e.target.value)} placeholder="Ticker (e.g. AAPL)" required />
                        </div>
                        <div className="form-group">
                            <input type="text" className="form-input" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Company Name" required />
                        </div>
                        <button type="submit" className="btn btn-secondary" style={{ width: '100%' }}>Add Symbol</button>
                    </form>
                </div>
            </div>

            <div>
                <h3>Your Watchlists</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {lists.length === 0 && <p>No watchlists found.</p>}
                    {lists.map(list => (
                        <div key={list.id} className="glass-panel">
                            <h4 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>{list.name}</h4>

                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                                {list.symbols?.length === 0 && <span style={{ color: 'var(--text-secondary)' }}>Empty watchlist</span>}
                                {list.symbols?.map(sym => (
                                    <span key={sym.id} className="badge" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                        ${sym.ticker}
                                        <button onClick={() => onRemoveSymbolFromList(list.id, list.documentId, list.symbols, sym.id)} style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0 }}>&times;</button>
                                    </span>
                                ))}
                            </div>

                            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                                <select className="form-input" style={{ width: 'auto', flex: 1 }} id={`select-${list.id}`}>
                                    <option value="">-- Add Symbol to List --</option>
                                    {symbols.filter(s => !list.symbols?.find(ls => ls.id === s.id)).map(s => (
                                        <option key={s.id} value={s.id}>{s.ticker} - {s.name}</option>
                                    ))}
                                </select>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => {
                                        const select = document.getElementById(`select-${list.id}`);
                                        if (select.value) onAddSymbolToList(list.id, list.documentId, list.symbols, document.getElementById(`select-${list.id}`).value);
                                    }}
                                >
                                    <Plus size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
