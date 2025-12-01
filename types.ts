

export interface OKRProgressRecord {
  id: string;
  targetId: string;
  targetType: 2 | 3; // 2=Objective, 3=KR
  content: string; // Plain text representation of Feishu rich text
  percent: number;
  status: 0 | 1 | 2; // 0=normal, 1=risk, 2=delayed
  timestamp: number;
  author: {
    name: string;
    avatar: string;
  };
}

export interface KeyResult {
  id: string;
  feishuId?: string; // ID from Feishu API
  content: string;
  metric: string;
  currentValue: number; // mapped to 'current'
  targetValue: number; // mapped to 'target'
  startValue: number; // mapped to 'start'
  unit: string;
  weight: number;
  confidence: number; // 0-100 in Feishu typically
  progressRate: number; // 0-100
  progressRecords?: OKRProgressRecord[]; // History of updates
}

export interface Objective {
  id: string;
  feishuId?: string; // ID from Feishu API
  periodId?: string; // Link to OKRPeriod
  content: string;
  progressRate: number; // 0-100
  score: number; // 0-100
  krs: KeyResult[];
  cycle: string;
  year: string;
  progressRecords?: OKRProgressRecord[]; // History of updates
}

export interface OKRPeriod {
  id: string;
  zh_name: string;
  en_name: string;
  status: number; // 0: Normal, 1: Invalid
  period_start_time: string;
  period_end_time: string;
}

export interface OKRContext {
  role: string;
  department: string;
  focusArea: string;
}

export interface UserSettings {
  userName: string;
  userAvatar: string;
  feishuAppId?: string;
  feishuAccessToken: string;
  feishuUserId: string;
  isVerified?: boolean;
  verifyUid?: string;
  identityName?: string;
}

export type AppView = 'dashboard' | 'create' | 'review' | 'settings';

export interface AIReviewResult {
  score: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

// Feishu Identity API Types
export interface IdentityVerificationPayload {
  identity_name: string;
  identity_code: string;
  mobile?: string;
}

export interface IdentityVerificationResponse {
  code: number;
  msg: string;
  data: {
    verify_uid: string;
  };
  verify_uid?: string; // sometimes at root in flattened simulations
}

// Feishu Auth API Types
export interface TenantAccessTokenResponse {
  code: number;
  msg: string;
  tenant_access_token: string;
  expire: number;
}

// Feishu Contact API Types
export interface BatchGetIdResponse {
  code: number;
  msg: string;
  data: {
    mobile_users: {
      [mobile: string]: {
        open_id: string;
        user_id: string;
      }[]
    }
  }
}

// Feishu Authen API Types (user_info)
export interface FeishuUserInfo {
  name: string;
  en_name: string;
  avatar_url: string;
  avatar_thumb: string;
  avatar_middle: string;
  avatar_big: string;
  open_id: string;
  union_id: string;
  email?: string;
  enterprise_email?: string;
  user_id?: string;
  mobile?: string;
  tenant_key?: string;
}

export interface FeishuUserInfoResponse {
  code: number;
  msg: string;
  data: FeishuUserInfo;
}
