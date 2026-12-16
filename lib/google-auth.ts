import "server-only";
import { sign } from "node:crypto";

const oauth = "https://oauth2.googleapis.com/token";
const tokenCache=new Map<string,{token:string;expires:number}>();

export async function googleToken(scope:string) {
  const cached=tokenCache.get(scope);
  if (cached && cached.expires > Date.now()+60000) return cached.token;
  const email=process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, key=process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  if(!email || !key)throw Error("Configure a Google service account with access to the Search Console property.");
  const encode=(object:object)=>Buffer.from(JSON.stringify(object)).toString("base64url");
  const iat=Math.floor(Date.now()/1000);
  const claim=encode({alg:"RS256",typ:"JWT"})+"."+encode({iss:email,aud:oauth,iat,exp:iat+3600,scope});
  const assertion=claim+"."+sign("RSA-SHA256",Buffer.from(claim),key.replace(/\\n/g,"\n")).toString("base64url");
  const result=await fetch(oauth,{method:"POST",body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion}),signal:AbortSignal.timeout(8000)});
  if(!result.ok)throw Error("Google rejected the service account credentials.");
  const {access_token,expires_in}=await result.json();
  if(typeof access_token!=="string")throw Error("Google did not return an access token.");
  tokenCache.set(scope,{token:access_token,expires:Date.now()+Number(expires_in || 3600)*1000});
  return access_token;
}
