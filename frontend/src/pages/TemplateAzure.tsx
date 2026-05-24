import { useState } from 'react';
import { CheckCircle, ChevronRight, Loader2, Terminal, Package, Network, Shield, Eye } from 'lucide-react';
import Header from '../components/Header';

const steps = [
  { id: 1, label: 'Projeto', icon: Package },
  { id: 2, label: 'Recursos', icon: Terminal },
  { id: 3, label: 'Rede', icon: Network },
  { id: 4, label: 'Segurança', icon: Shield },
  { id: 5, label: 'Revisão', icon: Eye },
];

const envOptions = ['Development', 'Homologation', 'Production'];
const regions = ['Brazil South', 'East US 2', 'West Europe', 'Southeast Asia'];

const resourceDefaults = {
  aks: true, staticWebApp: true, acr: true, storage: true,
  keyVault: true, apiManagement: true, appGateway: true, sqlDb: false, cosmosDb: true,
};

type Resources = typeof resourceDefaults;

const resourceLabels: Record<keyof Resources, string> = {
  aks: 'Azure Kubernetes Service (AKS)',
  staticWebApp: 'Azure Static Web App',
  acr: 'Azure Container Registry',
  storage: 'Azure Storage Account',
  keyVault: 'Azure Key Vault',
  apiManagement: 'Azure API Management',
  appGateway: 'Application Gateway',
  sqlDb: 'Azure SQL Database',
  cosmosDb: 'Azure Cosmos DB (NoSQL)',
};

const resourceCost: Record<keyof Resources, string> = {
  aks: 'R$ 1.200/mês', staticWebApp: 'R$ 90/mês', acr: 'R$ 45/mês',
  storage: 'R$ 30/mês', keyVault: 'R$ 25/mês', apiManagement: 'R$ 800/mês',
  appGateway: 'R$ 350/mês', sqlDb: 'R$ 600/mês', cosmosDb: 'R$ 400/mês',
};

const deployLogs = [
  '✓ Autenticando no Azure com Service Principal...',
  '✓ Criando Resource Group: rg-{project}-{env}',
  '✓ Provisionando Virtual Network e Subnets...',
  '✓ Configurando Azure Key Vault e Managed Identity...',
  '✓ Criando Azure Container Registry (ACR)...',
  '✓ Provisionando cluster AKS (3 nodes Standard_D4s_v3)...',
  '✓ Instalando ingress-nginx controller no AKS...',
  '✓ Configurando Azure API Management...',
  '✓ Aplicando políticas de segurança e RBAC...',
  '✓ Configurando Azure Monitor e Log Analytics...',
  '✓ Pipeline GitHub Actions configurada — artifact push habilitado',
  '✅ Infraestrutura provisionada com sucesso!',
];

