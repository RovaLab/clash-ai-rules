// Subscription-scoped routing policy. Node credentials stay in the subscription.
// Mainland: direct. Overseas: automatic. AI: unified 🔮 AI group.
function main(config) {
  // Trojan UDP relay is opt-in in Mihomo. Server support must still be tested.
  (config.proxies || []).forEach(function(p) { if (p.type === 'trojan') p.udp = true; });
  var names = (config.proxies || []).filter(function(p){return !/剩余|到期|流量|套餐|Traffic|Expire/i.test(p.name);}).map(function (p) { return p.name; });
  if (!names.length) throw new Error('Subscription contains no proxy nodes');
  var foreign = '海外自动切换';
  var auto = '⚡海外自动';
  var usa = /🇺🇸|美国|美國|United States|Los Angeles|San Jose|Seattle|New York|(?:^|[^a-z])US(?:A)?(?:[^a-z]|$)/i;
  var eligible = names.filter(function(n){return n.indexOf('⚠') < 0 && n.indexOf('⏱') < 0;});
  var groups = [];
  var regions = [];
  function region(name, pattern) {
    var nodes = eligible.filter(function(n){return pattern.test(n);});
    if (!nodes.length) return;
    var home = nodes.filter(function(n){return /🏠|🏡/.test(n);});
    var other = nodes.filter(function(n){return !/🏠|🏡/.test(n);});
    function speedGroup(label, members, hidden) {
      groups.push({name:label, type:'url-test', proxies:members, hidden:hidden, tolerance:50,
        url:'https://www.gstatic.com/generate_204', 'expected-status':204,
        interval:60, timeout:5000, lazy:false});
    }
    if (home.length && other.length) {
      var first = name + '·家庭';
      var second = name + '·其他';
      groups.push({name:name, type:'fallback', proxies:[first,second],
        url:'https://www.gstatic.com/generate_204', 'expected-status':204,
        interval:60, timeout:5000, lazy:false, 'max-failed-times':2});
      speedGroup(first, home, true);
      speedGroup(second, other, true);
    } else {
      speedGroup(name, nodes, false);
    }
    regions.push(name);
  }
  var japanAll = eligible.filter(function(n){return /Tokyo|TOKYO/i.test(n);});
  var japanNodes = japanAll.filter(function(n){return /Shrine|SHRINE/i.test(n);})
      .concat(japanAll.filter(function(n){return !/Shrine|SHRINE/i.test(n);}));
  if (japanNodes.length) {
    groups.push({name:'日本自动', type:'fallback', proxies:japanNodes, hidden:false,
      url:'https://www.gstatic.com/generate_204', 'expected-status':204,
      interval:60, timeout:5000, lazy:false});
    regions.push('日本自动');
  }
  region('美国备用', usa);
  groups.unshift({name:foreign, type:'fallback', proxies:regions.length ? regions : ['REJECT'],
    url:'https://www.gstatic.com/generate_204', 'expected-status':204,
    interval:60, timeout:5000, lazy:false, 'max-failed-times':2});
  [auto,'🔮 AI','🐦X稳定','⚓️其他流量','✈️Telegram','🎬Youtube','🎬Netflix','🎬国外媒体','🍎苹果服务','🎮Steam页面'].forEach(function(name){
    groups.push({name:name, type:'select', hidden:true, proxies:[foreign]});
  });
  ['🎬哔哩哔哩','🚀直接连接'].forEach(function(name){
    groups.push({name:name, type:'select', hidden:true, proxies:['DIRECT']});
  });
  var myAi = '🔮 AI';
  var x = '🐦X稳定';
  groups.unshift({name:'全部节点', type:'select', proxies:names.slice()});
  config['proxy-groups'] = groups;
  config['rule-providers'] = Object.assign({}, config['rule-providers'] || {}, {
    'my-ai': {
      type: 'http',
      behavior: 'classical',
      format: 'yaml',
      interval: 86400,
      proxy: foreign,
      url: 'https://raw.githubusercontent.com/RovaLab/clash-ai-rules/main/my-ai.yaml',
      path: './rule-providers/my-ai.yaml'
    }
  });
  var rules = [
    // Keep this site's web, API, images and video on the proxy.
    'DOMAIN-SUFFIX,languo.ai,' + foreign,
    'DOMAIN-SUFFIX,languo4.com,' + foreign,
    'DOMAIN-SUFFIX,languotv.com,' + foreign,
    'DOMAIN-SUFFIX,drleao.cn,' + foreign,
    'DOMAIN-SUFFIX,hzjvlo.cn,' + foreign,
    'DOMAIN-SUFFIX,ycomesc.live,' + foreign,
    'DOMAIN-SUFFIX,tominlab.com,DIRECT',
    'DOMAIN,localhost,DIRECT', 'DOMAIN-SUFFIX,lan,DIRECT', 'DOMAIN-SUFFIX,local,DIRECT', 'DOMAIN-SUFFIX,ts.net,DIRECT', 'IP-CIDR6,fd7a:115c:a1e0::/48,DIRECT,no-resolve',
    'IP-CIDR,127.0.0.0/8,DIRECT,no-resolve', 'IP-CIDR,10.0.0.0/8,DIRECT,no-resolve',
    'IP-CIDR,172.16.0.0/12,DIRECT,no-resolve', 'IP-CIDR,192.168.0.0/16,DIRECT,no-resolve',
    'IP-CIDR,100.64.0.0/10,DIRECT,no-resolve', 'IP-CIDR,169.254.0.0/16,DIRECT,no-resolve',
    'IP-CIDR6,::1/128,DIRECT,no-resolve', 'IP-CIDR6,fc00::/7,DIRECT,no-resolve',
    'IP-CIDR6,fe80::/10,DIRECT,no-resolve', 'GEOSITE,private,DIRECT'
  ];
  config.listeners = (config.listeners || []).concat([
  {
    "name": "t3-codex",
    "type": "mixed",
    "listen": "127.0.0.1",
    "port": 17891
  },
  {
    "name": "t3-antigravity",
    "type": "mixed",
    "listen": "127.0.0.1",
    "port": 17892
  },
  {
    "name": "t3-claude-magpie",
    "type": "mixed",
    "listen": "127.0.0.1",
    "port": 17893
  },
  {
    "name": "t3-grok-magpie",
    "type": "mixed",
    "listen": "127.0.0.1",
    "port": 17894
  }
]);
  // Muse and Meta must never fall through to the US or a direct connection.
  var museRoute = japanNodes.length ? '日本自动' : 'REJECT';
  suffixes(['muse.ai','metaaivm.com','meta.com','meta.ai','facebook.com','facebook.net','fbcdn.net','fbsbx.com'], museRoute);
  rules = rules.concat([
  'RULE-SET,my-ai,' + myAi,
  "IN-NAME,t3-codex," + myAi,
  "IN-NAME,t3-antigravity," + myAi,
  "IN-NAME,t3-claude-magpie," + myAi,
  "IN-NAME,t3-grok-magpie," + myAi,
  "PROCESS-NAME,codex.exe," + myAi,
  "PROCESS-NAME,ChatGPT.exe," + myAi,
  "DOMAIN-SUFFIX,openai.com," + myAi,
  "DOMAIN-SUFFIX,chatgpt.com," + myAi,
  "DOMAIN-SUFFIX,chat.com," + myAi,
  "DOMAIN-SUFFIX,sora.com," + myAi,
  "DOMAIN-SUFFIX,oaistatic.com," + myAi,
  "DOMAIN-SUFFIX,oaiusercontent.com," + myAi,
  "DOMAIN-SUFFIX,oaistatsig.com," + myAi,
  "DOMAIN-SUFFIX,openaimerge.com," + myAi,
  "DOMAIN-SUFFIX,openai.azure.com," + myAi,
  "DOMAIN-SUFFIX,chatgpt.livekit.cloud," + myAi,
  "PROCESS-NAME,agy.exe," + myAi,
  "PROCESS-NAME,claude.exe," + myAi,
  "PROCESS-NAME,grok.exe," + myAi
]);
  rules.unshift('DOMAIN,desktop-assets.comfy.org,' + foreign);
  function suffixes(domains, target) {
    domains.forEach(function(d) { rules.push('DOMAIN-SUFFIX,' + d + ',' + target); });
  }
  suffixes(['bilibili.com','biliapi.com','biliapi.net','bilivideo.com','bilivideo.cn','bilivideo.net','hdslb.com','acgvideo.com','b23.tv'], '🎬哔哩哔哩');
  suffixes(["store.steampowered.com", "checkout.steampowered.com", "help.steampowered.com", "api.steampowered.com", "steamcommunity.com", "store.steamstatic.com", "store.fastly.steamstatic.com", "store.akamai.steamstatic.com", "shared.steamstatic.com", "shared.fastly.steamstatic.com", "shared.akamai.steamstatic.com", "avatars.steamstatic.com", "avatars.fastly.steamstatic.com", "avatars.akamai.steamstatic.com", "community.steamstatic.com", "community.fastly.steamstatic.com", "community.akamai.steamstatic.com", "video.steamstatic.com", "video.fastly.steamstatic.com", "video.akamai.steamstatic.com"], '🎮Steam页面');
  // Keep Google login, Gemini APIs and shared resources on the same country policy.
  rules.push('DOMAIN,youtubei.googleapis.com,🎬Youtube');
  suffixes(['google.com','googleapis.com','gstatic.com','googleusercontent.com','google.dev','ai.studio','gemini.google','notebooklm.google','notebook.google','deepmind.google','antigravity.google','antigravity-unleash.goog'], myAi);
  suffixes(['openai.com','chatgpt.com','oaistatic.com','oaiusercontent.com','oaistatsig.com','openaimerge.com','auth0.com','workos.com','workoscdn.com'], myAi);
  suffixes(['anthropic.com','claude.ai','claude.com'], myAi);
  suffixes(['youtube.com','youtu.be','ytimg.com','googlevideo.com','youtube-nocookie.com'], '🎬Youtube');
  rules.push('GEOSITE,google,'+myAi);
  suffixes(['netflix.com','netflix.net','nflxvideo.net','nflximg.net','nflximg.com','nflxso.net','nflxext.com'], '🎬Netflix');
  suffixes(['telegram.org','telegram.me','t.me','telegra.ph','tdesktop.com'], '✈️Telegram');
  ['91.108.0.0/16','149.154.160.0/20'].forEach(function(c) {rules.push('IP-CIDR,'+c+',✈️Telegram,no-resolve');});
  suffixes(['apple.com','icloud.com','icloud-content.com','apple-cloudkit.com','appstore.com','mzstatic.com'], '🍎苹果服务');
  suffixes(['x.com','twitter.com','twimg.com','t.co','tweetdeck.com','twitpic.com'], x);
  suffixes(['microsoft.com','microsoftonline.com','office.com','office365.com','outlook.com','live.com','windows.com','windowsupdate.com','visualstudio.com','paypal.com','paypalobjects.com','github.com','githubusercontent.com','githubassets.com','suno.com','suno.ai','bilibili.tv'], foreign);
  rules.push('DOMAIN-SUFFIX,cn,DIRECT','GEOSITE,cn,DIRECT','GEOSITE,geolocation-!cn,'+foreign,'GEOIP,CN,DIRECT','MATCH,⚓️其他流量');
  // Mihomo skips a matching proxy rule when its selected adapter cannot relay UDP.
  // Reject immediately after that rule, before any later domestic GEOIP/DIRECT rule.
  var guarded = [];
  rules.forEach(function(rule) {
    if (rule === 'IN-NAME,t3-antigravity,' + myAi) {
      guarded.push('AND,((IN-NAME,t3-antigravity),(NETWORK,udp)),REJECT', rule);
      return;
    }
    guarded.push(rule);
    var parts = rule.split(',');
    var noResolve = parts[parts.length-1] === 'no-resolve';
    var target = parts[parts.length-(noResolve?2:1)];
    if (target === 'DIRECT' || target === '🎬哔哩哔哩' || target === '🚀直接连接') return;
    if (parts[0] === 'MATCH') {
      guarded.push('MATCH,REJECT');
    } else {
      var condition = parts.slice(0,parts.length-(noResolve?2:1)).join(',');
      if (noResolve) condition += ',no-resolve';
      guarded.push('AND,(('+condition+'),(NETWORK,udp)),REJECT');
    }
  });
  config.rules = guarded;
  var domestic = ['https://dns.alidns.com/dns-query#DIRECT','https://doh.pub/dns-query#DIRECT'];
  var dns = config.dns || {};
  dns.enable = true;
  dns['enhanced-mode'] = 'fake-ip';
  dns['nameserver'] = ['https://1.1.1.1/dns-query#'+auto,'https://8.8.8.8/dns-query#'+auto];
  dns['default-nameserver'] = ['223.5.5.5','119.29.29.29'];
  dns['proxy-server-nameserver'] = domestic.slice();
  dns['direct-nameserver'] = domestic.slice();
  dns['direct-nameserver-follow-policy'] = false;
  dns['nameserver-policy'] = {
    'geosite:cn,private': domestic.slice(),
    '+.cn': domestic.slice(), '+.lan': domestic.slice(), '+.local': domestic.slice(),
    '+.ts.net': ['100.100.100.100']
  };
  ['tominlab.com','mmstat.com','taobao.com','tmall.com','tmall.hk','alicdn.com','alibaba.com','alipay.com','bilibili.com','biliapi.com','biliapi.net','bilivideo.com','hdslb.com','acgvideo.com','b23.tv'].forEach(function(d) {dns['nameserver-policy']['+.'+d]=domestic.slice();});
  delete dns.fallback;
  delete dns['fallback-filter'];
  var fip = Array.isArray(dns['fake-ip-filter']) ? dns['fake-ip-filter'].slice() : [];
  ['+.ts.net', '*.ts.net'].forEach(function(item){ if (fip.indexOf(item) < 0) fip.push(item); });
  dns['fake-ip-filter'] = fip;
  config.dns = dns;
  config.mode = 'rule';
  config['redir-port'] = 0;
  config['tproxy-port'] = 0;
  var excludeAddrs = (config.tun && Array.isArray(config.tun['route-exclude-address'])) ? config.tun['route-exclude-address'].slice() : [];
  ['100.64.0.0/10', 'fd7a:115c:a1e0::/48'].forEach(function(cidr){ if (excludeAddrs.indexOf(cidr) < 0) excludeAddrs.push(cidr); });
  config.tun = Object.assign({}, config.tun || {}, {'strict-route': false, 'route-exclude-address': excludeAddrs});
  config.tun['dns-hijack'] = ['any:53','tcp://any:53'];
  config.profile = Object.assign({}, config.profile || {}, {'store-selected':true});
  return config;
}
