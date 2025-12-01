

export const APP_NAME = "OKR Master";
export const STORAGE_KEY = "feishu_okr_data_v2"; // Version bumped for new schema
export const SETTINGS_KEY = "feishu_okr_settings_v1";

// Feishu/Lark Brand Colors
export const COLORS = {
  primary: "#3370ff",
  primaryHover: "#285bce",
  bg: "#f5f6f7",
  sidebar: "#ffffff",
  textMain: "#1f2329",
  textSecondary: "#646a73",
  border: "#dee0e3",
  success: "#00b365",
  warning: "#ff8800",
  danger: "#f54a45",
  trackBg: "#ebedf0",
};

export const STATUS_LABELS = {
  0: "Normal",
  1: "Risk",
  2: "Delayed"
};

export const STATUS_COLORS = {
  0: "text-green-600 bg-green-50 border-green-200",
  1: "text-orange-600 bg-orange-50 border-orange-200",
  2: "text-red-600 bg-red-50 border-red-200"
};

export const MOCK_FEISHU_DATA = [
  {
    id: "mock-o-1",
    feishuId: "okr-71239123",
    periodId: "period-2024-q2", // Matches mock period ID in service
    content: "Optimize Application Performance for Q2",
    progressRate: 65,
    score: 0,
    cycle: "2024 Q2",
    year: "2024",
    krs: [
      {
        id: "mock-kr-1",
        feishuId: "kr-9128312",
        content: "Reduce First Contentful Paint (FCP)",
        metric: "1.5s -> 0.8s",
        currentValue: 1.1,
        targetValue: 0.8,
        startValue: 1.5,
        unit: "s",
        weight: 50,
        confidence: 80,
        progressRate: 57,
        progressRecords: [
          {
            id: "rec-1",
            targetId: "mock-kr-1",
            targetType: 3,
            content: "Implemented lazy loading for images, improved FCP by 0.2s",
            percent: 30,
            status: 0,
            timestamp: Date.now() - 86400000 * 5,
            author: { name: "Alex Chen", avatar: "" }
          },
          {
            id: "rec-2",
            targetId: "mock-kr-1",
            targetType: 3,
            content: "Code splitting configured for main routes.",
            percent: 57,
            status: 0,
            timestamp: Date.now() - 86400000 * 2,
            author: { name: "Alex Chen", avatar: "" }
          }
        ]
      },
      {
        id: "mock-kr-2",
        feishuId: "kr-1231234",
        content: "Increase API success rate",
        metric: "99% -> 99.9%",
        currentValue: 99.5,
        targetValue: 99.9,
        startValue: 99,
        unit: "%",
        weight: 50,
        confidence: 90,
        progressRate: 55,
        progressRecords: []
      }
    ]
  }
];

export const MOCK_USER_INFO = {
  name: "Alex Chen",
  en_name: "Alex Chen",
  avatar_url: "https://ui-avatars.com/api/?name=Alex+Chen&background=3370ff&color=fff&size=200",
  avatar_thumb: "https://ui-avatars.com/api/?name=Alex+Chen&background=3370ff&color=fff&size=64",
  avatar_middle: "https://ui-avatars.com/api/?name=Alex+Chen&background=3370ff&color=fff&size=100",
  avatar_big: "https://ui-avatars.com/api/?name=Alex+Chen&background=3370ff&color=fff&size=200",
  open_id: "ou_2eb5483cb377daa5054bc6f86e2089a5",
  union_id: "on_adc6538c2378d3842345678",
  email: "alex.chen@example.com",
  user_id: "ou_2eb5483cb377daa5054bc6f86e2089a5",
};
