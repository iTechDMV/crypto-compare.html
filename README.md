# ThreatSignal MSP Platform

Enterprise-grade Multi-Tenant Security Operations Platform designed for Managed Service Providers (MSPs).

## 🚀 Overview

ThreatSignal MSP Platform transforms threat detection into the ultimate MSP tool with comprehensive multi-tenant management, automated billing, white-label capabilities, compliance reporting, and 24/7 SOC integration.

## ✨ Key Features

### 1️⃣ Multi-Tenant Control Plane
- **Single pane of glass** for infinite customer workspaces
- Complete data and RBAC isolation per tenant
- Customer-specific dashboard URLs: `https://<msp>.threatsignal/<client>`
- White-label ready out of the box
- Role templates: Client-Read, Client-Admin, MSP-Tech, MSP-Sales

### 2️⃣ Automated Billing & Usage Meter
- Real-time tracking: endpoints, GB ingested, playbooks fired
- Hourly sync to ConnectWise / Autotask / Datto APIs
- Auto-generated PDF executive summaries with compliance tick-boxes
- Ready for client QBR presentations

### 3️⃣ White-Label Client Portal
- Custom logo, colors, and email sender
- Bi-directional Slack/Teams ticket sync
- Mobile app ready (React-Native shell for on-call techs)
- Custom domain support

### 4️⃣ Compliance-as-Code Reports
- One-click exports: HIPAA, PCI-DSS, SOC 2, GDPR
- 28-day log retention rule-sets via Terraform
- Automatic S3 Glacier lifecycle management
- MITRE ATT&CK heat-map per customer
- PowerPoint export capability

### 5️⃣ MSP Playbook Marketplace
**Pre-built Playbooks:**
- **New Customer Onboard**: Install sensor → baseline network → create golden-image policy → enable 24×7 detect
- **Monthly Hygiene**: Delete stale users, rotate keys, patch critical CVEs, email summary

**Revenue Model:**
- Premium packs: $49/playbook
- All-access subscription: $199/mo

### 6️⃣ True 24×7 SOC Back-stop
- Configurable SLA: "Respond < 15 min"
- Auto-page outsourced SOC if on-call tech doesn't acknowledge
- 5-minute incident bridge with assigned commander
- Automatic client executive updates

### 7️⃣ Integrated SaaS / Cloud Telemetry
- Two-click OAuth for O365, Google Workspace, AWS, Azure
- Unified log normalization
- Single search syntax across on-prem + cloud

### 8️⃣ Margin-Boosting Features

| Feature | How it saves MSP money |
|---------|----------------------|
| Agent-less option | No endpoint software fights = fewer support tickets |
| Bandwidth saver | Edge-filter before upload → 60% less egress cost |
| Policy inheritance | Change once → propagate to all tenants; no drift |

### 9️⃣ Sales Enablement Kit
- Auto-generated one-pager PDF (case study + ROI calc)
- Client logo auto-fill via query parameter
- Interactive ROI calculator with employee count input
- Direct conversion to order form

### 🔟 API-First Everything
- 100% OpenAPI specification
- Custom widget development support
- Webhook streams to any PSA/RMM (ConnectWise, Datto, Kaseya)
- Terraform provider for version-controlled detection stack

## 🏗️ Architecture

### Technology Stack

**Backend:**
- Node.js + TypeScript + Express
- MongoDB (logs, events, analytics)
- PostgreSQL (tenants, users, billing)
- Redis (caching, job queues)
- Bull (job processing)

**Infrastructure:**
- Docker & Docker Compose
- Kubernetes ready
- AWS S3 (storage)
- AWS SES (email)

**Security:**
- JWT authentication
- Role-based access control (RBAC)
- Multi-tenant data isolation
- Rate limiting
- Helmet security headers

## 🚦 Getting Started

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- MongoDB 7.0+
- PostgreSQL 16+
- Redis 7+

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/iTechDMV/crypto-compare.html.git
cd crypto-compare.html
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Start infrastructure with Docker**
```bash
docker-compose up -d
```

