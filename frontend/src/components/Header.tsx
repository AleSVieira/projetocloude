import { Bell, Search, HelpCircle } from 'lucide-react';

interface Props { title: string; subtitle?: string; }

export default function Header({ title, subtitle }: Props) {
  return (
    <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar recursos..."
            className="pl-9 pr-4 py-2 text-sm bg-gray-100 rounded-lg border border-transparent focus:border-blue-500 focus:bg-white focus:outline-none transition-all w-56"
          />
        </div>
        <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
          <Bell size={18} className="text-gray-600" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
          <HelpCircle size={18} className="text-gray-600" />
        </button>
      </div>
    </header>
  );
}
