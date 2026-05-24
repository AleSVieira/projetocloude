import { useState } from 'react';
import { Search, Filter, ExternalLink, GitBranch, Book, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import Header from '../components/Header';
import { Link } from 'react-router-dom';

const services = [
  { id: 1, name: 'api-pagamentos', desc: 'API REST para processamento de pagamentos e cobranças', owner: 'Time Financeiro', provider: 'Azure', category: 'Backend', status: 'running', lang: 'Java', version: 'v2.4.1', updated: '2h atrás', to: '/templates/azure' },
  { id: 2, name: 'frontend-portal', desc: 'Portal web do cliente — React + TypeScript', owner: 'Time Frontend', provider: 'Azure', category: 'Frontend', status: 'running', lang: 'TypeScript', version: 'v1.8.0', updated: '1d atrás', to: '/templates/azure' },
  { id: 3, name: 'ms-historico', desc: 'Microsserviço de histórico de transações com auditoria', owner: 'Time Core', provider: 'AWS', category: 'Backend', status: 'running', lang: 'Go', version: 'v3.1.0', updated: '3h atrás', to: '/templates/aws' },
  { id: 4, name: 'db-nosql-cosmos', desc: 'Banco de dados NoSQL — Azure CosmosDB para sessões', owner: 'Time Platform', provider: 'Azure', category: 'Database', status: 'warning', lang: 'N/A', version: 'v1.0.0', updated: '5h atrás', to: '/templates/azure' },
  { id: 5, name: 'infra-networking', desc: 'Módulo Terraform para VNET, subnets e NSG no Azure', owner: 'Time Infra', provider: 'Azure', category: 'Network', status: 'running', lang: 'Terraform', version: 'v4.2.0', updated: '6h atrás', to: '/templates/azure' },
  { id: 6, name: 'auth-ping-gateway', desc: 'Gateway de autenticação PING integrado ao LDAP corporativo', owner: 'Time Segurança', provider: 'Azure', category: 'Security', status: 'running', lang: 'N/A', version: 'v2.0.0', updated: '1d atrás', to: '/templates/azure' },
  { id: 7, name: 'eks-cluster-prod', desc: 'Cluster EKS gerenciado para workloads AWS em produção', owner: 'Time Platform', provider: 'AWS', category: 'Backend', status: 'running', lang: 'Terraform', version: 'v5.0.0', updated: '2d atrás', to: '/templates/aws' },
  { id: 8, name: 'cdn-cloudfront', desc: 'Distribuição CloudFront para assets estáticos e cache global', owner: 'Time Frontend', provider: 'AWS', category: 'Frontend', status: 'running', lang: 'N/A', version: 'v1.3.0', updated: '3d atrás', to: '/templates/aws' },
  { id: 9, name: 'oke-cluster-dr', desc: 'Cluster OKE para Disaster Recovery na OCI', owner: 'Time Platform', provider: 'OCI', category: 'Backend', status: 'warning', lang: 'Terraform', version: 'v2.1.0', updated: '4d atrás', to: '/templates/oci' },
  { id: 10, name: 'object-storage-backup', desc: 'Object Storage OCI para backups e arquivamento de dados', owner: 'Time DBA', provider: 'OCI', category: 'Database', status: 'running', lang: 'N/A', version: 'v1.0.0', updated: '5d atrás', to: '/templates/oci' },
  { id: 11, name: 'keyvault-secrets', desc: 'Azure Key Vault central para segredos e certificados', owner: 'Time Segurança', provider: 'Azure', category: 'Security', status: 'running', lang: 'N/A', version: 'v3.0.0', updated: '1h atrás', to: '/templates/azure' },
  { id: 12, name: 'sql-azure-db', desc: 'Azure SQL Database para persistência transacional', owner: 'Time DBA', provider: 'Azure', category: 'Database', status: 'running', lang: 'N/A', version: 'v2.2.0', updated: '2h atrás', to: '/templates/azure' },
];

const categories = ['Todos', 'Frontend', 'Backend', 'Database', 'Network', 'Security'];
const providers = ['Todos', 'Azure', 'AWS', 'OCI'];

const statusIcon = { running: CheckCircle, warning: AlertCircle, error: Clock };
const statusColor = { running: 'text-green-500', warning: 'text-yellow-500', error: 'text-red-500' };
const statusBg = { running: 'bg-green-100 text-green-700', warning: 'bg-yellow-100 text-yellow-700', error: 'bg-red-100 text-red-700' };
const providerBadge: Record<string, string> = {
  Azure: 'bg-blue-100 text-blue-700 border border-blue-200',
  AWS: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
  OCI: 'bg-red-100 text-red-700 border border-red-200',
};
const categoryBadge: Record<string, string> = {
  Frontend: 'bg-purple-100 text-purple-700',
  Backend: 'bg-indigo-100 text-indigo-700',
  Database: 'bg-green-100 text-green-700',
  Network: 'bg-cyan-100 text-cyan-700',
  Security: 'bg-red-100 text-red-700',
};

export default function Catalog() {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('Todos');
  const [prov, setProv] = useState('Todos');

  const filtered = services.filter((s) => {
    const matchSearch = s.name.includes(search) || s.desc.toLowerCase().includes(search.toLowerCase());
    const matchCat = cat === 'Todos' || s.category === cat;
    const matchProv = prov === 'Todos' || s.provider === prov;
    return matchSearch && matchCat && matchProv;
  });

  return (
    <div>
      <Header title="Service Catalog" subtitle={`${filtered.length} serviços encontrados`} />
      <div className="px-8 py-6 space-y-5">

        {/* Filters */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome ou descrição..."
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={15} className="text-gray-400" />
            <div className="flex gap-1">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    cat === c ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="flex gap-1 ml-2 border-l border-gray-200 pl-3">
              {providers.map((p) => (
                <button
                  key={p}
                  onClick={() => setProv(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    prov === p ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-3 gap-4">
          {filtered.map((s) => {
            const StatusIcon = statusIcon[s.status as keyof typeof statusIcon];
            return (
              <div key={s.id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${providerBadge[s.provider]}`}>{s.provider}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryBadge[s.category] ?? 'bg-gray-100 text-gray-600'}`}>{s.category}</span>
                    </div>
                    <h4 className="text-gray-900 font-semibold mt-2 text-sm">{s.name}</h4>
                  </div>
                  <StatusIcon size={16} className={statusColor[s.status as keyof typeof statusColor]} />
                </div>
                <p className="text-xs text-gray-500 leading-relaxed">{s.desc}</p>
                <div className="flex items-center justify-between text-xs text-gray-400 pt-1 border-t border-gray-50">
                  <span>{s.owner}</span>
                  <span className="font-mono">{s.version}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBg[s.status as keyof typeof statusBg]}`}>
                    {s.status === 'running' ? 'Ativo' : s.status === 'warning' ? 'Atenção' : 'Erro'}
                  </span>
                  <div className="flex items-center gap-3">
                    <button className="text-gray-400 hover:text-gray-600 transition-colors"><Book size={14} /></button>
                    <button className="text-gray-400 hover:text-gray-600 transition-colors"><GitBranch size={14} /></button>
                    <Link to={s.to} className="text-blue-500 hover:text-blue-700 transition-colors"><ExternalLink size={14} /></Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
