import { useState } from 'react';
import { CheckCircle, ChevronRight, Loader2, Package, Terminal, Network, Shield, Eye } from 'lucide-react';
import Header from '../components/Header';

const steps = [
  { id: 1, label: 'Projeto', icon: Package },
  { id: 2, label: 'Recursos', icon: Terminal },
  { id: 3, label: 'Rede', icon: Network },
  { id: 4, label: 'Segurança', icon: Shield },
  { id: 5, label: 'Revisão', icon: Eye },
];

const envOptions = ['Development', 'Homologation', 'Production', 'Disaster Recovery'];
const regions = ['sa-saopaulo-1 (São Paulo)', 'us-ashburn-1 (Ashburn)', 'eu-frankfurt-1 (Frankfurt)', 'ap-sydney-1 (Sydney)'];

const resourceDefaults = {
  oke: true, loadBalancer: true, ocir: true, objectStorage: true,
  vault: true, apiGateway: false, waa: true, mysql: false, nosql: true,
};

type Resources = typeof resourceDefaults;

const resourceLabels: Record<keyof Resources, string> = {
  oke: 'OKE — OCI Kubernetes Engine', loadBalancer: 'OCI Load Balancer', ocir: 'OCI Container Registry',
  objectStorage: 'Object Storage', vault: 'OCI Vault', apiGateway: 'API Gateway OCI',
  waa: 'Web Application Acceleration', mysql: 'MySQL HeatWave', nosql: 'NoSQL Database',
};

const resourceCost: Record<keyof Resources, string> = {
  oke: 'R$ 750/mês', loadBalancer: 'R$ 120/mês', ocir: 'R$ 35/mês',
  objectStorage: 'R$ 20/mês', vault: 'R$ 30/mês', apiGateway: 'R$ 450/mês',
  waa: 'R$ 200/mês', mysql: 'R$ 550/mês', nosql: 'R$ 300/mês',
};

const deployLogs = [
  '✓ Autenticando na OCI com Instance Principal / API Key...',
  '✓ Inicializando Terraform com OCI provider v5.x...',
  '✓ Criando VCN com subnets regionais...',
  '✓ Configurando Internet Gateway e Service Gateway...',
  '✓ Provisionando OCI Container Registry (OCIR)...',
  '✓ Criando cluster OKE (3 nodes VM.Standard.E4.Flex)...',
  '✓ Instalando NGINX Ingress + OCI Load Balancer Controller...',
  '✓ Configurando OCI Vault e Master Encryption Key...',
  '✓ Provisionando Object Storage Bucket (DR Backup)...',
  '✓ Configurando Web Application Acceleration (WAA)...',
  '✓ Aplicando IAM Policies e Dynamic Groups...',
  '✓ Pipeline GitHub Actions configurada — OCIR push habilitado',
  '✅ Infraestrutura OCI provisionada com sucesso!',
];

