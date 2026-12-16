export const campaignFields=["utm_source","utm_medium","utm_campaign","utm_term","utm_content"] as const;
export type CampaignFields=Partial<Record<typeof campaignFields[number],string>>;
export type CampaignReceipt={utm:CampaignFields;landingPage:string;referrer?:string};

export function cleanCampaignValue(value:unknown) {
  if(typeof value!=="string")return undefined;
  const clean=value.trim().slice(0,120);
  return clean && !/@|https?:\/\/|[\u0000-\u001f]|(?:\d[\s().+-]*){8,}/i.test(clean) ? clean : undefined;
}
export function cleanLandingPath(path:unknown) {
  if(typeof path!=="string" || !/^\/(?:[a-z\d_-]+\/)*[a-z\d_-]*$/i.test(path) || path.length>150 || /[a-f\d]{16,}/i.test(path))return undefined;
  return path;
}
export function cleanReferrer(value:unknown) {
  if(typeof value!=="string" || value.length>2048)return undefined;
  try{
    const url=new URL(value);
    return ["https:","http:"].includes(url.protocol) && !url.username && !url.password ? url.origin : undefined;
  }catch{return undefined;}
}
export function cleanUtm(values:CampaignFields = {}):CampaignFields {
  return Object.fromEntries(campaignFields.flatMap(key=>{
    const clean=cleanCampaignValue(values[key]);
    return clean ? [[key,clean]] : [];
  }));
}
