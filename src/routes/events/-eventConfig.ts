import { Music, BookOpen, Heart, Trophy, Info } from 'lucide-react';

export const EVENT_CONFIG: Record<string, any> = {
  Concert: { icon: Music, color: 'bg-blue-50 text-blue-700 border-blue-100' },
  Service: { icon: BookOpen, color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
  Wedding: { icon: Heart, color: 'bg-pink-50 text-pink-700 border-pink-100' },
  Sports: { icon: Trophy, color: 'bg-amber-50 text-amber-700 border-amber-100' },
  Meeting: { icon: Info, color: 'bg-slate-50 text-slate-700 border-slate-100' },
};