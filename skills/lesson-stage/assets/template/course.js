/* Starter course for lesson-stage. Replace everything below with your own course.
   Sample content: a short course on CDN caching, kept small so the format is easy to read.
   Full format: references/course-format.md · Layout rules: references/diagram-layout.md */
const {N,pre,tbl}=LessonKit;   // N(x,y,label,sub,kind,width) · pre(code) · tbl(headers,rows)

const L={};

L['cache-basics']={t:'Why the second visit is fast',d:'Follow one image request through a CDN edge, then see what happens when the file changes.',min:6,lv:'Beginner',
 n:{user:N(90,300,'Browser','visitor','client',130),edge:N(380,300,'CDN edge','cache','api'),origin:N(650,300,'Origin','your server','api'),db:N(890,300,'Storage','S3 bucket','db')},
 M:['Edge','Origin','User waits'],
 learn:['What a cache miss costs','How Cache-Control decides what the edge keeps','Why a changed file can stay stale','Two ways to ship a new version safely'],
 s:[
 {s:'First visit',g:'PROBLEM',t:'A cold cache misses',on:['user','edge','origin','db'],e:[['user','edge','GET /logo.png'],['edge','origin','miss'],['origin','db','read']],
  f:[['user','edge','req'],['edge','origin','req',1],['origin','db','req',2],['db','origin','res',3],['origin','edge','res',4],['edge','user','res',5]],m:['miss','200 · 380 ms','420 ms'],
  b:'<p>The first visitor asks for <code>/logo.png</code>. The edge has never seen it, so it forwards the request to your origin, which reads it from storage.</p><p>The visitor waits for the whole round trip.</p>',k:'A miss costs a full trip to the origin.'},
 {s:'Store',t:'The edge keeps a copy',pill:'Cache-Control: public, max-age=3600',f:[['origin','edge','res',0,'200 + headers']],m:['stored','—','—'],
  b:'<p>The origin answers with <code>Cache-Control: public, max-age=3600</code>. The edge stores the response and may reuse it for an hour.</p>'},
 {s:'Hit',g:'FIX',t:'The next visitor gets a hit',f:[['user','edge','req'],['edge','user','res',1,'HIT']],m:['hit','idle','18 ms'],
  b:'<p>The next visitor in that region is served straight from the edge. The origin never hears about it.</p>',k:'Hits are fast for users and free for your servers.'},
 {s:'Deploy',g:'PROBLEM',t:'You ship a new logo',pill:'logo.png changed on the origin',f:[['user','edge','req'],['edge','user','res',1,'old logo']],m:['stale','new file','18 ms'],
  b:'<p>You upload a new <code>logo.png</code>. The edge still holds the old copy and keeps serving it until <code>max-age</code> runs out.</p>'},
 {s:'Version',g:'FIX',t:'Version the URL',pill:'GET /logo.3f9a1c.png',e:[['user','edge','new URL'],['edge','origin','miss'],['origin','db','read']],
  f:[['user','edge','req'],['edge','origin','req',1],['origin','edge','res',2],['edge','user','res',3]],m:['miss → stored','200','420 ms once'],
  b:'<p>Put a content hash in the file name. A new file means a new URL, so there is nothing stale to purge, and old pages keep their old logo.</p>'+pre('Cache-Control: public, max-age=31536000, immutable'),k:'Change the URL, not the cached bytes.'},
 {s:'Recap',g:'RECAP',t:'Cache what is safe to reuse',f:[['user','edge','req'],['edge','user','res',1,'HIT']],m:['hit','idle','18 ms'],
  b:'<ul><li>Misses go to the origin; hits never leave the edge.</li><li><code>Cache-Control</code> on the response decides what the edge may keep and for how long.</li><li>Hashed file names plus a long <code>max-age</code> give speed without stale assets.</li></ul>'}
 ]};

L['origin-down']={t:'When the origin goes down',d:'Keep serving pages while your server is unavailable.',min:4,lv:'Intermediate',
 n:{user:N(90,300,'Browser','visitor','client',130),edge:N(380,300,'CDN edge','cache','api'),origin:N(650,300,'Origin','your server','api')},
 M:['Edge','Origin','User sees'],
 learn:['What the edge does when the origin errors','stale-if-error and stale-while-revalidate'],
 s:[
 {s:'Outage',g:'PROBLEM',t:'The origin returns 502',e:[['user','edge','GET /'],['edge','origin','revalidate']],bad:['origin'],
  f:[['user','edge','req'],['edge','origin','err',1],['edge','user','err',2,'502']],m:['expired','down','error page'],
  b:'<p>The cached homepage has expired, so the edge asks the origin for a fresh copy. The origin is down and the visitor gets an error.</p>'},
 {s:'Serve stale',g:'FIX',t:'Serve the stale copy on error',pill:'Cache-Control: max-age=60, stale-if-error=86400',bad:['origin'],
  f:[['user','edge','req'],['edge','origin','err',1],['edge','user','res',2,'stale']],m:['stale','down','last good page'],
  b:'<p><code>stale-if-error</code> lets the edge keep serving the last good copy for a day while the origin is failing.</p>',k:'A slightly old page beats an error page.'},
 {s:'Recap',g:'RECAP',t:'Plan for the origin being down',f:[['user','edge','req'],['edge','user','res',1,'stale']],m:['stale','down','last good page'],
  b:'<ul><li>Add <code>stale-if-error</code> to pages that can be a little old.</li><li><code>stale-while-revalidate</code> hides slow origins the same way.</li><li>Alert on origin errors: users will not tell you.</li></ul>'}
 ]};

window.COURSE={
 id:'cdn-caching',                       // localStorage prefix; change per course
 title:'CDN caching',                    // browser tab title
 brand:{text:'CDN',mark:'Caching'},      // header: plain text + highlighted word
 badge:{top:'Sample course',bottom:'10 min · Beginner'},
 footer:'Sample course built with lesson-stage',
 lang:'en',langs:['en'],                 // add 'vi' (or any code) plus an i18n entry to get a language switch
 start:'cache-basics',
 modules:[
  {id:'m1',t:'Basics',c:'#e8a33a',ls:['cache-basics']},
  {id:'m2',t:'Resilience',c:'#2f86ce',ls:['origin-down']}
 ],
 lessons:L,
 pages:[
  {id:'cheatsheet',icon:'sheet',label:'Cheatsheet',title:'Cheatsheet',intro:'Headers you will set most often.',
   cards:[
    {t:'Cache-Control',wide:1,b:tbl(['Directive','Effect'],[['public, max-age=N','any cache may keep it for N seconds'],['private','only the browser may keep it'],['no-store','never store it'],['immutable','never revalidate while fresh'],['stale-if-error=N','serve stale for N seconds when the origin fails'],['stale-while-revalidate=N','serve stale while fetching a fresh copy']])},
    {n:'1',t:'Check a response',sub:'See what the edge decided',c:'curl -sI https://example.com/logo.png | grep -i -E "cache-control|age|x-cache"',w:'x-cache: HIT means the edge served it.',lesson:'cache-basics'}
   ]}
 ]
 /* i18n:{vi:{modules:{m1:'Cơ bản'},lessons:{'cache-basics':{t:'…',d:'…',M:['…','…','…'],learn:['…'],s:[{s:'…',t:'…',b:'…'}]}},pages:{cheatsheet:{label:'Tra cứu',title:'…',intro:'…',cards:[{t:'…'}]}}}} */
};
