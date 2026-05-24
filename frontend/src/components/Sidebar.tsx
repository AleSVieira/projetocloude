import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Cloud, Server, GitBranch,
  ChevronDown, ChevronRight, Layers, Shield, Settings,
} from 'lucide-react';

const nav = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Service Catalog', to: '/catalog', icon: BookOpen },
  {
    label: 'Self-Service IaC', icon: Cloud, children: [
      { label: 'Azure', to: '/templates/azure', color: 'text-blue-400' },
      { label: 'AWS', to: '/templates/aws', color: 'text-yellow-400' },
      { label: 'OCI', to: '/templates/oci', color: 'text-red-400' },
    ],
  },
  { label: 'Arquitetura', to: '/architecture', icon: Layers },
  { label: 'Pipelines', to: '/pipelines', icon: GitBranch },
  { label: 'Segurança', to: '/security', icon: Shield },
  { label: 'Configurações', to: '/settings', icon: Settings },
];

export default function Sidebar() {
  const [iacOpen, setIacOpen] = useState(true);

  return (
    <aside className="w-64 min-h-screen bg-sidebar flex flex-col border-r border-gray-800">
      <div className="px-6 py-5 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <Server size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">IDP Portal</p>
            <p className="text-gray-400 text-xs">Self-Service IaC</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map((item) => {
          if (item.children) {
            return (
              <div key={item.label}>
                <button
                  onClick={() => setIacOpen(!iacOpen)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-300 hover:bg-sidebar-hover hover:text-white transition-all text-sm font-medium"
                >
                  <item.icon size={17} />
                  <span className="flex-1 text-left">{item.label}</span>
                  {iacOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
                {iacOpen && (
                  <div className="ml-4 mt-1 space-y-1 border-l border-gray-700 pl-3">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        className={({ isActive }) =>
                          `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                            isActive
                              ? 'bg-blue-600/20 text-blue-400 font-medium'
                              : 'text-gray-400 hover:text-white hover:bg-sidebar-hover'
                          }`
                        }
                      >
                        <span className={`w-2 h-2 rounded-full ${child.color.replace('text-', 'bg-')}`} />
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to!}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400'
                    : 'text-gray-300 hover:bg-sidebar-hover hover:text-white'
                }`
              }
            >
              <item.icon size={17} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-gray-800">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
            AV
          </div>
          <div>
            <p className="text-white text-xs font-medium">Alexandre Vieira</p>
            <p className="text-gray-500 text-xs">Platform Engineer</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
