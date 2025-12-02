import React, { useState } from 'react';
import { askWithMaps } from '../services/gemini';
import { MapPin, Search, ExternalLink, Loader2 } from 'lucide-react';
import { MapSearchResult } from '../types';

const MapAssistant: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<{text: string, links?: MapSearchResult[]} | null>(null);
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="bg-[#262626] border border-[#363636] rounded-xl p-6 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-green-900/30 flex items-center justify-center text-green-500">
          <MapPin size={20} />
        </div>
        <div>
          <h3 className="font-bold text-white">Localizador IMJA</h3>
          <p className="text-xs text-gray-400">Encontre células, igrejas e eventos próximos</p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
            <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ex: Onde fica a sede do IMJA?"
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
                    <p className="text-xs text-gray-500 uppercase font-semibold">Locais Encontrados:</p>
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
  );
};

export default MapAssistant;
