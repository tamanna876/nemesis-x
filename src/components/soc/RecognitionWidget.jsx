import React from 'react';
import { Award, Star, Globe, Heart } from 'lucide-react';

export default function RecognitionWidget() {
  const accolades = [
    { title: 'Global Winner', desc: 'Sustainable Business 2024', icon: Globe },
    { title: 'Continental Winner', desc: 'Luxury Wedding Hotel', icon: Star },
    { title: 'Regional Winner', desc: 'Luxury Business Hotel', icon: Award },
  ];

  return (
    <div className="glass p-6 border-neonYellow/20 group hover:border-neonYellow/40 transition-all">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-neonYellow">Global Recognition</h3>
        <Heart size={16} className="text-neonRed animate-pulse" />
      </div>

      <div className="space-y-4">
        {accolades.map((acc, idx) => (
          <div key={idx} className="flex items-start gap-4 p-3 bg-white/5 rounded-xl border border-white/5 group-hover:bg-white/10 transition-colors">
            <div className="p-2 bg-neonYellow/10 rounded-lg">
              <acc.icon size={16} className="text-neonYellow" />
            </div>
            <div>
              <p className="text-[10px] text-neonYellow font-bold uppercase tracking-widest">{acc.title}</p>
              <p className="text-xs text-white font-medium">{acc.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-white/5 text-[9px] text-slate-500 italic leading-relaxed">
        "Reflecting the unwavering dedication of our Heartists..."
      </div>
    </div>
  );
}
