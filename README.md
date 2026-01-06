# ThreatSignal MSP Platform

**The Ultimate Managed Security Platform for MSPs**

A comprehensive, multi-tenant security operations platform designed specifically for Managed Service Providers (MSPs). ThreatSignal provides a single pane of glass to manage infinite customer workspaces with complete data and RBAC isolation.

---

## 🚀 Key Features

### 1️⃣ Multi-Tenant Control Plane
- **Single pane → infinite customer workspaces** with complete data & RBAC isolation
- **Custom dashboard URLs**: `https://<msp>.threatsignal.com/<client>`
- **White-label ready** with custom logos, colors, and branding
- **Role templates**: Client-Read, Client-Admin, MSP-Tech, MSP-Sales, etc.

### 2️⃣ Automated Billing & Usage Meter
- Real-time usage tracking: endpoints, GB ingested, playbooks fired
- **ConnectWise / Autotask API integration** (hourly sync)
- Auto-generate **PDF executive summaries** for QBRs
- Complete billing transparency per client

### 3️⃣ White-Label Client Portal
- Fully customizable: your logo, colors, email sender
- **Slack/Teams bi-directional ticket sync**
- **React Native mobile app** for on-call techs
- Client-specific dashboards and reporting

### 4️⃣ Compliance-as-Code Reports
- **One-click exports**: HIPAA, PCI-DSS, SOC 2, GDPR mapping
- **28-day log retention** rule-set (Terraform-ready)
- Automatic **S3 Glacier lifecycle** management
- **MITRE ATT&CK heat-map** per customer (PowerPoint export)

### 5️⃣ MSP Playbook Marketplace
- **Pre-built playbooks**:
  - "New Customer On-Board": Install sensor → baseline → golden-image policy → 24×7 detect
  - "Monthly Hygiene": Delete stale users, rotate keys, patch CVEs, email summary
- **Revenue model**: $49/playbook or $199/mo all-access
- Community marketplace for custom playbooks

### 6️⃣ True 24×7 SOC Back-stop
- **SLA-based escalation**: Respond < 15 min or auto-page outsourced SOC
- **5-minute bridge** opened automatically
- Incident commander assignment
- Real-time client executive updates

### 7️⃣ Integrated SaaS / Cloud Telemetry
- **Two-click OAuth** for O365, Google Workspace, AWS, Azure
- **Unified log normalization** → single search syntax
- Seamless on-prem + cloud visibility

### 8️⃣ Margin-Boosting Features

| Feature | How it saves MSP money |
|---------|----------------------|
| **Agent-less option** | No endpoint software fights = fewer support tickets |
| **Bandwidth saver** | Edge-filter before upload → 60% less egress cost |
| **Policy inheritance** | Change once → propagate to all tenants |

### 9️⃣ Sales Enablement Kit
- **Auto-filling one-pager PDF** (case study + ROI calc)
- **ROI calculator URL**: Input employee count → outputs savings → converts to order form
- Downloadable sales materials

### 🔟 API-First Everything
- **100% OpenAPI spec** → custom widget development
- **Webhook streams** → push to any PSA/RMM (ConnectWise, Datto, Kaseya)
- **Terraform provider** → version-control entire detection stack per client

---

## 🏗️ Architecture

### Backend Stack
- **Runtime**: Node.js 20 + TypeScript
- **Framework**: Express.js with Helmet security
- **Database**: PostgreSQL 16 with Prisma ORM
- **Cache**: Redis 7
- **Authentication**: JWT with session management
- **Logging**: Winston with rotation

### Frontend Stack
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **Styling**: TailwindCSS 3
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **Tables**: TanStack Table
- **Charts**: Recharts

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Web Server**: Nginx (for frontend)
- **Deployment**: Production-ready Dockerfiles
- **Monitoring**: Health checks on all services

---

## 🚦 Getting Started

### Prerequisites
- Docker & Docker Compose installed
- Node.js 20+ (for local development)
- PostgreSQL 16+ (if running without Docker)

### Quick Start with Docker

1. **Clone the repository**
   ```bash
   git clone https://github.com/iTechDMV/crypto-compare.html.git
   cd crypto-compare.html
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Run database migrations**
   ```bash
   docker-compose exec backend npx prisma migrate deploy
   ```

5. **Access the platform**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000
   - API Health: http://localhost:3000/health

### Local Development Setup

#### Backend
```bash
cd backend
npm install
cp ../.env.example .env
npx prisma generate
npx prisma migrate dev
npm run dev
```

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 📁 Project Structure

```
threatsignal-msp/
├── backend/
│   ├── src/
│   │   ├── routes/          # API endpoints
│   │   ├── middleware/      # Auth, logging, error handling
│   │   ├── lib/             # Prisma, logger, utilities
│   │   └── server.ts        # Express app entry point
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── store/           # Zustand state management
│   │   ├── lib/             # API client, utilities
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.ts
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🔐 Authentication & Authorization