export default function TemplateAzure() {
  const [step, setStep] = useState(1);
  const [project, setProject] = useState('');
  const [env, setEnv] = useState('Development');
  const [region, setRegion] = useState('Brazil South');
  const [resources, setResources] = useState<Resources>({ ...resourceDefaults });
  const [deploying, setDeploying] = useState(false);
  const [logLines, setLogLines] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const toggleResource = (key: keyof Resources) =>
    setResources((r) => ({ ...r, [key]: !r[key] }));

  const totalCost = (Object.keys(resources) as Array<keyof Resources>)
    .filter((k) => resources[k])
    .reduce((acc, k) => acc + parseInt(resourceCost[k].replace(/\D/g, '')), 0);

  const simulateDeploy = () => {
    setDeploying(true);
    setLogLines([]);
    setStep(5);
    deployLogs.forEach((line, i) => {
      setTimeout(() => {
        setLogLines((prev) => [...prev, line.replace('{project}', project || 'myproject').replace('{env}', env.toLowerCase())]);
        if (i === deployLogs.length - 1) { setDeploying(false); setDone(true); }
      }, (i + 1) * 600);
    });
  };

  return (
    <div>
      <Header title="Provisionar — Microsoft Azure" subtitle="Self-Service IaC · Terraform + GitHub Actions" />
      <div className="px-8 py-6 space-y-6">

        {/* Steps */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-0">
            {steps.map((s, i) => (
              <div key={s.id} className="flex items-center flex-1">
                <button
                  onClick={() => !deploying && setStep(s.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium ${
                    step === s.id ? 'bg-blue-600 text-white' :
                    step > s.id ? 'text-green-600' : 'text-gray-400'
                  }`}
                >
                  {step > s.id ? <CheckCircle size={15} /> : <s.icon size={15} />}
                  {s.label}
                </button>
                {i < steps.length - 1 && <ChevronRight size={16} className="text-gray-300 mx-1" />}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <h3 className="font-semibold text-gray-900">Configurações do Projeto</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Nome do Projeto *</label>
                <input value={project} onChange={(e) => setProject(e.target.value)}
                  placeholder="ex: portal-cliente" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Ambiente *</label>
                <select value={env} onChange={(e) => setEnv(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none bg-white">
                  {envOptions.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Subscription ID</label>
                <input placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none font-mono" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Região</label>
                <select value={region} onChange={(e) => setRegion(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none bg-white">
                  {regions.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Repositório GitHub</label>
                <input placeholder="org/repo-name" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Time Responsável</label>
                <input placeholder="ex: Time Platform" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none" />
              </div>
            </div>
            <button onClick={() => setStep(2)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">
              Próximo →
            </button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Selecione os Recursos Azure</h3>
              <div className="text-right">
                <p className="text-xs text-gray-500">Custo estimado</p>
                <p className="text-lg font-bold text-blue-600">R$ {totalCost.toLocaleString()}/mês</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(Object.keys(resources) as Array<keyof Resources>).map((key) => (
                <label key={key} className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  resources[key] ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input type="checkbox" checked={resources[key]} onChange={() => toggleResource(key)} className="hidden" />
                  <div className={`w-5 h-5 rounded flex items-center justify-center ${resources[key] ? 'bg-blue-600' : 'bg-gray-200'}`}>
                    {resources[key] && <CheckCircle size={14} className="text-white" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-gray-900 leading-tight">{resourceLabels[key]}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{resourceCost[key]}</p>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">← Voltar</button>
              <button onClick={() => setStep(3)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">Próximo →</button>
            </div>
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <h3 className="font-semibold text-gray-900">Configurações de Rede</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                ['CIDR da VNET', '10.0.0.0/16'], ['Subnet Pública', '10.0.1.0/24'],
                ['Subnet Privada', '10.0.2.0/24'], ['Subnet AKS', '10.0.3.0/24'],
                ['DNS Zone', 'empresa.internal'], ['Modo de Acesso', ''],
              ].map(([label, placeholder]) => (
                <div key={label}>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">{label}</label>
                  {label === 'Modo de Acesso' ? (
                    <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none bg-white">
                      <option>Intranet (acesso direto)</option>
                      <option>Extranet (via F5 + RCB)</option>
                      <option>Híbrido (Intranet + Extranet)</option>
                    </select>
                  ) : (
                    <input placeholder={placeholder} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none font-mono" />
                  )}
                </div>
              ))}
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800 font-medium">Topologia de Rede</p>
              <p className="text-xs text-blue-600 mt-1">
                Para Extranet: F5 BIG-IP → Azure Front Door (WAF/CDN) → Application Gateway → AKS Ingress<br />
                Para Intranet: Application Gateway → AKS Ingress (acesso direto via VNET)
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">← Voltar</button>
              <button onClick={() => setStep(4)} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">Próximo →</button>
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <h3 className="font-semibold text-gray-900">Segurança e Identidade</h3>
            <div className="grid grid-cols-2 gap-4">
              {['PING SSO URL', 'Tenant ID Azure AD', 'Client ID (App Registration)', 'Política de RBAC', 'Rotação de Secrets (dias)', 'TLS Minimum Version'].map((label) => (
                <div key={label}>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">{label}</label>
                  {['Política de RBAC', 'TLS Minimum Version'].includes(label) ? (
                    <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none bg-white">
                      {label === 'Política de RBAC' ? (
                        <><option>Least Privilege</option><option>Custom</option><option>Built-in</option></>
                      ) : (
                        <><option>TLS 1.3</option><option>TLS 1.2</option></>
                      )}
                    </select>
                  ) : (
                    <input placeholder={label === 'Rotação de Secrets (dias)' ? '90' : ''}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none" />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">← Voltar</button>
              <button onClick={simulateDeploy} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                🚀 Provisionar Infraestrutura
              </button>
            </div>
          </div>
        )}

        {/* Step 5 — Deploy */}
        {step === 5 && (
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-xl p-6 font-mono text-sm space-y-1.5">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-700">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-gray-400 text-xs ml-2">terraform apply — Azure IDP Provisioner</span>
              </div>
              {logLines.map((line, i) => (
                <p key={i} className={`${line.startsWith('✅') ? 'text-green-400 font-bold' : 'text-gray-300'} text-xs`}>{line}</p>
              ))}
              {deploying && (
                <div className="flex items-center gap-2 text-blue-400 text-xs">
                  <Loader2 size={12} className="animate-spin" /> Executando...
                </div>
              )}
            </div>
            {done && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-5 flex items-center gap-4">
                <CheckCircle size={32} className="text-green-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-900">Infraestrutura Azure provisionada com sucesso!</p>
                  <p className="text-sm text-green-700 mt-1">
                    Pipeline GitHub Actions configurada · ACR pronto · AKS ativo · Key Vault configurado
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
