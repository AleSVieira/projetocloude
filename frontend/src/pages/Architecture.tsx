import { useState } from 'react';
import Header from '../components/Header';

type ViewMode = 'extranet' | 'intranet' | 'full';

interface LayerNode { label: string; sublabel?: string; color: string; }
interface Layer { title: string; nodes: LayerNode[]; }

const layers: Layer[] = [
  {
    title: 'AUTENTICAÇÃO',
    nodes: [{ label: 'PING Identity', sublabel: 'SSO / SAML / OIDC', color: 'bg-purple-600' }],
  },
  {
    title: 'EDGE / ENTRADA',
    nodes: [
      { label: 'F5 BIG-IP', sublabel: 'Extranet · Mascaramento RCB', color: 'bg-gray-700' },
      { label: 'Azure Front Door', sublabel: 'CDN · WAF · Global LB', color: 'bg-blue-500' },
    ],
  },
  {
    title: 'FRONTEND',
    nodes: [{ label: 'Azure Static Web App', sublabel: 'React / TypeScript · CI/CD GitHub Actions', color: 'bg-blue-600' }],
  },
  {
    title: 'GATEWAY CORPORATIVO',
    nodes: [{ label: 'Application Gateway', sublabel: 'L7 Load Balancer · SSL Termination · WAF', color: 'bg-blue-700' }],
  },
  {
    title: 'API LAYER',
    nodes: [{ label: 'Azure API Management', sublabel: 'OpenAPI / Swagger · Throttling · Auth Policy', color: 'bg-indigo-600' }],
  },
  {
    title: 'ORQUESTRAÇÃO',
    nodes: [
      { label: 'Azure Ingress', sublabel: 'NGINX Ingress Controller', color: 'bg-cyan-600' },
      { label: 'Azure AKS', sublabel: 'Kubernetes 1.29 · Auto-scale · KEDA', color: 'bg-cyan-700' },
    ],
  },
  {
    title: 'ARTEFATOS / STORAGE / SEGREDOS',
    nodes: [
      { label: 'Azure Container Registry', sublabel: 'Docker Images · Geo-replication', color: 'bg-blue-500' },
      { label: 'Azure Storage Account', sublabel: 'Blobs · Queues · Tables', color: 'bg-blue-400' },
      { label: 'Azure Key Vault', sublabel: 'Secrets · Certs · Keys', color: 'bg-yellow-600' },
    ],
  },
  {
    title: 'PERSISTÊNCIA',
    nodes: [
      { label: 'Azure SQL Database', sublabel: 'Transacional · ACID · Geo-DR', color: 'bg-green-600' },
      { label: 'Azure Cosmos DB', sublabel: 'NoSQL · Multi-model · 99.999% SLA', color: 'bg-teal-600' },
    ],
  },
];

const githubFlows = [
  { from: 'Frontend Code', to: 'Azure Static Web App', via: 'GitHub Actions (azure/static-web-apps-deploy)', color: 'border-blue-400' },
  { from: 'Backend Code', to: 'Azure AKS', via: 'GitHub Actions → Build → ACR Push → kubectl apply', color: 'border-cyan-400' },
];

const componentDetails: Record<string, { desc: string; type: string; tags: string[] }> = {
  'PING Identity': { desc: 'Provedor de identidade corporativo. Autentica usuários via SAML 2.0 / OIDC antes de qualquer acesso ao portal.', type: 'Auth', tags: ['SSO', 'SAML', 'OIDC', 'MFA'] },
  'F5 BIG-IP': { desc: 'Balanceador L4/L7 para clientes externos (Extranet). Mascaramento de IPs via RCB, inspeção SSL e proteção DDoS.', type: 'Network', tags: ['Load Balancer', 'SSL', 'RCB', 'DDoS'] },
  'Azure Front Door': { desc: 'CDN global com WAF integrado. Roteia tráfego ao endpoint mais próximo, proteção contra ataques OWASP Top 10.', type: 'Edge', tags: ['CDN', 'WAF', 'Anycast', 'SSL'] },
  'Azure Static Web App': { desc: 'Hospeda o frontend React. Deploy automático via GitHub Actions com PR previews e ambientes staging.', type: 'Frontend', tags: ['React', 'CI/CD', 'GitHub Actions', 'CDN'] },
  'Application Gateway': { desc: 'Gateway L7 corporativo. Termina SSL, balanceia para o API Management com regras de roteamento por URL.', type: 'Gateway', tags: ['L7', 'SSL Offload', 'WAF', 'Health Probe'] },
  'Azure API Management': { desc: 'Gerencia todas as APIs: documentação Swagger/OpenAPI, autenticação JWT, rate limiting e transformações de request/response.', type: 'API', tags: ['OpenAPI', 'OAuth2', 'Rate Limit', 'Policy'] },
  'Azure Ingress': { desc: 'NGINX Ingress Controller dentro do AKS. Roteia requests para os microsserviços corretos com base em hostname/path.', type: 'Ingress', tags: ['NGINX', 'TLS', 'Routing', 'Rewrite'] },
  'Azure AKS': { desc: 'Cluster Kubernetes gerenciado. Executa os microsserviços em pods com auto-scaling (HPA/KEDA) e rolling deploys.', type: 'Kubernetes', tags: ['K8s', 'HPA', 'KEDA', 'RBAC'] },
  'Azure Container Registry': { desc: 'Registry privado para imagens Docker. Recebe push das pipelines GitHub Actions e alimenta o AKS via pull automático.', type: 'Registry', tags: ['Docker', 'OCI', 'Scan', 'Geo-rep'] },
  'Azure Storage Account': { desc: 'Armazena blobs (uploads, relatórios), filas para mensageria assíncrona e tabelas para logs de auditoria.', type: 'Storage', tags: ['Blob', 'Queue', 'Table', 'CORS'] },
  'Azure Key Vault': { desc: 'Cofre central para segredos, certificados TLS e chaves criptográficas. Integrado ao AKS via CSI Driver e Managed Identity.', type: 'Security', tags: ['Secrets', 'Certs', 'HSM', 'Audit'] },
  'Azure SQL Database': { desc: 'Banco relacional gerenciado. Usado para dados transacionais com ACID compliance, backups automáticos e réplicas de leitura.', type: 'Database', tags: ['SQL', 'ACID', 'Geo-DR', 'TDE'] },
  'Azure Cosmos DB': { desc: 'Banco NoSQL multi-model. Usado para sessões de usuário, catálogos e dados de alta escrita com latência < 10ms.', type: 'Database', tags: ['NoSQL', 'JSON', 'Multi-region', '<10ms'] },
};

