import { FC, useState, useMemo } from 'react';
import { Branch } from '../../types';
import './BranchList.css';

export interface BranchListProps {
  branches: Branch[];
  onBack: () => void;
  onSelectBranch: (branchId: number) => void;
}

/**
 * Панель списка филиалов с поиском и фильтром по региону
 */
export const BranchList: FC<BranchListProps> = ({ branches, onBack, onSelectBranch }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');

  const regions = useMemo(() => {
    const uniqueRegions = new Set(branches.map(b => b.region));
    return Array.from(uniqueRegions).sort();
  }, [branches]);

  const filteredBranches = useMemo(() => {
    return branches.filter(branch => {
      const matchesSearch = 
        branch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        branch.region.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRegion = selectedRegion === 'all' || branch.region === selectedRegion;
      
      return matchesSearch && matchesRegion;
    });
  }, [branches, searchQuery, selectedRegion]);

  return (
    <div className="branch-list">
      <div className="branch-list-header">
        <button className="back-button" onClick={onBack}>
          ← Назад
        </button>
        <h1 className="branch-list-title">Филиалы</h1>
      </div>

      <div className="branch-list-filters">
        <input
          type="text"
          className="search-input"
          placeholder="Поиск по названию или региону..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        
        <select
          className="region-select"
          value={selectedRegion}
          onChange={(e) => setSelectedRegion(e.target.value)}
        >
          <option value="all">Все регионы</option>
          {regions.map(region => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </div>

      <div className="branch-list-content">
        {filteredBranches.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <div className="empty-text">Филиалы не найдены</div>
          </div>
        ) : (
          filteredBranches.map((branch) => (
            <div
              key={branch.id}
              className="branch-card"
              onClick={() => onSelectBranch(branch.id)}
            >
              <div className="branch-card-header">
                <h3 className="branch-name">{branch.name}</h3>
                <span className="branch-region">{branch.region}</span>
              </div>
              <p className="branch-description">{branch.description}</p>
              <div className="branch-specializations">
                {branch.specializations.slice(0, 2).map((spec, index) => (
                  <span key={index} className="specialization-tag">
                    {spec}
                  </span>
                ))}
                {branch.specializations.length > 2 && (
                  <span className="specialization-more">
                    +{branch.specializations.length - 2}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="branch-list-footer">
        <div className="branches-count">
          Найдено: {filteredBranches.length} из {branches.length}
        </div>
      </div>
    </div>
  );
};
