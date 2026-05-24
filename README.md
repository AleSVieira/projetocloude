# IDP Portal — Self-Service IaC

Portal de autoatendimento para provisionamento de infraestrutura (Azure, AWS, OCI) no modelo IDP (Internal Developer Platform).

---

## Pré-requisitos

| Requisito | Versão mínima |
|---|---|
| Windows | 10 (build 19041) ou Windows 11 |
| WSL2 | Ubuntu 22.04 ou 24.04 |
| Node.js | 20 LTS (instalado via NVM no WSL) |
| Git | qualquer versão recente |
| Navegador | Chrome, Edge ou Firefox |

---

## Passo a Passo

### 1. Habilitar WSL2 no Windows

Abra o **PowerShell como Administrador** e execute:

```powershell
wsl --install
```

Reinicie o computador quando solicitado. Após reiniciar, o Ubuntu será configurado automaticamente — defina usuário e senha quando pedido.

Verifique a instalação:

```powershell
wsl --list --verbose
```

Deve aparecer `Ubuntu-24.04` com `VERSION 2`.

---

### 2. Abrir o terminal WSL

No menu Iniciar, pesquise por **Ubuntu** e abra. Todos os próximos comandos são executados dentro do Ubuntu (WSL).

---

### 3. Instalar NVM e Node.js 20

```bash
# Instalar NVM
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# Recarregar o shell
source ~/.bashrc

# Instalar Node.js 20 LTS
nvm install 20

# Verificar
node -v   # deve mostrar v20.x.x
npm -v    # deve mostrar 10.x.x
```

---

### 4. Instalar Git e configurar identidade

```bash
sudo apt update && sudo apt install -y git

git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"
```

---

### 5. Gerar Personal Access Token no GitHub

1. Acesse: **github.com → Settings → Developer settings → Personal access tokens → Tokens (classic)**
2. Clique em **Generate new token (classic)**
3. Marque a permissão: `repo`
4. Copie o token gerado (ele só aparece uma vez)

---

### 6. Clonar o repositório

Escolha onde salvar o projeto. Exemplo: dentro de `e:\projetos` no Windows (acessível no WSL como `/mnt/e/projetos`):

```bash
# Opção A — salvar no home do WSL (mais simples)
cd ~
git clone https://SEU_TOKEN@github.com/AleSVieira/projetocloude.git

# Opção B — salvar em um disco Windows (ex: E:\projetos)
cd /mnt/e/projetos
git clone https://SEU_TOKEN@github.com/AleSVieira/projetocloude.git
```

Substitua `SEU_TOKEN` pelo token gerado no passo anterior.

---

### 7. Salvar credenciais para não repetir o token

```bash
git config --global credential.helper store

cd projetocloude   # ou o caminho onde clonou

printf 'protocol=https\nhost=github.com\nusername=AleSVieira\npassword=SEU_TOKEN\n' | git credential approve
```

---

### 8. Instalar dependências do frontend

```bash
cd /caminho/para/projetocloude/frontend

npm install
```

---

### 9. Subir o servidor de desenvolvimento

```bash
nohup npx vite --host 0.0.0.0 --port 3000 > /tmp/vite.log 2>&1 &

# Verificar se subiu corretamente
sleep 5 && cat /tmp/vite.log
```

Você deve ver a mensagem:
```
VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:3000/
  ➜  Network: http://172.x.x.x:3000/
```

---

### 10. Configurar port forwarding (Windows → WSL2)

O WSL2 roda em uma VM separada. É preciso redirecionar a porta para o Windows.

Abra o **PowerShell como Administrador** e execute:

```powershell
# Obter o IP atual do WSL2
$wslIp = (wsl -e bash -c "hostname -I | cut -d' ' -f1").Trim()
Write-Host "IP WSL2: $wslIp"

# Configurar redirecionamento de porta
netsh interface portproxy delete v4tov4 listenport=3000 listenaddress=127.0.0.1
netsh interface portproxy add v4tov4 listenport=3000 listenaddress=127.0.0.1 connectport=3000 connectaddress=$wslIp

# Confirmar configuração
netsh interface portproxy show v4tov4
```

---

### 11. Acessar o portal

Abra o navegador e acesse:

```
http://localhost:3000
```

O portal IDP estará disponível com:
- Dashboard com KPIs e status dos provedores
- Catálogo de serviços
- Wizards de provisionamento Azure / AWS / OCI
- Diagrama de arquitetura interativo

---

## Após reiniciar o computador

O IP do WSL2 muda a cada boot. Execute sempre no PowerShell (como Administrador):

```powershell
# Reiniciar o Vite (no terminal WSL)
# export NVM_DIR="$HOME/.nvm" && source "$NVM_DIR/nvm.sh"
# cd /caminho/para/projetocloude/frontend
# nohup npx vite --host 0.0.0.0 --port 3000 > /tmp/vite.log 2>&1 &

# Atualizar port forwarding (PowerShell Admin)
$wslIp = (wsl -e bash -c "hostname -I | cut -d' ' -f1").Trim()
netsh interface portproxy delete v4tov4 listenport=3000 listenaddress=127.0.0.1
netsh interface portproxy add v4tov4 listenport=3000 listenaddress=127.0.0.1 connectport=3000 connectaddress=$wslIp
```

---

## Opcional — Minikube (Kubernetes local)

```bash
# Instalar Docker no WSL (necessário para o driver docker do Minikube)
sudo apt update
sudo apt install -y docker.io
sudo usermod -aG docker $USER
newgrp docker

# Instalar Minikube
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
sudo install minikube-linux-amd64 /usr/local/bin/minikube

# Iniciar cluster
minikube start --driver=docker

# Verificar
minikube status
minikube kubectl -- get nodes
```

---

## Renovar o Personal Access Token

Quando o token expirar, gere um novo no GitHub e execute no WSL:

```bash
cd /caminho/para/projetocloude

git remote set-url origin https://NOVO_TOKEN@github.com/AleSVieira/projetocloude.git

printf 'protocol=https\nhost=github.com\nusername=AleSVieira\npassword=NOVO_TOKEN\n' | git credential approve
```

---

## Estrutura do Projeto

```
projetocloude/
├── README.md
├── CLAUDE.md                          # Histórico técnico e decisões
├── .github/
│   └── workflows/
│       ├── frontend-deploy.yml        # CI/CD → Azure Static Web App
│       └── backend-aks-deploy.yml     # CI/CD → ACR + AKS
└── frontend/                          # Aplicação React (Vite + Tailwind)
    └── src/
        ├── components/                # Layout, Sidebar, Header
        └── pages/                     # Dashboard, Catalog, Templates, Architecture
```
