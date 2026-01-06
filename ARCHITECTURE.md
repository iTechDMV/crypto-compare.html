# ThreatSignal MSP Platform Architecture

## System Overview

The ThreatSignal MSP Platform is designed as a cloud-native, multi-tenant security operations platform for Managed Service Providers (MSPs).

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Load Balancer / CDN                      │
└─────────────────────┬───────────────────────────────────────┘
                      │
┌─────────────────────┴───────────────────────────────────────┐
│                    API Gateway Layer                         │
│  - Rate Limiting                                            │
│  - Authentication/Authorization                             │
│  - Request Routing                                          │
└─────────────────────┬───────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
┌───────▼─────┐ ┌────▼────┐ ┌──────▼──────┐
│  Frontend   │ │   API   │ │  WebSocket  │
│   (React)   │ │ Service │ │   Service   │
└─────────────┘ └────┬────┘ └──────┬──────┘
                     │              │
        ┌────────────┼──────────────┼────────────┐
        │            │              │            │
┌───────▼─────┐ ┌───▼──────┐ ┌────▼─────┐ ┌────▼────┐
│  MongoDB    │ │PostgreSQL│ │  Redis   │ │  Queue  │
│  (Logs &    │ │ (Tenants │ │ (Cache)  │ │ (Jobs)  │
│  Analytics) │ │ & Users) │ │          │ │         │
└─────────────┘ └──────────┘ └──────────┘ └─────────┘
```

## Core Components

### 1. API Service Layer

**Technologies:** Node.js, TypeScript, Express

**Responsibilities:**
- RESTful API endpoints
- Authentication and authorization
- Multi-tenant request routing
- Rate limiting and security
- OpenAPI documentation

**Key Modules:**
- Authentication & Authorization
- Tenant Management
- Billing & Usage Tracking
- Compliance Reporting
- Playbook Execution
- SOC Integration
- Telemetry Ingestion

### 2. Data Layer

#### MongoDB (Document Store)
**Use Cases:**
- Log storage and indexing
- Event streams
- Analytics data
- Time-series metrics
- Audit trails

**Collections:**
- `logs` - Ingested log data
- `events` - Security events
- `metrics` - Performance metrics
- `alerts` - Security alerts

#### PostgreSQL (Relational DB)
**Use Cases:**
- Tenant configuration
- User management
- Billing records
- Subscription data
- RBAC permissions

**Tables:**
- `tenants` - Multi-tenant configurations
- `users` - User accounts and roles
- `invoices` - Billing records
- `usage_metrics` - Aggregated usage
- `playbooks` - Automation scripts

#### Redis (Cache & Queue)
**Use Cases:**
- Session management
- API response caching
- Job queues (via Bull)
- Real-time data
- Rate limiting

### 3. Background Job Processing

**Technologies:** Bull, Redis

**Job Types:**
- **Billing Jobs**
  - Usage calculation (hourly)
  - Invoice generation (monthly)
  - PSA synchronization (hourly)

- **Report Jobs**
  - Compliance reports
  - Executive summaries
  - MITRE heatmaps

- **Telemetry Jobs**
  - Log ingestion
  - Metric aggregation
  - Data normalization

- **Playbook Jobs**
  - Customer onboarding
  - Monthly hygiene
  - Security automation

- **SOC Jobs**
  - Incident escalation
  - On-call notifications

## Multi-Tenant Isolation

### Data Isolation Strategy

1. **Database Level**
   - Tenant ID in every document/row
   - Indexed for performance
   - Query-level filtering

2. **Application Level**
   - Middleware validates tenant access
   - JWT tokens include tenant context
   - API endpoints enforce isolation

3. **Role-Based Access Control**
   ```
   MSP Roles:
   - msp-admin    → All tenants, full access
   - msp-tech     → All tenants, technical operations
   - msp-sales    → All tenants, read-only
   
   Client Roles:
   - client-admin → Own tenant, full access
   - client-read  → Own tenant, read-only
   ```

## White-Label Architecture

### Customization Layers

1. **Branding**
   - Logo (stored in S3)
   - Primary/secondary colors
   - Custom domain mapping

2. **Email**
   - Custom sender address
   - Branded templates
   - SMTP configuration

3. **Portal**
   - Subdomain routing: `<msp>.threatsignal.com/<client>`
   - Custom domain support
   - Themed UI components

## Integration Architecture

### PSA Integration (ConnectWise, Autotask, Datto)

```
Billing System → Queue → PSA Connector → API → PSA Platform
                  ↓
            Retry Logic
                  ↓
          Success/Failure Log
