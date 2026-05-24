import { Cloud, Server, GitBranch, ShieldCheck, Activity, Clock, CheckCircle, AlertCircle, XCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';

const kpis = [
  { label: 'Serviços Ativos', value: '47', delta: '+3 hoje', icon: Server, color: 'text-blue-600', bg: 'bg-blue-50' },
  { label: 'Deployments Hoje', value: '12', delta: '8 sucesso · 4 pending', icon: GitBranch, color: 'text-green-600', bg: 'bg-green-50' },
  { label: 'Ambientes', value: '9', delta: 'Dev · Hom · Prod', icon: Cloud, color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'Templates IaC', value: '24', delta: 'Azure · AWS · OCI', icon: Activity, color: 'text-orange-600', bg: 'bg-orange-50' },
];

const providers = [
  { name: 'Microsoft Azure', status: 'Operacional', color: 'bg-blue-600', badge: 'bg-green-100 text-green-700', services: '18 serviços' },
  { name: 'Amazon AWS', status: 'Operacional', color: 'bg-yellow-500', badge: 'bg-green-100 text-green-700', services: '15 serviços' },
  { name: 'Oracle OCI', status: 'Degradado', color: 'bg-red-600', badge: 'bg-yellow-100 text-yellow-700', services: '14 serviços' },
];

const deployments = [
  { id: 'dp-091', service: 'api-pagamentos', env: 'Prod', provider: 'Azure', status: 'success', time: '10min' },
  { id: 'dp-090', service: 'frontend-portal', env: 'Hom', provider: 'Azure', status: 'running', time: '25min' },
  { id: 'dp-089', service: 'ms-historico', env: 'Dev', provider: 'AWS', status: 'success', time: '1h' },
  { id: 'dp-088', service: 'db-nosql-backup', env: 'Prod', provider: 'OCI', status: 'failed', time: '2h' },
  { id: 'dp-087', service: 'infra-networking', env: 'Prod', provider: 'Azure', status: 'success', time: '3h' },
];

const statusIcon = { success: CheckCircle, running: Clock, failed: XCircle };
const statusColor = { success: 'text-green-500', running: 'text-blue-500', failed: 'text-red-500' };
const statusLabel = { success: 'Sucesso', running: 'Executando', failed: 'Falhou' };
const providerColor = { Azure: 'bg-blue-100 text-blue-700', AWS: 'bg-yellow-100 text-yellow-700', OCI: 'bg-red-100 text-red-700' };

const quickActions = [
  { label: 'Provisionar Azure', to: '/templates/azure', color: 'gradient-azure', icon: '☁️' },
  { label: 'Provisionar AWS', to: '/templates/aws', color: 'gradient-aws', icon: '🔶' },
  { label: 'Provisionar OCI', to: '/templates/oci', color: 'gradient-oci', icon: '🔴' },
  { label: 'Ver Arquitetura', to: '/architecture', color: 'bg-gray-800', icon: '🗺️' },
];

export default function Dashboard() {
  return (
    <div>
      <Header title="Dashboard" subtitle="Internal Developer Platform — Self-Service IaC" />
      <div className="px-8 py-6 space-y-6">

        {/* KPIs */}
        <div className="grid grid-cols-4 gap-4">
          {kpis.map((k) => (
            <div key={k.label} className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4 shadow-sm">
              <div className={`${k.bg} p-3 rounded-lg`}>
                <k.icon size={20} className={k.color} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{k.value}</p>
                <p className="text-sm font-medium text-gray-600">{k.label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{k.delta}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Recent Deployments */}
          <div className="col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Deployments Recentes</h3>
              <Link to="/catalog" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                Ver todos <ArrowRight size={12} />
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {deployments.map((d) => {
                const Icon = statusIcon[d.status as keyof typeof statusIcon];
                return (
                  <div key={d.id} className="px-6 py-3.5 flex items-center gap-4">
                    <Icon size={16} className={statusColor[d.status as keyof typeof statusColor]} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{d.service}</p>
                      <p className="text-xs text-gray-400">{d.id} · {d.env}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${providerColor[d.provider as keyof typeof providerColor]}`}>
                      {d.provider}
                    </span>
                    <span className={`text-xs font-medium ${statusColor[d.status as keyof typeof statusColor]}`}>
                      {statusLabel[d.status as keyof typeof statusLabel]}
                    </span>
                    <span className="text-xs text-gray-400 w-10 text-right">{d.time}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-4">
            {/* Provider Status */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-green-500" /> Status dos Provedores
                </h3>
              </div>
              <div className="px-5 py-3 space-y-3">
                {providers.map((p) => (
                  <div key={p.name} className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${p.color}`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.services}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.badge}`}>{p.status}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Ações Rápidas</h3>
              </div>
              <div className="p-4 grid grid-cols-2 gap-2">
                {quickActions.map((a) => (
                  <Link
                    key={a.label}
                    to={a.to}
                    className={`${a.color} text-white rounded-lg p-3 text-center hover:opacity-90 transition-opacity`}
                  >
                    <div className="text-xl mb-1">{a.icon}</div>
                    <p className="text-xs font-medium leading-tight">{a.label}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Architecture Banner */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-6 flex items-center justify-between">
          <div>
            <h3 className="text-white font-semibold text-lg">Diagrama de Arquitetura IDP</h3>
            <p className="text-gray-400 text-sm mt-1">
              PING → Front Door / F5 → Static Web App → App Gateway → API Management → AKS → ACR / Storage / Key Vault → SQL / NoSQL
            </p>
          </div>
          <Link
            to="/architecture"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            Ver Diagrama <ArrowRight size={16} />
          </Link>
        </div>

      </div>
    </div>
  );
}