### User Roles
- **SUPER_ADMIN**: Platform super admin
- **MSP_ADMIN**: MSP owner/admin (full MSP access)
- **MSP_TECH**: MSP technician (technical operations)
- **MSP_SALES**: MSP sales team (read-only + billing)
- **MSP_VIEWER**: MSP read-only access
- **CLIENT_ADMIN**: Client administrator
- **CLIENT_USER**: Client standard user
- **CLIENT_READ**: Client read-only access

### API Authentication
All API endpoints (except `/api/auth/*`) require JWT authentication:

```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:3000/api/clients
```

---

## 📊 Database Schema

### Core Entities
- **MSP**: Top-level tenant organizations
- **Client**: Sub-tenants under MSPs
- **User**: Multi-role user system with RBAC
- **Endpoint**: Monitored devices/servers
- **Alert**: Threat detections
- **Incident**: Escalated security incidents
- **Policy**: Security policies per client
- **ComplianceReport**: Compliance framework reports
- **BillingRecord**: Usage tracking & billing
- **Playbook**: Automation playbooks
- **DashboardWidget**: Customizable dashboards

See [`backend/prisma/schema.prisma`](backend/prisma/schema.prisma) for complete schema.

---

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/logout` - User logout

### MSP Management
- `GET /api/msp` - List all MSPs
- `GET /api/msp/:id` - Get MSP details
- `POST /api/msp` - Create MSP
- `PATCH /api/msp/:id` - Update MSP
- `DELETE /api/msp/:id` - Delete MSP
- `GET /api/msp/:id/stats` - MSP statistics

### Client Management
- `GET /api/clients` - List clients
- `GET /api/clients/:id` - Get client details
- `POST /api/clients` - Create client
- `PATCH /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client

### Alerts & Incidents
- `GET /api/alerts` - List alerts
- `GET /api/incidents` - List incidents
- `PATCH /api/incidents/:id/escalate` - Escalate to SOC

### Compliance
- `GET /api/compliance` - List compliance reports
- `POST /api/compliance/generate` - Generate new report
- `GET /api/compliance/:id/download` - Download PDF

### Billing
- `GET /api/billing` - Billing records
- `GET /api/billing/usage` - Usage metrics
- `POST /api/billing/sync-psa` - Sync to PSA

### Playbooks
- `GET /api/playbooks` - Playbook marketplace
- `POST /api/playbooks/:id/execute` - Execute playbook
- `GET /api/playbooks/:id/executions` - Execution history

---

## 🎨 White-Label Configuration

### MSP Branding
Update MSP branding through the API or database:

```json
{
  "name": "Acme Security",
  "domain": "acme",
  "logoUrl": "https://cdn.acme.com/logo.png",
  "primaryColor": "#1e40af",
  "secondaryColor": "#3b82f6",
  "emailSender": "security@acme.com"
}
```

### Client URLs
Each client gets a custom URL:
- `https://acme.threatsignal.com/client1`
- `https://acme.threatsignal.com/client2`

---

## 📈 Roadmap

### Phase 1 (Current - Foundation) ✅
- [x] Multi-tenant architecture
- [x] Authentication & RBAC
- [x] Core API endpoints
- [x] Frontend foundation
- [x] Docker deployment

### Phase 2 (Q1 2026)
- [ ] Endpoint agent deployment
- [ ] Real-time alert processing
- [ ] Compliance report generation
- [ ] Billing automation
- [ ] ConnectWise/Autotask integration

### Phase 3 (Q2 2026)
- [ ] Playbook marketplace launch
- [ ] Mobile app (React Native)
- [ ] Slack/Teams integration
- [ ] MITRE ATT&CK heat-maps
- [ ] SOC backstop implementation

### Phase 4 (Q3 2026)
- [ ] SaaS telemetry (O365, Google, AWS, Azure)
- [ ] Terraform provider
- [ ] Advanced analytics & ML
- [ ] Automated threat hunting
- [ ] API rate limiting & quotas

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

---

## 📝 Environment Variables

See [`.env.example`](.env.example) for all configuration options:

- **Database**: `DATABASE_URL`
- **Redis**: `REDIS_URL`
- **JWT**: `JWT_SECRET`, `JWT_EXPIRES_IN`
- **External APIs**: ConnectWise, Autotask, AWS, OAuth providers

---

## 🤝 Contributing

This project is in active development. Contributions are welcome!

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

---

## 📄 License

This project is licensed under the Creative Commons Zero v1.0 Universal License. See [LICENSE](LICENSE) for details.

---

## 💬 Support

For support and questions:
- **GitHub Issues**: [Create an issue](https://github.com/iTechDMV/crypto-compare.html/issues)
- **Documentation**: See this README and inline code comments

---

## 🎯 Built For MSPs, By Security Experts

ThreatSignal MSP is designed to help Managed Service Providers:
- **Reduce operational overhead** with automation
- **Scale security services** across hundreds of clients
- **Increase margins** with agent-less options and policy inheritance
- **Improve client satisfaction** with transparent reporting
- **Generate new revenue** through playbook marketplace

---

**Made with ❤️ for the MSP community**
