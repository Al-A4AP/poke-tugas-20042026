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

  // state perbandingan pokemon
  const [compareList, setCompareList] = useState<Pokemon[]>([]);


  // pengambilan data reques di batasi 10
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=10');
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

  // Sorting dan filtering berdasarkan Base Exp / Total Stat
  const sortedAndFilteredData = useMemo(() => {
    return pokemonList
      .filter(p => (filterType ? p.types.includes(filterType) : true))
      .filter(p => p.stats.hp >= minHP)
      .sort((a, b) => {
        const scoreA = a.base_experience / Object.values(a.stats).reduce((sum, s) => sum + s, 0);
        const scoreB = b.base_experience / Object.values(b.stats).reduce((sum, s) => sum + s, 0);
        return scoreB - scoreA;
      });
  }, [pokemonList, filterType, minHP]);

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
     
      Pilih Tipe & MInimal HP Pokemon :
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
      <p>Tipe: {p.types.join(', ')}</p>
      
    
      <div className="stats-container" style={{ textAlign: 'left', fontSize: '0.85em', margin: '10px 0' }}>
        <div><strong>HP:</strong> {p.stats.hp}</div>
        <div><strong>Attack:</strong> {p.stats.attack}</div>
        <div><strong>Defense:</strong> {p.stats.defense}</div>
        <div><strong>Sp. Attack:</strong> {p.stats['special-attack']}</div>
        <div><strong>Sp. Defense:</strong> {p.stats['special-defense']}</div>
        <div><strong>Speed:</strong> {p.stats.speed}</div>
      </div>
      {/* // ====================================================== */}

      <strong>Power Score: {Object.values(p.stats).reduce((a, b) => a + b, 0)}</strong>
      
      <div style={{marginTop: '10px'}}>
         <button onClick={() => toggleCompare(p)} className="btn-compare">
           {compareList.find(c => c.id === p.id) ? 'Batal' : 'Bandingkan'}
         </button>
      </div>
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
                {Object.keys(compareList[0].stats).map(stat => (
                  <tr key={stat}>
                    <td>{stat.replace('-', ' ').toUpperCase()}</td>
                    <td className={compareList[0].stats[stat] > compareList[1].stats[stat] ? 'win' : ''}>
                      {compareList[0].stats[stat]}
                    </td>
                    <td className={compareList[1].stats[stat] > compareList[0].stats[stat] ? 'win' : ''}>
                      {compareList[1].stats[stat]}
                    </td>
                  </tr>
                ))}
                <tr style={{ fontWeight: 'bold', backgroundColor: '#f9f9f9' }}>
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