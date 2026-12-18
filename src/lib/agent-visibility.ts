import {readConfig,type AgentConfig} from './agent-config';
export function isAgentLive(agent:{published_config:unknown;paused:boolean;archived:boolean}){
 return agent.published_config!==null&&agent.published_config!==undefined&&!agent.paused&&!agent.archived;
}
export function publicAppearance(value:unknown){
 const c=readConfig(value);
 return {business:c.business,welcome:c.welcome,questions:c.questions,color:c.color,background:c.background,textColor:c.textColor,avatar:c.avatar,width:c.width,height:c.height,launcher:c.launcher,position:c.position,radius:c.radius,bubbleColor:c.bubbleColor,pulse:c.pulse,leadCapture:c.leadCapture};
}
export function allowedWebsite(config:Pick<AgentConfig,'domains'>,origin:string){
 const domains=config.domains.split(/[\n,]/).map(d=>d.trim()).filter(Boolean);
 if(!domains.length)return true;
 try{const host=new URL(origin).hostname.toLowerCase();return domains.some(d=>{try{return new URL(d.includes('://')?d:'https://'+d).hostname.toLowerCase()===host;}catch{return false;}});}catch{return false;}
}