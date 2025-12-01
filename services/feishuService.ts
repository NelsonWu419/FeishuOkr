

import { Objective, KeyResult, IdentityVerificationPayload, IdentityVerificationResponse, TenantAccessTokenResponse, BatchGetIdResponse, FeishuUserInfoResponse, UserSettings, OKRProgressRecord, OKRPeriod } from '../types';
import { MOCK_FEISHU_DATA, MOCK_USER_INFO } from '../constants';

// NOTE: In a real production environment with a backend proxy, these endpoints would be valid.
// Direct browser calls to open.feishu.cn often fail due to CORS.
// This service simulates the behavior if calls fail.

const BASE_URL = "https://open.feishu.cn/open-apis";

/**
 * Get Tenant Access Token
 * Doc: https://open.feishu.cn/document/server-docs/authentication-management/access-token/tenant_access_token
 */
export const getTenantAccessToken = async (appId: string, appSecret: string): Promise<TenantAccessTokenResponse> => {
  const url = `${BASE_URL}/auth/v3/tenant_access_token/internal`;
  
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8"
      },
      body: JSON.stringify({
        app_id: appId,
        app_secret: appSecret
      })
    });

    if (response.ok) {
      return await response.json();
    } else {
      throw new Error(`Auth Failed: ${response.status}`);
    }
  } catch (error) {
    console.warn("Feishu Auth API unreachable (likely CORS). Simulating token generation.", error);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Simple validation simulation
    if (!appId || !appSecret) {
       return { code: 1000, msg: "params error", tenant_access_token: "", expire: 0 };
    }

    // Return a mock token for the demo to function
    return {
      code: 0,
      msg: "success",
      tenant_access_token: `t-${Math.random().toString(36).substring(2, 15)}`,
      expire: 7200
    };
  }
};

/**
 * Get User Info (authen/v1/user_info)
 * Doc: https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/authen-v1/user_info/get
 */