export default function Architecture() {
  const [view, setView] = useState<ViewMode>('full');
  const [selected, setSelected] = useState<string | null>(null);

  const selectedDetail = selected ? componentDetails[selected] : null;

  return (
    <div>
      <Header title="Arquitetura IDP" subtitle="Fluxo completo de provisionamento e runtime" />
      <div className="px-8 py-6 space-y-6">

        {/* View toggle */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex items-center gap-4">
          <span className="text-sm font-medium text-gray-700">Visualizar:</span>
          <div className="flex gap-2">
            {([['full', 'Completa'], ['intranet', 'Intranet'], ['extranet', 'Extranet']] as const).map(([val, label]) => (
              <button key={val} onClick={() => setView(val)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${view === val ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-purple-600 inline-block" /> Auth</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-600 inline-block" /> Azure</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-green-600 inline-block" /> Database</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-yellow-600 inline-block" /> Security</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Architecture Diagram */}
          <div className="col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-2">
            <p className="text-xs text-gray-400 mb-4 font-medium uppercase tracking-wide">Clique em um componente para ver detalhes</p>
            {layers.map((layer, li) => {
              const showExtranet = view === 'full' || view === 'extranet';
              const showIntranet = view === 'full' || view === 'intranet';
              const filteredNodes = layer.nodes.filter((n) => {
                if (n.label === 'F5 BIG-IP') return showExtranet;
                if (n.label === 'Azure Front Door') return showExtranet;
                return true;
              });
              if (filteredNodes.length === 0) return null;
              return (
                <div key={li}>
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1.5 pl-1">{layer.title}</div>
                  <div className="flex gap-3 justify-center">
                    {filteredNodes.map((node) => (
                      <button
                        key={node.label}
                        onClick={() => setSelected(selected === node.label ? null : node.label)}
                        className={`flex-1 max-w-xs ${node.color} text-white rounded-lg px-4 py-3 text-left transition-all hover:opacity-90 hover:scale-105 ${
                          selected === node.label ? 'ring-2 ring-white ring-offset-2' : ''
                        }`}
                      >
                        <p className="text-sm font-semibold leading-tight">{node.label}</p>
                        {node.sublabel && <p className="text-xs opacity-75 mt-0.5 leading-tight">{node.sublabel}</p>}
                      </button>
                    ))}
                  </div>
                  {li < layers.length - 1 && (
                    <div className="flex justify-center my-1">
                      <div className="w-0.5 h-5 bg-gray-300" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Detail panel + GitHub flows */}
          <div className="space-y-4">
            {/* Component Detail */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 min-h-[200px]">
              {selectedDetail ? (
                <>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full font-medium">{selectedDetail.type}</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">{selected}</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">{selectedDetail.desc}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {selectedDetail.tags.map((t) => (
                      <span key={t} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full">{t}</span>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-full flex items-center justify-center">
                  <p className="text-sm text-gray-400 text-center">Selecione um componente<br />para ver os detalhes</p>
                </div>
              )}
            </div>

            {/* GitHub Actions flows */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2 text-sm">
                <span className="text-base">⚙️</span> GitHub Actions — CI/CD
              </h4>
              <div className="space-y-3">
                {githubFlows.map((f) => (
                  <div key={f.from} className={`border-l-4 ${f.color} pl-3`}>
                    <p className="text-xs font-medium text-gray-900">{f.from} → {f.to}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{f.via}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Access modes */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
              <h4 className="font-semibold text-gray-900 mb-3 text-sm">Modos de Acesso</h4>
              <div className="space-y-2 text-xs text-gray-600">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="font-semibold text-gray-800 mb-1">🔒 Intranet</p>
                  <p>PING → App Gateway → API Mgmt → Ingress → AKS</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="font-semibold text-gray-800 mb-1">🌐 Extranet</p>
                  <p>F5 (RCB) → Front Door → App Gateway → API Mgmt → Ingress → AKS</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
