
export const ALLOW = new Set(["openrouter", "google"]);

export type FetchAuth = "bearer" | "key" | "raw" | "xapikey" | "xiapikey" | "xtoken" | "formkey" | "keyparam" | "aws" | "pathbearer" | "bodykey" | "xkey" | "googheader" | "shopify" | "wookey" | "basic";
export interface FetchRule {
  hosts: string[];
  paths: string[];
  auth: FetchAuth;
  keyName?: string;
  bodyKey?: string;
}
export const FETCH_ALLOW: Record<string, FetchRule> = {
  openrouter: { hosts: ["openrouter.ai"], paths: ["/api/v1/"], auth: "bearer" },
  openai: { hosts: ["api.openai.com"], paths: ["/v1/"], auth: "bearer" },
  openai_tts: { hosts: ["api.openai.com"], paths: ["/v1/"], auth: "bearer" },
  deepseek: { hosts: ["api.deepseek.com"], paths: ["/v1/", "/chat/"], auth: "bearer" },
  xai: { hosts: ["api.x.ai"], paths: ["/v1/"], auth: "bearer" },
  meta: { hosts: ["api.meta.ai"], paths: ["/"], auth: "bearer" },
  perplexity: { hosts: ["api.perplexity.ai"], paths: ["/"], auth: "bearer" },
  together: { hosts: ["api.together.xyz"], paths: ["/v1/"], auth: "bearer" },
  mistral: { hosts: ["api.mistral.ai", "api.eu.mistral.ai"], paths: ["/v1/"], auth: "bearer" },
  anthropic: { hosts: ["api.anthropic.com"], paths: ["/v1/"], auth: "xkey" },
  cohere: { hosts: ["api.cohere.ai"], paths: ["/v1/", "/v2/"], auth: "bearer" },
  qwen: { hosts: ["dashscope.aliyuncs.com"], paths: ["/compatible-mode/"], auth: "bearer" },
  orcarouter: { hosts: ["api.orcarouter.ai", "orcarouter.ai"], paths: ["/"], auth: "bearer" },
  opencodego: { hosts: ["opencode.ai"], paths: ["/inference/go/"], auth: "bearer" },
  google: {
    hosts: ["generativelanguage.googleapis.com", "maps.googleapis.com", "places.googleapis.com", "geocoding.googleapis.com", "vision.googleapis.com", "addressvalidation.googleapis.com", "areainsights.googleapis.com", "www.googleapis.com"],
    paths: ["/"],
    auth: "keyparam",
  },
  places: {
    hosts: ["places.googleapis.com", "maps.googleapis.com", "geocoding.googleapis.com", "addressvalidation.googleapis.com", "areainsights.googleapis.com", "vision.googleapis.com", "youtube.googleapis.com"],
    paths: ["/"],
    auth: "googheader",
  },
  foursquare: { hosts: ["api.foursquare.com"], paths: ["/"], auth: "raw" },
  azure: { hosts: ["atlas.microsoft.com"], paths: ["/"], auth: "keyparam", keyName: "subscription-key" },
  openmart: { hosts: ["api.openmart.ai"], paths: ["/"], auth: "xapikey" },
  outscraper: { hosts: ["api.outscraper.cloud"], paths: ["/"], auth: "xapikey" },
  yelp: { hosts: ["api.yelp.com"], paths: ["/"], auth: "bearer" },
  tripadvisor: { hosts: ["api.content.tripadvisor.com"], paths: ["/"], auth: "keyparam" },
  brandfetch: { hosts: ["api.brandfetch.io"], paths: ["/"], auth: "bearer" },
  elevenlabs: { hosts: ["api.elevenlabs.io"], paths: ["/v1/", "/v2/"], auth: "xiapikey" },
  huggingface: { hosts: ["api-inference.huggingface.co", "router.huggingface.co"], paths: ["/"], auth: "bearer" },
  stability: { hosts: ["api.stability.ai"], paths: ["/v2beta/"], auth: "bearer" },
  fal: { hosts: ["fal.run", "queue.fal.run"], paths: ["/"], auth: "key" },
  telegram: { hosts: ["api.telegram.org"], paths: ["/"], auth: "pathbearer" },
  emailjs: { hosts: ["api.emailjs.com"], paths: ["/api/"], auth: "bodykey", bodyKey: "user_id" },
  smspool: { hosts: ["api.smspool.net"], paths: ["/"], auth: "formkey" },
  iplogger: { hosts: ["api.iplogger.org"], paths: ["/"], auth: "xtoken" },
  customsearch: { hosts: ["www.googleapis.com"], paths: ["/customsearch/"], auth: "keyparam" },
  shopify: { hosts: [], paths: ["/"], auth: "shopify" },
  woo: { hosts: [], paths: ["/"], auth: "wookey" },
  hunter: { hosts: ["api.hunter.io"], paths: ["/v2/"], auth: "keyparam", keyName: "api_key" },
  anymail: { hosts: ["api.anymailfinder.com"], paths: ["/"], auth: "raw" },
  apollo: { hosts: ["api.apollo.io"], paths: ["/api/"], auth: "xapikey" },
  builtwith: { hosts: ["api.builtwith.com"], paths: ["/"], auth: "keyparam", keyName: "KEY" },
  wappalyzer: { hosts: ["api.wappalyzer.com"], paths: ["/"], auth: "xapikey" },
  clearbit: { hosts: ["company.clearbit.com"], paths: ["/"], auth: "bearer" },
  whatsapp: { hosts: ["graph.facebook.com"], paths: ["/"], auth: "bearer" },
  resend: { hosts: ["api.resend.com"], paths: ["/emails", "/domains"], auth: "bearer" },
  bedrock: { hosts: [], paths: ["/"], auth: "aws" },
  custom: { hosts: [], paths: ["/"], auth: "bearer" },
};

export function validProv(p: string): boolean {
  return /^[a-z0-9_-]{2,32}$/.test(p);
}
export const OR_URL = "https://openrouter.ai/api/v1/chat/completions";

export type Body = {
  action?: string;
  provider?: string;
  key?: string;
  model?: string;
  system?: string;
  messages?: Array<{ role?: string; content?: unknown }>;
  maxTokens?: number;
  temperature?: number;
  email?: string;
  password?: string;
  role?: string;
  display?: string;
  id?: string;
  active?: boolean;
  providers?: unknown;
  method?: string;
  path?: string;
  query?: unknown;
  data?: unknown;
};

export const TEAM_ROLES = new Set(["admin", "jefe", "comercial", "agent", "viewer"]);