export default function TemplateOCI() {
  const [step, setStep] = useState(1);
  const [env, setEnv] = useState('Development');
  const [region, setRegion] = useState('sa-saopaulo-1 (São Paulo)');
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
        setLogLines((prev) => [...prev, line]);
        if (i === deployLogs.length - 1) { setDeploying(false); setDone(true); }
      }, (i + 1) * 600);
    });
  };

  return (
    <div>
      <Header title="Provisionar — Oracle Cloud Infrastructure" subtitle="Self-Service IaC · Terraform + GitHub Actions" />
      <div className="px-8 py-6 space-y-6">

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-0">
            {steps.map((s, i) => (
              <div key={s.id} className="flex items-center flex-1">
                <button onClick={() => !deploying && setStep(s.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium ${
                    step === s.id ? 'bg-red-600 text-white' : step > s.id ? 'text-green-600' : 'text-gray-400'
                  }`}>
                  {step > s.id ? <CheckCircle size={15} /> : <s.icon size={15} />}
                  {s.label}
                </button>
                {i < steps.length - 1 && <ChevronRight size={16} className="text-gray-300 mx-1" />}
              </div>
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <h3 className="font-semibold text-gray-900">Configurações do Projeto OCI</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Nome do Projeto *', placeholder: 'ex: dr-recovery-platform', type: 'input' },
                { label: 'Ambiente *', type: 'env' },
                { label: 'Tenancy OCID', placeholder: 'ocid1.tenancy.oc1..xxxxxxxx', type: 'mono' },
                { label: 'Região', type: 'region' },
                { label: 'Compartment OCID', placeholder: 'ocid1.compartment.oc1..xxxxxxxx', type: 'mono' },
                { label: 'Time Responsável', placeholder: 'ex: Time DR', type: 'input' },
              ].map((field) => (
                <div key={field.label}>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">{field.label}</label>
                  {field.type === 'env' ? (
                    <select value={env} onChange={(e) => setEnv(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-red-500 focus:outline-none bg-white">
                      {envOptions.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  ) : field.type === 'region' ? (
                    <select value={region} onChange={(e) => setRegion(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-red-500 focus:outline-none bg-white">
                      {regions.map((r) => <option key={r}>{r}</option>)}
                    </select>
                  ) : (
                    <input placeholder={field.placeholder}
                      className={`w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-red-500 focus:outline-none ${field.type === 'mono' ? 'font-mono' : ''}`} />
                  )}
                </div>
              ))}
            </div>
            <button onClick={() => setStep(2)} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">
              Próximo →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Selecione os Recursos OCI</h3>
              <div className="text-right">
                <p className="text-xs text-gray-500">Custo estimado</p>
                <p className="text-lg font-bold text-red-600">R$ {totalCost.toLocaleString()}/mês</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(Object.keys(resources) as Array<keyof Resources>).map((key) => (
                <label key={key} className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  resources[key] ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input type="checkbox" checked={resources[key]} onChange={() => toggleResource(key)} className="hidden" />
                  <div className={`w-5 h-5 rounded flex items-center justify-center ${resources[key] ? 'bg-red-600' : 'bg-gray-200'}`}>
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
              <button onClick={() => setStep(1)} className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">← Voltar</button>
              <button onClick={() => setStep(3)} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium">Próximo →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <h3 className="font-semibold text-gray-900">Configurações de Rede OCI</h3>
            <div className="grid grid-cols-2 gap-4">
              {[['CIDR da VCN', '10.2.0.0/16'], ['Subnet Pública', '10.2.1.0/24'], ['Subnet Privada', '10.2.2.0/24'], ['Subnet OKE', '10.2.3.0/24'], ['DNS Label VCN', 'empresa-oci'], ['Tipo de Load Balancer', '']].map(([label, placeholder]) => (
                <div key={label}>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">{label}</label>
                  {label === 'Tipo de Load Balancer' ? (
                    <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-red-500 focus:outline-none bg-white">
                      <option>Flexible (10 Mbps - 8 Gbps)</option><option>Network Load Balancer</option>
                    </select>
                  ) : (
                    <input placeholder={placeholder} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-red-500 focus:outline-none font-mono" />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">← Voltar</button>
              <button onClick={() => setStep(4)} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium">Próximo →</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <h3 className="font-semibold text-gray-900">Segurança OCI</h3>
            <div className="grid grid-cols-2 gap-4">
              {['SAML IdP URL (PING)', 'OCI IAM Domain', 'Vault Master Key', 'Política de Auditoria', 'Cloud Guard', 'Security Zones'].map((label) => (
                <div key={label}>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">{label}</label>
                  {['Política de Auditoria', 'Cloud Guard', 'Security Zones'].includes(label) ? (
                    <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-red-500 focus:outline-none bg-white">
                      <option>Habilitado</option><option>Desabilitado</option>
                    </select>
                  ) : (
                    <input className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-red-500 focus:outline-none" />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">← Voltar</button>
              <button onClick={simulateDeploy} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2">
                🚀 Provisionar Infraestrutura
              </button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-xl p-6 font-mono text-sm space-y-1.5">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-700">
                <div className="w-3 h-3 rounded-full bg-red-500" /><div className="w-3 h-3 rounded-full bg-yellow-500" /><div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="text-gray-400 text-xs ml-2">terraform apply — OCI IDP Provisioner</span>
              </div>
              {logLines.map((line, i) => (
                <p key={i} className={`${line.startsWith('✅') ? 'text-green-400 font-bold' : 'text-gray-300'} text-xs`}>{line}</p>
              ))}
              {deploying && <div className="flex items-center gap-2 text-red-400 text-xs"><Loader2 size={12} className="animate-spin" /> Executando...</div>}
            </div>
            {done && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-5 flex items-center gap-4">
                <CheckCircle size={32} className="text-green-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-900">Infraestrutura OCI provisionada com sucesso!</p>
                  <p className="text-sm text-green-700 mt-1">Pipeline GitHub Actions configurada · OCIR pronto · OKE ativo · Vault configurado</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