5. **Run database migrations**
```bash
npm run migrate
```

6. **Start development server**
```bash
npm run dev
```

The API will be available at `http://localhost:3000`
API Documentation: `http://localhost:3000/api-docs`

## 📚 API Documentation

### Authentication
```bash
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

### Tenants
```bash
GET    /api/tenants
POST   /api/tenants
GET    /api/tenants/:id
PUT    /api/tenants/:id
PUT    /api/tenants/:id/white-label
GET    /api/tenants/:id/usage
```

### Billing
```bash
GET    /api/billing/usage/:tenantId
POST   /api/billing/calculate/:tenantId
GET    /api/billing/invoices/:tenantId
POST   /api/billing/sync-psa
```

### Compliance
```bash
GET    /api/compliance/reports/:tenantId
POST   /api/compliance/generate
GET    /api/compliance/mitre-heatmap/:tenantId
POST   /api/compliance/export
```

### Playbooks
```bash
GET    /api/playbooks
GET    /api/playbooks/:id
POST   /api/playbooks
POST   /api/playbooks/:id/execute
GET    /api/playbooks/marketplace/browse
POST   /api/playbooks/marketplace/purchase
```

### SOC Operations
```bash
GET    /api/soc/incidents/:tenantId
POST   /api/soc/incidents/:id/escalate
GET    /api/soc/on-call/status
POST   /api/soc/bridge/create
```

### Telemetry
```bash
POST   /api/telemetry/ingest
GET    /api/telemetry/logs/:tenantId
GET    /api/telemetry/metrics/:tenantId
POST   /api/telemetry/search
```

### Integrations
```bash
POST   /api/integrations/psa/connect
POST   /api/integrations/cloud/oauth
POST   /api/integrations/saas/connect
GET    /api/integrations/:tenantId/list
```

## 🔐 Role-Based Access Control

### MSP Roles
- **msp-admin**: Full platform access, all tenants
- **msp-tech**: Technical operations, all tenants
- **msp-sales**: View-only access, all tenants

### Client Roles
- **client-admin**: Full access to their tenant
- **client-read**: Read-only access to their tenant

## 📦 Deployment

### Production Deployment

1. **Build the application**
```bash
npm run build
```

2. **Set production environment**
```bash
export NODE_ENV=production
```

3. **Start production server**
```bash
npm start
```

### Docker Deployment
```bash
docker build -t threatsignal-msp .
docker run -p 3000:3000 --env-file .env threatsignal-msp
```

### Kubernetes Deployment
```bash
kubectl apply -f k8s/
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run linting
npm run lint

# Format code
npm run format
```

## 📊 Monitoring & Observability

- Structured logging with Pino
- Real-time metrics via WebSocket
- Health check endpoint: `GET /health`
- Job queue monitoring via Bull Dashboard

## 🔧 Configuration

### Environment Variables

See [`.env.example`](.env.example) for all available configuration options.

Key configurations:
- Database connections
- JWT secrets
- AWS credentials
- PSA integrations
- OAuth providers
- Feature flags

## 📈 Scheduled Jobs

- **Hourly**: Billing sync to PSA
- **Hourly**: Usage calculation
- **Daily**: Hygiene playbooks
- **Daily**: Log retention cleanup
- **Monthly**: Compliance reports

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- Documentation: [https://docs.threatsignal.com](https://docs.threatsignal.com)
- Issues: [GitHub Issues](https://github.com/iTechDMV/crypto-compare.html/issues)
- Email: support@threatsignal.com

## 🗺️ Roadmap

- [ ] Machine learning-based threat detection
- [ ] Advanced reporting dashboard
- [ ] Mobile application (iOS/Android)
- [ ] Additional PSA integrations
- [ ] Enhanced automation playbooks
- [ ] Multi-region deployment support

---

Built with ❤️ for MSPs by the ThreatSignal Team
