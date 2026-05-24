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

const envOptions = ['Development', 'Homologation', 'Production'];
const regions = ['sa-east-1 (São Paulo)', 'us-east-1 (N. Virginia)', 'eu-west-1 (Ireland)', 'ap-southeast-1 (Singapore)'];

const resourceDefaults = {
  eks: true, cloudfront: true, ecr: true, s3: true,
  secretsManager: true, apiGateway: true, waf: true, rds: false, dynamodb: true,
};

type Resources = typeof resourceDefaults;

const resourceLabels: Record<keyof Resources, string> = {
  eks: 'Amazon EKS (Kubernetes)', cloudfront: 'CloudFront (CDN)', ecr: 'Elastic Container Registry',
  s3: 'S3 Bucket', secretsManager: 'AWS Secrets Manager', apiGateway: 'API Gateway',
  waf: 'WAF + Shield', rds: 'Amazon RDS (SQL)', dynamodb: 'DynamoDB (NoSQL)',
};

const resourceCost: Record<keyof Resources, string> = {
  eks: 'R$ 900/mês', cloudfront: 'R$ 80/mês', ecr: 'R$ 40/mês',
  s3: 'R$ 25/mês', secretsManager: 'R$ 20/mês', apiGateway: 'R$ 600/mês',
  waf: 'R$ 300/mês', rds: 'R$ 500/mês', dynamodb: 'R$ 350/mês',
};

const deployLogs = [
  '✓ Configurando AWS CLI com OIDC Role...',
  '✓ Inicializando Terraform backend (S3 + DynamoDB lock)...',
  '✓ Criando VPC com subnets públicas e privadas...',
  '✓ Configurando Internet Gateway e NAT Gateway...',
  '✓ Provisionando Amazon ECR...',
  '✓ Criando cluster EKS (node group: 3x m5.xlarge)...',
  '✓ Instalando AWS Load Balancer Controller...',
  '✓ Configurando CloudFront Distribution + WAF...',
  '✓ Provisionando API Gateway com VPC Link...',
  '✓ Configurando AWS Secrets Manager...',
  '✓ Aplicando IAM policies e Service Accounts (IRSA)...',
  '✓ Pipeline GitHub Actions configurada — ECR push habilitado',
  '✅ Infraestrutura AWS provisionada com sucesso!',
];

export default function TemplateAWS() {
  const [step, setStep] = useState(1);
  const [project, setProject] = useState('');
  const [env, setEnv] = useState('Development');
  const [region, setRegion] = useState('sa-east-1 (São Paulo)');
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
      <Header title="Provisionar — Amazon Web Services" subtitle="Self-Service IaC · Terraform + GitHub Actions" />
      <div className="px-8 py-6 space-y-6">

        {/* Steps */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-0">
            {steps.map((s, i) => (
              <div key={s.id} className="flex items-center flex-1">
                <button
                  onClick={() => !deploying && setStep(s.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm font-medium ${
                    step === s.id ? 'bg-yellow-500 text-white' :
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

        {step === 1 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <h3 className="font-semibold text-gray-900">Configurações do Projeto AWS</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Nome do Projeto *</label>
                <input value={project} onChange={(e) => setProject(e.target.value)}
                  placeholder="ex: plataforma-core" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-yellow-500 focus:outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Ambiente *</label>
                <select value={env} onChange={(e) => setEnv(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-yellow-500 focus:outline-none bg-white">
                  {envOptions.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">AWS Account ID</label>
                <input placeholder="123456789012" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-yellow-500 focus:outline-none font-mono" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Região</label>
                <select value={region} onChange={(e) => setRegion(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-yellow-500 focus:outline-none bg-white">
                  {regions.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Repositório GitHub</label>
                <input placeholder="org/repo-name" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-yellow-500 focus:outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Time Responsável</label>
                <input placeholder="ex: Time Platform" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-yellow-500 focus:outline-none" />
              </div>
            </div>
            <button onClick={() => setStep(2)} className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">
              Próximo →
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Selecione os Recursos AWS</h3>
              <div className="text-right">
                <p className="text-xs text-gray-500">Custo estimado</p>
                <p className="text-lg font-bold text-yellow-600">R$ {totalCost.toLocaleString()}/mês</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(Object.keys(resources) as Array<keyof Resources>).map((key) => (
                <label key={key} className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  resources[key] ? 'border-yellow-500 bg-yellow-50' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input type="checkbox" checked={resources[key]} onChange={() => toggleResource(key)} className="hidden" />
                  <div className={`w-5 h-5 rounded flex items-center justify-center ${resources[key] ? 'bg-yellow-500' : 'bg-gray-200'}`}>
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
              <button onClick={() => setStep(3)} className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">Próximo →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <h3 className="font-semibold text-gray-900">Configurações de Rede AWS</h3>
            <div className="grid grid-cols-2 gap-4">
              {[['CIDR da VPC', '10.1.0.0/16'], ['Subnet Pública AZ-A', '10.1.1.0/24'], ['Subnet Privada AZ-A', '10.1.2.0/24'], ['Subnet EKS AZ-A', '10.1.3.0/24'], ['Route 53 Hosted Zone', 'empresa.aws.internal'], ['Modo de Acesso', '']].map(([label, placeholder]) => (
                <div key={label}>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">{label}</label>
                  {label === 'Modo de Acesso' ? (
                    <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-yellow-500 focus:outline-none bg-white">
                      <option>Internet (CloudFront)</option><option>VPN Corporativa</option><option>Direct Connect</option>
                    </select>
                  ) : (
                    <input placeholder={placeholder} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-yellow-500 focus:outline-none font-mono" />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">← Voltar</button>
              <button onClick={() => setStep(4)} className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium">Próximo →</button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-5">
            <h3 className="font-semibold text-gray-900">Segurança AWS</h3>
            <div className="grid grid-cols-2 gap-4">
              {['OIDC Provider URL', 'IAM Role ARN (GitHub)', 'KMS Key ARN', 'Política SCP', 'Retenção CloudTrail (dias)', 'GuardDuty'].map((label) => (
                <div key={label}>
                  <label className="text-sm font-medium text-gray-700 block mb-1.5">{label}</label>
                  {['Política SCP', 'GuardDuty'].includes(label) ? (
                    <select className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-yellow-500 focus:outline-none bg-white">
                      {label === 'Política SCP' ? <><option>Baseline</option><option>Strict</option></> : <><option>Habilitado</option><option>Desabilitado</option></>}
                    </select>
                  ) : (
                    <input placeholder={label === 'Retenção CloudTrail (dias)' ? '365' : ''}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-yellow-500 focus:outline-none" />
                  )}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(3)} className="px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">← Voltar</button>
              <button onClick={simulateDeploy} className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2">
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
                <span className="text-gray-400 text-xs ml-2">terraform apply — AWS IDP Provisioner</span>
              </div>
              {logLines.map((line, i) => (
                <p key={i} className={`${line.startsWith('✅') ? 'text-green-400 font-bold' : 'text-gray-300'} text-xs`}>{line}</p>
              ))}
              {deploying && <div className="flex items-center gap-2 text-yellow-400 text-xs"><Loader2 size={12} className="animate-spin" /> Executando...</div>}
            </div>
            {done && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-5 flex items-center gap-4">
                <CheckCircle size={32} className="text-green-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-green-900">Infraestrutura AWS provisionada com sucesso!</p>
                  <p className="text-sm text-green-700 mt-1">Pipeline GitHub Actions configurada · ECR pronto · EKS ativo · Secrets Manager configurado</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
