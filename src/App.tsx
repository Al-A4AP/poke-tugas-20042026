import React, { useState, useEffect, useMemo } from 'react';
import './App.css';

interface Pokemon {
  id: number;
  name: string;
  types: string[];
  stats: { [key: string]: number };
  base_experience: number;
}

const App: React.FC = () => {
  const [pokemonList, setPokemonList] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [minHP, setMinHP] = useState(0);

  // State search lokal (dari data yang sudah ditampilkan)
  const [searchLocal, setSearchLocal] = useState('');

  // State search dari API
  const [searchAPI, setSearchAPI] = useState('');
  const [apiSearchResult, setApiSearchResult] = useState<Pokemon | null>(null);
  const [apiSearchLoading, setApiSearchLoading] = useState(false);
  const [apiSearchError, setApiSearchError] = useState('');

  // state perbandingan pokemon
  const [compareList, setCompareList] = useState<Pokemon[]>([]);


  // pengambilan data reques di batasi 10
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=20');
        const data = await response.json();
        
        const details = await Promise.all(
          data.results.map(async (p: any) => {
            const res = await fetch(p.url);
            const detail = await res.json();
            return {
              id: detail.id,
              name: detail.name,
              types: detail.types.map((t: any) => t.type.name),
              stats: detail.stats.reduce((acc: any, s: any) => ({ ...acc, [s.stat.name]: s.base_stat }), {}),
              base_experience: detail.base_experience
            };
          })
        );
        setPokemonList(details);
        setLoading(false);
      } catch (error) {
        console.error("Gagal mengambil data", error);
      }
    };
    fetchData();
  }, []);

  // fungsi perbandingan
  const toggleCompare = (p: Pokemon) => {
    if (compareList.find(item => item.id === p.id)) {
      setCompareList(compareList.filter(item => item.id !== p.id));
    } else {
      setCompareList([...compareList, p]);
    }
  };

  // Fungsi search pokemon dari API
  const handleAPISearch = async () => {
    const query = searchAPI.trim().toLowerCase();
    if (!query) return;
    setApiSearchLoading(true);
    setApiSearchError('');
    setApiSearchResult(null);
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${query}`);
      if (!res.ok) throw new Error('Pokemon tidak ditemukan');
      const detail = await res.json();
      const found: Pokemon = {
        id: detail.id,
        name: detail.name,
        types: detail.types.map((t: any) => t.type.name),
        stats: detail.stats.reduce((acc: any, s: any) => ({ ...acc, [s.stat.name]: s.base_stat }), {}),
        base_experience: detail.base_experience,
      };
      setApiSearchResult(found);
    } catch {
      setApiSearchError('Pokemon tidak ditemukan. Coba nama lain.');
    } finally {
      setApiSearchLoading(false);
    }
  };

  // Sorting dan filtering berdasarkan Base Exp / Total Stat + search lokal
  const sortedAndFilteredData = useMemo(() => {
    return pokemonList
      .filter(p => (filterType ? p.types.includes(filterType) : true))
      .filter(p => p.stats.hp >= minHP)
      .filter(p => p.name.toLowerCase().includes(searchLocal.toLowerCase()))
      .sort((a, b) => {
        const scoreA = a.base_experience / Object.values(a.stats).reduce((sum, s) => sum + s, 0);
        const scoreB = b.base_experience / Object.values(b.stats).reduce((sum, s) => sum + s, 0);
        return scoreB - scoreA;
      });
  }, [pokemonList, filterType, minHP, searchLocal]);

  const topPokemon = useMemo(() => {
    if (sortedAndFilteredData.length === 0) return null;
    return sortedAndFilteredData.reduce((prev, current) => {
      const prevScore = Object.values(prev.stats).reduce((a, b) => a + b, 0);
      const currentScore = Object.values(current.stats).reduce((a, b) => a + b, 0);
      return (currentScore > prevScore) ? current : prev;
    });
  }, [sortedAndFilteredData]);


  return (
    <div className="container">
      <h1>DATA POKEMON</h1>

      {/* ===== SEARCH DARI API ===== */}
      <div className="controls" style={{ marginBottom: '10px' }}>
        <strong>🔍 Cari Pokemon dari API:</strong>
        <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
          <input
            type="text"
            placeholder="Masukkan nama pokemon (contoh: pikachu)"
            value={searchAPI}
            onChange={e => setSearchAPI(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAPISearch()}
            style={{ flex: 1, padding: '6px 10px', borderRadius: '6px', border: '1px solid #ccc' }}
          />
          <button onClick={handleAPISearch} className="btn-compare">
            Cari
          </button>
        </div>
        {apiSearchLoading && <p>Mencari...</p>}
        {apiSearchError && <p style={{ color: 'red' }}>{apiSearchError}</p>}
        {apiSearchResult && (
          <div className="api-result-wrapper">
            <div className="api-result-card">
              <div className="card-header">
                <img
                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${apiSearchResult.id}.png`}
                  alt={apiSearchResult.name}
                />
                <div>
                  <div className="card-id">#{String(apiSearchResult.id).padStart(3, '0')}</div>
                  <h3>{apiSearchResult.name.toUpperCase()}</h3>
                  <div className="type-badges">
                    {apiSearchResult.types.map(t => (
                      <span key={t} className={`type-badge type-${t}`}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="stats-container">
                {[['HP', apiSearchResult.stats.hp], ['Attack', apiSearchResult.stats.attack], ['Defense', apiSearchResult.stats.defense], ['Sp.Atk', apiSearchResult.stats['special-attack']], ['Sp.Def', apiSearchResult.stats['special-defense']], ['Speed', apiSearchResult.stats.speed]].map(([label, val]) => (
                  <div className="stat-row" key={String(label)}>
                    <span className="stat-label">{label}</span>
                    <div className="stat-bar-bg">
                      <div className="stat-bar-fill" style={{ width: `${Math.min(100, Math.round((Number(val) / 255) * 100))}%` }} />
                    </div>
                    <span className="stat-value">{val}</span>
                  </div>
                ))}
              </div>
              <div className="power-score">⚡ Power Score: {Object.values(apiSearchResult.stats).reduce((a, b) => a + b, 0)}</div>
            </div>
          </div>
        )}
      </div>

      {/* ===== SEARCH LOKAL ===== */}
      <div className="controls" style={{ marginBottom: '10px' }}>
        <strong>🔎 Cari di Data yang Ditampilkan:</strong>
        <div style={{ marginTop: '6px' }}>
          <input
            type="text"
            placeholder="Cari nama pokemon..."
            value={searchLocal}
            onChange={e => setSearchLocal(e.target.value)}
            style={{ width: '100%', padding: '6px 10px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
          />
        </div>
      </div>

      Pilih Tipe &amp; MInimal HP Pokemon :
      <div className="controls">
        <select onChange={(e) => setFilterType(e.target.value)}>
          <option value="">Semua Tipe</option>
          <option value="grass">Grass</option>
          <option value="fire">Fire</option>
          <option value="water">Water</option>
          <option value="bug">Bug</option>
          <option value="normal">Normal</option>
          <option value="poison">Poison</option>
          <option value="electric">Electric</option>
          <option value="ground">Ground</option>
          <option value="fairy">Fairy</option>
          <option value="fighting">Fighting</option>
          <option value="psychic">Psychic</option>
          <option value="rock">Rock</option>
          <option value="ghost">Ghost</option>
          <option value="ice">Ice</option>
          <option value="dragon">Dragon</option>
          <option value="steel">Steel</option>
          <option value="dark">Dark</option>
          <option value="flying">Flying</option>
          <option value="water">Water</option>
          <option value="fire">Fire</option>
          <option value="grass">Grass</option>
          <option value="electric">Electric</option>
          <option value="ice">Ice</option>
          <option value="fighting">Fighting</option>
          <option value="poison">Poison</option>
          <option value="ground">Ground</option>
          <option value="flying">Flying</option>
          <option value="psychic">Psychic</option>
          <option value="bug">Bug</option>
          <option value="rock">Rock</option>
          <option value="ghost">Ghost</option>
          <option value="dragon">Dragon</option>
          <option value="steel">Steel</option>
          <option value="fairy">Fairy</option>
        </select>
        <label>Min HP: 
          <input type="number" value={minHP} onChange={(e) => setMinHP(Number(e.target.value))} />
        </label>
      </div>
      {topPokemon && (
        <p style={{ margin: '20px 0', fontSize: '1.1em', color: '#2c3e50' }}>
            Pokemon dngan skor tertinggi: <strong>{topPokemon.name.toUpperCase()}</strong> (Score: <strong>{Object.values(topPokemon.stats).reduce((a, b) => a + b, 0)}</strong>)
        </p>
      )}

      List Pokemon :
      <div className="pokemon-grid">
        {sortedAndFilteredData.map(p => (
          <div key={p.id} className={`card ${compareList.find(c => c.id === p.id) ? 'selected-card' : ''}`}>
            <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`} alt={p.name} />
            <h3>{p.name.toUpperCase()}</h3>
            <div className="type-badges">
              {p.types.map(t => (
                <span key={t} className={`type-badge type-${t}`}>{t}</span>
              ))}
            </div>
            <div className="stats-container">
              {[['HP', p.stats.hp], ['ATK', p.stats.attack], ['DEF', p.stats.defense], ['SpA', p.stats['special-attack']], ['SpD', p.stats['special-defense']], ['SPD', p.stats.speed]].map(([label, val]) => (
                <div className="stat-row" key={String(label)}>
                  <span className="stat-label">{label}</span>
                  <div className="stat-bar-bg">
                    <div className="stat-bar-fill" style={{ width: `${Math.min(100, Math.round((Number(val) / 255) * 100))}%` }} />
                  </div>
                  <span className="stat-value">{val}</span>
                </div>
              ))}
            </div>
            <div className="power-score">⚡ {Object.values(p.stats).reduce((a, b) => a + b, 0)}</div>
            <button onClick={() => toggleCompare(p)} className="btn-compare">
              {compareList.find(c => c.id === p.id) ? 'Batal' : 'Bandingkan'}
            </button>
          </div>
        ))}
      </div>

     Perbandingan :
      <div className="comparison-container">
        <h2>Perbandingan Pokemon</h2>
        {compareList.length === 2 ? (
          <div className="compare-table-wrapper">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Statistik</th>
                  <th>{compareList[0].name.toUpperCase()}</th>
                  <th>{compareList[1].name.toUpperCase()}</th>
                </tr>
              </thead>
              <tbody>
                {Object.keys(compareList[0].stats).map((stat, index) => (
                  <tr key={stat} className={index % 2 !== 0 ? 'bg-red-100 text-red-600' : ''}>
                    <td>{stat.replace('-', ' ').toUpperCase()}</td>
                    <td className={compareList[0].stats[stat] > compareList[1].stats[stat] ? 'win' : ''}>
                      {compareList[0].stats[stat]}
                    </td>
                    <td className={compareList[1].stats[stat] > compareList[0].stats[stat] ? 'win' : ''}>
                      {compareList[1].stats[stat]}
                    </td>
                  </tr>
                ))}
                <tr style={{ fontWeight: 'bold', backgroundColor: '#f9f9f9', color: '#1a1d2e' }}>
                  <td>TOTAL POWER</td>
                  <td>{Object.values(compareList[0].stats).reduce((a,b) => a+b, 0)}</td>
                  <td>{Object.values(compareList[1].stats).reduce((a,b) => a+b, 0)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <p>Pilih {2 - compareList.length} lagi untuk membandingkan.</p>
        )}
      </div>
    </div>
  );
};


export default App;