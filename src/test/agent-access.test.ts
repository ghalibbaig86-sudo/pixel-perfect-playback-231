import {describe,it,expect} from 'vitest';
import {isAgentLive,publicAppearance,allowedWebsite} from '@/lib/agent-visibility';
import {defaultConfig} from '@/lib/agent-config';
describe('Business visitor access',()=>{
 it('allows customers without a login when the agent is published',()=>{expect(isAgentLive({published_config:defaultConfig,paused:false,archived:false})).toBe(true);});
 it('does not expose unpublished agents',()=>{expect(isAgentLive({published_config:null,paused:false,archived:false})).toBe(false);});
 it('does not expose paused agents',()=>{expect(isAgentLive({published_config:defaultConfig,paused:true,archived:false})).toBe(false);});
 it('does not expose archived agents',()=>{expect(isAgentLive({published_config:defaultConfig,paused:false,archived:true})).toBe(false);});
 it('keeps business knowledge and instructions server-side',()=>{const safe=publicAppearance({...defaultConfig,knowledge:'Private reference',instructions:'Internal instruction'});expect(safe).not.toHaveProperty('knowledge');expect(safe).not.toHaveProperty('instructions');});
 it('allows only the configured website host',()=>{expect(allowedWebsite({domains:'example.com'},'https://example.com')).toBe(true);expect(allowedWebsite({domains:'example.com'},'https://example.com.attacker.test')).toBe(false);});
});