export const getFeishuUserInfo = async (userAccessToken: string): Promise<FeishuUserInfoResponse> => {
  const url = `${BASE_URL}/authen/v1/user_info`;
  
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${userAccessToken}`,
        "Content-Type": "application/json; charset=utf-8"
      }
    });

    if (response.ok) {
      return await response.json();
    } else {
      throw new Error(`User Info Failed: ${response.status}`);
    }
  } catch (error) {
    console.warn("Feishu UserInfo API unreachable (likely CORS). Simulating response.", error);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Return mock user info
    return {
      code: 0,
      msg: "success",
      data: MOCK_USER_INFO
    };
  }
};

/**
 * Simulates a full OAuth Login Flow
 * 1. Simulates obtaining an access token (usually done via Auth Code)
 * 2. Fetches User Info
 */
export const simulateLoginFlow = async (): Promise<UserSettings> => {
    // 1. Mock obtaining a token (in reality, this involves redirects)
    await new Promise(resolve => setTimeout(resolve, 600));
    const mockToken = `u-${Math.random().toString(36).substring(2, 15)}`;
    
    // 2. Fetch User Info
    const userInfoRes = await getFeishuUserInfo(mockToken);
    
    if (userInfoRes.code !== 0) {
        throw new Error(userInfoRes.msg);
    }
    
    const user = userInfoRes.data;

    return {
        userName: user.name,
        userAvatar: user.avatar_middle,
        feishuAppId: 'cli_demo_app',
        feishuAccessToken: mockToken,
        feishuUserId: user.open_id,
        isVerified: true,
        identityName: user.name,
        verifyUid: user.user_id
    };
};

/**
 * Get User ID by Mobile (Simulates batch_get_id)
 * Doc: https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/contact-v3/user/batch_get_id
 */
export const getUserIdByMobile = async (accessToken: string, mobile: string): Promise<BatchGetIdResponse> => {
  const url = `${BASE_URL}/contact/v3/users/batch_get_id?user_id_type=open_id`;
  
  try {
     const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=utf-8"
      },
      body: JSON.stringify({
        mobiles: [mobile]
      })
    });

    if (response.ok) {
      return await response.json();
    } else {
      throw new Error(`User Lookup Failed: ${response.status}`);
    }
  } catch (error) {
    console.warn("Feishu Contact API unreachable (likely CORS). Simulating user lookup.", error);
    await new Promise(resolve => setTimeout(resolve, 800));

    // Simulation
    const mockOpenId = mobile === '13800138000' 
        ? 'ou_2eb5483cb377daa5054bc6f86e2089a5' // Demo ID
        : `ou_${Math.random().toString(36).substring(2, 15)}`;

    return {
        code: 0,
        msg: "success",
        data: {
            mobile_users: {
                [mobile]: [{
                    open_id: mockOpenId,
                    user_id: mockOpenId
                }]
            }
        }
    };
  }
};

export const verifyUserIdentity = async (
  accessToken: string, 
  userId: string, 
  payload: IdentityVerificationPayload
): Promise<IdentityVerificationResponse> => {
  const url = `${BASE_URL}/human_authentication/v1/identities?user_id=${userId}&user_id_type=open_id`;
  
  try {
    // Attempt real fetch (will likely fail in pure client-side demo due to CORS)
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=utf-8"
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      return await response.json();
    } else {
      throw new Error("API Request Failed");
    }
  } catch (error) {
    console.warn("Feishu Identity API unreachable (CORS/Network). Simulating verification.", error);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Basic Validation Simulation
    if (!payload.identity_name || !payload.identity_code) {
      return {
        code: 1291010,
        msg: "invalid request",
        data: { verify_uid: "" }
      };
    }

    if (payload.identity_code === "error") {
       return {
        code: 1291003,
        msg: "code mismatch",
        data: { verify_uid: "" }
      };
    }

    // Success Mock
    return {
      code: 0,
      msg: "success",
      data: {
        verify_uid: userId // In success case, usually returns the verify_uid (often same as user_id or specific auth id)
      }
    };
  }
};

/**
 * Get OKR Periods
 * Doc: https://open.feishu.cn/document/server-docs/okr-v1/period/list
 */
export const getOKRPeriods = async (accessToken: string): Promise<OKRPeriod[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 400));
  
  // In a real app, this fetches from /okr/v1/periods
  // We mock a few cycles here
  const periods: OKRPeriod[] = [
      {
          id: "period-2024-q3",
          zh_name: "2024 Q3",
          en_name: "2024 Q3",
          status: 0,
          period_start_time: "2024-07-01",
          period_end_time: "2024-09-30"
      },
      {
          id: "period-2024-q2",
          zh_name: "2024 Q2",
          en_name: "2024 Q2",
          status: 0,
          period_start_time: "2024-04-01",
          period_end_time: "2024-06-30"
      },
      {
          id: "period-2024-q1",
          zh_name: "2024 Q1",
          en_name: "2024 Q1",
          status: 0,
          period_start_time: "2024-01-01",
          period_end_time: "2024-03-31"
      }
  ];

  return periods;
};

export const fetchFeishuOKRs = async (accessToken: string, userId: string, periodId?: string): Promise<Objective[]> => {
  if (!accessToken) {
    throw new Error("Missing Access Token");
  }

  try {
    let url = `${BASE_URL}/okr/v1/users/${userId}/okrs`;
    if (periodId) {
        url += `?period_ids=${periodId}`;
    }

    // Attempt real fetch (will likely fail in pure client-side demo due to CORS)
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=utf-8"
      }
    });

    if (response.ok) {
      const data = await response.json();
      return transformFeishuData(data.data.okr_list);
    } else {
      throw new Error("API Request Failed");
    }
  } catch (error) {
    console.warn("Feishu API unreachable (CORS/Network). Returning Mock Data for demonstration.", error);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Fallback Simulation with filter capability
    let data = MOCK_FEISHU_DATA as unknown as Objective[];
    
    if (periodId) {
        data = data.filter(o => o.periodId === periodId);
    }
    
    return data;
  }
};

/**
 * Create OKR Progress Record
 * Doc: https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/okr-v1/progress_record/create
 */
export const createOKRProgressRecord = async (
    accessToken: string,
    targetId: string,
    targetType: 2 | 3, // 2=Obj, 3=KR
    content: string,
    percent: number,
    status: 0 | 1 | 2,
    currentUser: { name: string; avatar: string }
): Promise<OKRProgressRecord> => {
    // API Simulation
    console.log(`[API] Create Progress Record for ${targetId}: ${percent}% - ${content}`);
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
        id: `rec-${Date.now()}`,
        targetId,
        targetType,
        content,
        percent,
        status,
        timestamp: Date.now(),
        author: currentUser
    };
};

// Transform Feishu API structure to App structure
const transformFeishuData = (feishuOkrs: any[]): Objective[] => {
  return feishuOkrs.map((item: any) => ({
    id: crypto.randomUUID(),
    feishuId: item.id,
    periodId: item.period_id, // Map period_id from Feishu response
    content: item.objective.content,
    progressRate: item.objective.progress_rate?.percent || 0,
    score: item.objective.score || 0,
    cycle: "Imported", // Will be superseded by period lookup in UI if periodId matches
    year: new Date().getFullYear().toString(),
    krs: item.kr_list.map((kr: any) => ({
      id: crypto.randomUUID(),
      feishuId: kr.id,
      content: kr.content,
      metric: "N/A", // Feishu structure varies here, simplified
      currentValue: kr.current,
      targetValue: kr.target,
      startValue: kr.start,
      unit: "", 
      weight: kr.weight,
      confidence: 0,
      progressRate: kr.progress_rate?.percent || 0,
      progressRecords: []
    }))
  }));
};
