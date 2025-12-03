import React, { useState, useEffect } from 'react';
import { askWithMaps } from '../services/gemini';
import { registerCell, getCells } from '../services/social';
import { MapPin, Search, ExternalLink, Loader2, PlusCircle, Map as MapIcon, Link } from 'lucide-react';
import { MapSearchResult, User, Cell } from '../types';

interface MapAssistantProps {
  currentUser?: User;
}

const MapAssistant: React.FC<MapAssistantProps> = ({ currentUser }) => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{text: string, links?: MapSearchResult[]} | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'search' | 'cells'>('search');

  // Cell Registration State
  const [cellName, setCellName] = useState('');
  const [cellDesc, setCellDesc] = useState('');
  const [cellLink, setCellLink] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // Cells List
  const [cells, setCells] = useState<Cell[]>([]);
  const [loadingCells, setLoadingCells] = useState(false);

  useEffect(() => {
    if (activeTab === 'cells') {
      loadCells();
    }
  }, [activeTab]);

  const loadCells = async () => {
    setLoadingCells(true);
    const fetchedCells = await getCells();
    setCells(fetchedCells);
    setLoadingCells(false);
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);

    // Try to get user location for better results
    let location;
    try {
        if (navigator.geolocation) {
            const pos: any = await new Promise((resolve, reject) => {
                navigator.geolocation.getCurrentPosition(resolve, reject);
            });
            location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        }
    } catch (e) {
        console.log("Location access denied or unavailable");
    }

    const response = await askWithMaps(query, location);
    setResult({ text: response.text, links: response.groundingLinks });
    setLoading(false);
  };

  const handleRegisterCell = async () => {
    if (!currentUser || !cellName || !cellLink) return;
    
    setIsRegistering(true);
    const result = await registerCell(currentUser, cellName, cellDesc, cellLink);
    setIsRegistering(false);

    if (result.success) {
      setCellName('');
      setCellDesc('');
      setCellLink('');
      loadCells(); // Refresh list
      alert("Célula cadastrada com sucesso!");
    } else {
      alert("Erro ao cadastrar célula.");
    }
  };

  return (
    <div className="bg-[#262626] border border-[#363636] rounded-xl p-6 mb-6">
      
      {/* Header with Tabs */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-900/30 flex items-center justify-center text-green-500">
            <MapPin size={20} />
          </div>
          <div>
            <h3 className="font-bold text-white">Localizador IMJA</h3>
            <p className="text-xs text-gray-400">Células e Igrejas</p>
          </div>
        </div>
        
        <div className="flex bg-[#121212] rounded-lg p-1">
          <button 
            onClick={() => setActiveTab('search')}
            className={`px-3 py-1 text-xs rounded-md transition-colors ${activeTab === 'search' ? 'bg-[#333] text-white' : 'text-gray-500'}`}
          >
            Busca IA
          </button>
          <button 
             onClick={() => setActiveTab('cells')}
             className={`px-3 py-1 text-xs rounded-md transition-colors ${activeTab === 'cells' ? 'bg-[#333] text-white' : 'text-gray-500'}`}
          >
            Células
          </button>
        </div>
      </div>

      {/* --- TAB: AI SEARCH --- */}
      {activeTab === 'search' && (
        <div className="animate-in fade-in">
          <div className="flex gap-2 mb-4">
            <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <input 
                    type="text" 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ex: Onde fica a igreja IMJA mais próxima?"
                    className="w-full bg-[#121212] border border-[#363636] rounded-lg py-2 pl-10 pr-4 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
            </div>
            <button 
                onClick={handleSearch}
                disabled={loading}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium disabled:opacity-50"
            >
                {loading ? <Loader2 className="animate-spin" size={18} /> : "Buscar"}
            </button>
          </div>

          {result && (
            <div className="bg-[#1a1a1a] rounded-lg p-4 animate-in fade-in slide-in-from-top-2">
                <p className="text-sm text-gray-200 mb-3 leading-relaxed">{result.text}</p>
                
                {result.links && result.links.length > 0 && (
                    <div className="space-y-2">
                        <p className="text-xs text-gray-500 uppercase font-semibold">Links Úteis:</p>
                        {result.links.map((link, idx) => (
                            <a 
                                key={idx} 
                                href={link.uri} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-xs bg-[#222] p-2 rounded border border-[#333] transition-colors"
                            >
                                <ExternalLink size={12} />
                                {link.title}
                            </a>
                        ))}
                    </div>
                )}
            </div>
          )}
        </div>
      )}

      {/* --- TAB: CELLS REGISTRY --- */}
      {activeTab === 'cells' && (
        <div className="animate-in fade-in">
          
          {/* Leader Registration Form */}
          {currentUser?.role === 'leader' && (
            <div className="bg-[#1a1a1a] p-4 rounded-lg mb-6 border border-blue-900/30">
              <h4 className="text-sm font-bold text-blue-400 mb-3 flex items-center gap-2">
                <PlusCircle size={16} /> Cadastrar Nova Célula
              </h4>
              <div className="space-y-3">
                <input 
                  type="text" 
                  placeholder="Nome da Célula"
                  value={cellName}
                  onChange={(e) => setCellName(e.target.value)}
                  className="w-full bg-[#222] border border-[#363636] rounded p-2 text-sm text-white"
                />
                <input 
                  type="text" 
                  placeholder="Descrição (Dias, Horários, Público)"
                  value={cellDesc}
                  onChange={(e) => setCellDesc(e.target.value)}
                  className="w-full bg-[#222] border border-[#363636] rounded p-2 text-sm text-white"
                />
                <input 
                  type="text" 
                  placeholder="Link do Google Maps"
                  value={cellLink}
                  onChange={(e) => setCellLink(e.target.value)}
                  className="w-full bg-[#222] border border-[#363636] rounded p-2 text-sm text-white"
                />
                <button 
                  onClick={handleRegisterCell}
                  disabled={isRegistering || !cellName || !cellLink}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 rounded transition-colors disabled:opacity-50"
                >
                  {isRegistering ? 'Salvando...' : 'Salvar Localização'}
                </button>
              </div>
            </div>
          )}

          {/* Cells List */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-400 uppercase">Células Disponíveis</h4>
            {loadingCells ? (
              <div className="flex justify-center py-4"><Loader2 className="animate-spin text-gray-500" /></div>
            ) : cells.length === 0 ? (
              <p className="text-sm text-gray-500 italic">Nenhuma célula cadastrada ainda.</p>
            ) : (
              cells.map(cell => (
                <div key={cell.id} className="bg-[#1a1a1a] p-4 rounded-lg border border-[#333] hover:border-gray-600 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h5 className="font-bold text-white text-sm">{cell.name}</h5>
                      <p className="text-xs text-gray-400">Líder: {cell.leaderName}</p>
                    </div>
                    <a 
                      href={cell.locationLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-green-500 hover:text-green-400 bg-green-900/20 p-2 rounded-full"
                    >
                      <MapIcon size={16} />
                    </a>
                  </div>
                  <p className="text-xs text-gray-300 mb-3">{cell.description}</p>
                  <a 
                    href={cell.locationLink}
                    target="_blank"
                    rel="noopener noreferrer" 
                    className="flex items-center gap-2 text-xs text-blue-400 hover:underline"
                  >
                    <Link size={12} /> Ver no Mapa
                  </a>
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default MapAssistant;