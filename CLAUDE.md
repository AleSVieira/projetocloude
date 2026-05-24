# projetocloude — CLAUDE.md

Histórico de decisões, arquitetura e comandos do projeto IDP Portal.

---

## Visão Geral

Portal de autoatendimento IaC (Infrastructure as Code) no modelo IDP (Internal Developer Platform), inspirado no Backstage.
Permite provisionamento simulado de infraestrutura em **Azure**, **AWS** e **OCI** via interface web profissional.

---

## Ambiente

| Componente | Versão |
|---|---|
| OS | Windows 11 Pro 10.0.26200 |
| WSL | WSL2 — Ubuntu 24.04 |
| Node.js | v20.20.2 (via NVM) |
| Minikube | v1.38.1 (driver Docker) |
| Kubernetes | v1.35.1 |
| Docker (WSL) | v29.3.0 |
| Git | configurado com PAT GitHub (HTTPS) |

---

## Repositório GitHub

- **URL:** `https://github.com/AleSVieira/projetocloude.git`
- **Autenticação:** HTTPS com Personal Access Token (PAT)
- **Credential helper:** `git credential store` configurado no WSL

---

## Arquitetura IDP

### Fluxo completo

```
PING Identity (SSO/SAML/OIDC)
        │
        ├── EXTRANET ──── F5 BIG-IP (Mascaramento RCB)
        │                       │
        │               Azure Front Door (CDN + WAF)
        │                       │
        └── INTRANET ───────────┘
                        │
              Azure Static Web App (Frontend React)
                        │
              Application Gateway Corporativo (L7 + WAF)
                        │
              Azure API Management (OpenAPI / Swagger)
                        │
                Azure Ingress (NGINX)
                        │
                  Azure AKS (Kubernetes)
                  /         |         \
        Azure ACR    Azure Storage    Azure Key Vault
                        │
              ┌─────────┴─────────┐
         Azure SQL DB        Azure Cosmos DB
         (SQL / ACID)        (NoSQL / <10ms)
```

### Modos de acesso

- **Intranet:** PING → App Gateway → API Mgmt → Ingress → AKS
- **Extranet:** F5 (RCB) → Front Door → App Gateway → API Mgmt → Ingress → AKS

---

## Estrutura do Projeto

```
projetocloude/
├── CLAUDE.md
├── .github/
│   └── workflows/
│       ├── frontend-deploy.yml       # Deploy Azure Static Web App
│       └── backend-aks-deploy.yml    # Build → ACR → AKS rolling deploy
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts
    ├── tsconfig.json
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── App.tsx
        ├── main.tsx
        ├── index.css
        ├── components/
        │   ├── Layout.tsx
        │   ├── Sidebar.tsx
        │   └── Header.tsx
        └── pages/
            ├── Dashboard.tsx        # KPIs, deployments, status provedores
            ├── Catalog.tsx          # Catálogo com filtros por provider/categoria
            ├── TemplateAzure.tsx    # Wizard 5 steps — provisionamento Azure
            ├── TemplateAWS.tsx      # Wizard 5 steps — provisionamento AWS
            ├── TemplateOCI.tsx      # Wizard 5 steps — provisionamento OCI
            └── Architecture.tsx    # Diagrama interativo Intranet/Extranet/Full
```

---

## Stack Frontend

| Tecnologia | Uso |
|---|---|
| React 18 + TypeScript | Framework UI |
| Vite 5 | Build tool / dev server |
| Tailwind CSS 3 | Estilização |
| React Router v6 | Navegação SPA |
| Lucide React | Ícones |

---

## GitHub Actions — CI/CD

### Frontend (`frontend-deploy.yml`)
- Trigger: push em `main` com mudanças em `frontend/**`
- Build: `npm ci && npm run build`
- Deploy: `Azure/static-web-apps-deploy@v1`
- Secret necessário: `AZURE_STATIC_WEB_APPS_API_TOKEN`

### Backend (`backend-aks-deploy.yml`)
- Trigger: push em `main` com mudanças em `backend/**` ou `workflow_dispatch`
- Jobs: `build-and-push` → `deploy-to-aks`
- Build: Docker image → push para ACR
- Deploy: `kubectl set image` + `rollout status`
- Secrets necessários: `AZURE_CREDENTIALS`
- Vars necessárias: `ACR_NAME`, `AKS_CLUSTER`, `AKS_RESOURCE_GROUP`

---

## Comandos Úteis

### Subir o frontend localmente (WSL)

```bash
# Carregar NVM
export NVM_DIR="$HOME/.nvm" && source "$NVM_DIR/nvm.sh"

# Subir Vite
cd /mnt/e/diratual/projetocloude/frontend
nohup npx vite --host 0.0.0.0 --port 3000 > /tmp/vite.log 2>&1 &
cat /tmp/vite.log
```

### Configurar port forwarding Windows → WSL2 (como Administrador)

```powershell
$wslIp = (wsl -e bash -c "hostname -I | cut -d' ' -f1").Trim()
netsh interface portproxy delete v4tov4 listenport=3000 listenaddress=127.0.0.1
netsh interface portproxy add v4tov4 listenport=3000 listenaddress=127.0.0.1 connectport=3000 connectaddress=$wslIp
```

> O IP do WSL2 muda a cada reboot — sempre reexecutar este script ao reiniciar.

### Minikube

```bash
# Verificar status
minikube status

# Iniciar cluster
minikube start --driver=docker

# Usar kubectl correto
minikube kubectl -- get pods -A

# Verificar pod específico
minikube kubectl -- get pods -A | grep simulado-historia
```

### Git

```bash
# Atualizar token PAT (após renovação no GitHub)
git -C /mnt/e/diratual/projetocloude remote set-url origin https://SEU_TOKEN@github.com/AleSVieira/projetocloude.git
printf 'protocol=https\nhost=github.com\nusername=AleSVieira\npassword=SEU_TOKEN\n' | git credential approve
```

---

## Pods Kubernetes Conhecidos

| Pod | Namespace | Status |
|---|---|---|
| `simulado-historia-9d869bd4f-5xlxc` | default | Running |

---

## Histórico de Sessão

### 2026-05-23

1. **Minikube** — verificado status, cluster iniciado (`minikube start --driver=docker`)
2. **Pod `simulado-historia`** — confirmado Running (1 restart há 27h)
3. **GitHub** — repositório `AleSVieira/projetocloude` clonado via HTTPS + PAT configurado no credential store
4. **IDP Portal** — criado do zero: 20 arquivos, 1.717 linhas, push para `main`
5. **Frontend** — Node.js 20 instalado via NVM, Vite subido, port forwarding WSL2→Windows configurado via `netsh`
