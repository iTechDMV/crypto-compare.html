import mongoose, { Schema, Document } from 'mongoose';

export interface ITenant extends Document {
  mspId: string;
  clientId: string;
  name: string;
  domain: string;
  subdomain: string;
  whiteLabel: {
    logo: string;
    primaryColor: string;
    secondaryColor: string;
    emailSender: string;
    customDomain?: string;
  };
  subscription: {
    plan: 'starter' | 'professional' | 'enterprise';
    status: 'active' | 'suspended' | 'cancelled';
    startDate: Date;
    renewalDate: Date;
    billingCycle: 'monthly' | 'annual';
  };
  sla: {
    responseTime: number; // in minutes
    availability: number; // percentage
    enableSOCBackstop: boolean;
  };
  contacts: {
    primary: {
      name: string;
      email: string;
      phone: string;
    };
    technical: {
      name: string;
      email: string;
      phone: string;
    };
    billing: {
      name: string;
      email: string;
      phone: string;
    };
  };
  settings: {
    logRetentionDays: number;
    dataRegion: string;
    timezone: string;
    enableEmailNotifications: boolean;
    enableSlackIntegration: boolean;
    enableTeamsIntegration: boolean;
  };
  integrations: {
    psa: {
      provider: 'connectwise' | 'autotask' | 'datto' | null;
      enabled: boolean;
      config: any;
    };
    cloudProviders: {
      aws: { enabled: boolean; accountId?: string; roleArn?: string };
      azure: { enabled: boolean; tenantId?: string; subscriptionId?: string };
      gcp: { enabled: boolean; projectId?: string };
    };
    saasProviders: {
      office365: { enabled: boolean; tenantId?: string };
      googleWorkspace: { enabled: boolean; customerId?: string };
    };
  };
  usage: {
    endpoints: number;
    gbIngested: number;
    playbooksFired: number;
    apiCalls: number;
    lastCalculated: Date;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TenantSchema: Schema = new Schema(
  {
    mspId: { type: String, required: true, index: true },
    clientId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    domain: { type: String, required: true },
    subdomain: { type: String, required: true, unique: true },
    whiteLabel: {
      logo: { type: String, default: '' },
      primaryColor: { type: String, default: '#1a73e8' },
      secondaryColor: { type: String, default: '#34a853' },
      emailSender: { type: String, required: true },
      customDomain: { type: String },
    },
    subscription: {
      plan: {
        type: String,
        enum: ['starter', 'professional', 'enterprise'],
        default: 'professional',
      },
      status: {
        type: String,
        enum: ['active', 'suspended', 'cancelled'],
        default: 'active',
      },
      startDate: { type: Date, required: true },
      renewalDate: { type: Date, required: true },
      billingCycle: {
        type: String,
        enum: ['monthly', 'annual'],
        default: 'monthly',
      },
    },
    sla: {
      responseTime: { type: Number, default: 15 },
      availability: { type: Number, default: 99.9 },
      enableSOCBackstop: { type: Boolean, default: false },
    },
    contacts: {
      primary: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
      },
      technical: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
      },
      billing: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
      },
    },
    settings: {
      logRetentionDays: { type: Number, default: 90 },
      dataRegion: { type: String, default: 'us-east-1' },
      timezone: { type: String, default: 'America/New_York' },
      enableEmailNotifications: { type: Boolean, default: true },
      enableSlackIntegration: { type: Boolean, default: false },
      enableTeamsIntegration: { type: Boolean, default: false },
    },
    integrations: {
      psa: {
        provider: {
          type: String,
          enum: ['connectwise', 'autotask', 'datto', null],
          default: null,
        },
        enabled: { type: Boolean, default: false },
        config: { type: Schema.Types.Mixed },
      },
      cloudProviders: {
        aws: {
          enabled: { type: Boolean, default: false },
          accountId: { type: String },
          roleArn: { type: String },
        },
        azure: {
          enabled: { type: Boolean, default: false },
          tenantId: { type: String },
          subscriptionId: { type: String },
        },
        gcp: {
          enabled: { type: Boolean, default: false },
          projectId: { type: String },
        },
      },
      saasProviders: {
        office365: {
          enabled: { type: Boolean, default: false },
          tenantId: { type: String },
        },
        googleWorkspace: {
          enabled: { type: Boolean, default: false },
          customerId: { type: String },
        },
      },
    },
    usage: {
      endpoints: { type: Number, default: 0 },
      gbIngested: { type: Number, default: 0 },
      playbooksFired: { type: Number, default: 0 },
      apiCalls: { type: Number, default: 0 },
      lastCalculated: { type: Date, default: Date.now },
    },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
TenantSchema.index({ mspId: 1, clientId: 1 });
TenantSchema.index({ subdomain: 1 });
TenantSchema.index({ 'subscription.status': 1 });

export default mongoose.model<ITenant>('Tenant', TenantSchema);