```

### Cloud Provider Integration (AWS, Azure, GCP)

```
OAuth Flow → Token Storage → API Client → Cloud Resources
                                  ↓
                          Telemetry Ingestion
```

### SaaS Integration (O365, Google Workspace)

```
OAuth 2.0 → Refresh Tokens → API Access → Audit Logs
                                            ↓
                                    Unified Search
```

## Compliance Architecture

### Log Retention

```
Ingest → Real-time Index → Hot Storage (30 days)
                                 ↓
                         Warm Storage (60 days)
                                 ↓
                     Cold Storage / Glacier (90+ days)
```

### Report Generation

```
Data Query → Compliance Mapper → Template Engine → PDF/DOCX/PPT
                                        ↓
                                  S3 Storage
                                        ↓
                                 Download Link
```

### MITRE ATT&CK Mapping

```
Security Events → Technique Detection → Heatmap Generation
                                              ↓
                                     PowerPoint Export
```

## Scalability Considerations

### Horizontal Scaling

- **API Services**: Stateless, can scale infinitely
- **Background Workers**: Multiple instances process queue jobs
- **Database**: MongoDB sharding, PostgreSQL read replicas
- **Cache**: Redis cluster with sentinel

### Performance Optimization

1. **Caching Strategy**
   - API responses (5 minutes)
   - User sessions (30 minutes)
   - Tenant configs (1 hour)
   - Static assets (CDN)

2. **Database Optimization**
   - Indexed queries
   - Connection pooling
   - Query result caching
   - Materialized views

3. **Async Processing**
   - Long-running tasks → Queue
   - Real-time updates → WebSocket
   - Batch operations → Scheduled jobs

## Security Architecture

### Authentication Flow

```
Login → JWT Token → API Request → Validate Token → Check Permissions
                                        ↓
                                  Access Granted/Denied
```

### Data Encryption

- **In Transit**: TLS 1.3
- **At Rest**: Database encryption
- **Secrets**: Environment variables, AWS Secrets Manager

### Rate Limiting

- Per IP: 100 requests / 15 minutes
- Per User: 1000 requests / hour
- Per Tenant: 10,000 requests / hour

## Monitoring & Observability

### Logging
- Structured JSON logs (Pino)
- Log levels: ERROR, WARN, INFO, DEBUG
- Correlation IDs for tracing

### Metrics
- Response times
- Error rates
- Queue lengths
- Database connections
- Cache hit rates

### Alerting
- Failed jobs
- High error rates
- Resource exhaustion
- Security incidents

## Disaster Recovery

### Backup Strategy

- **MongoDB**: Daily full backup, hourly incrementals
- **PostgreSQL**: Continuous archiving (WAL)
- **Redis**: RDB snapshots every 6 hours

### Recovery Plan

- RPO (Recovery Point Objective): 1 hour
- RTO (Recovery Time Objective): 4 hours

## Deployment Architecture

### CI/CD Pipeline

```
Code Push → Tests → Build → Docker Image → Registry
                                              ↓
                                    Kubernetes Deploy
                                              ↓
                                    Health Checks
                                              ↓
                                    Traffic Switch
```

### Infrastructure as Code

- Terraform for cloud resources
- Kubernetes manifests for orchestration
- Helm charts for application deployment

## Future Enhancements

1. **Machine Learning**
   - Anomaly detection
   - Predictive analytics
   - Auto-remediation

2. **Advanced Analytics**
   - Custom dashboards
   - Business intelligence
   - Trend analysis

3. **Global Distribution**
   - Multi-region deployment
   - Data residency compliance
   - Geo-redundancy

4. **Enhanced Automation**
   - Self-healing systems
   - Auto-scaling policies
   - Smart incident routing
