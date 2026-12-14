import test from "node:test";
import assert from "node:assert/strict";
import {verifyCustomerChallenge} from "./turnstile.mjs";
const input={secret:"synthetic-test-secret",token:"synthetic-token",hostname:"idearecd.com",action:"cabinet-save",remoteip:"192.0.2.1"};
const result=(data,status=200)=>async(url,init)=>{
 assert.equal(url,"https://challenges.cloudflare.com/turnstile/v0/siteverify");
 assert.equal(init.method,"POST");assert.equal(init.body.get("secret"),input.secret);assert.equal(init.body.get("response"),input.token);
 return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json"}});
};
test("Turnstile validates hostname, action and successful one-time challenge; failures are closed",async()=>{
 const good={success:true,hostname:input.hostname,action:input.action};
 assert.equal(await verifyCustomerChallenge(input,result(good)),true);
 for(const bad of [{...good,success:false},{...good,hostname:"evil.example"},{...good,action:"home-submit"},{success:true}])assert.equal(await verifyCustomerChallenge(input,result(bad)),false);
 assert.equal(await verifyCustomerChallenge(input,result(good,503)),false);
 assert.equal(await verifyCustomerChallenge(input,async()=>{throw Error("Network failure")}),false);
 for(const bad of [{token:""},{token:"x".repeat(2049)},{secret:""},{hostname:"localhost"},{action:"other"}])assert.equal(await verifyCustomerChallenge({...input,...bad},async()=>{throw Error("Must not call external service")}),false);
});
