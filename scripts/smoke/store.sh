#!/usr/bin/env bash
# Store screenshots (1080x1920, no banner).
PKG=com.anuragstpl.lostproperty
source "$(dirname "$0")/${SMOKE_HEAD:-head.sh}"
source "$(dirname "$0")/${STORE_HEAD:-store-head.sh}"
store_setup
for i in 1 2 3 4; do js "__g.autoDay('story')"; done
js "(async()=>{__g.go.title(); await new Promise(r=>setTimeout(r,1500)); return 'ok'})()"
sshot 1-title 1
js "__g.autoDay('story', -1, 0, 1)"
js "(async()=>{const it=__desk.items().filter(i=>__desk.clues().every(c=>[i.cat,i.kind,i.color,i.detail].map(x=>x[0].toUpperCase()+x.slice(1)).concat([i.train+' train']).includes(c)))[0]; if(it) __desk.pick(it.id); return 'ok'})()"
sshot 2-desk 0.8
js "(async()=>{await __desk.hand(); return 'ok'})()"
sshot 3-reunited 0.3
js "(async()=>{await new Promise(r=>setTimeout(r,1500)); await __desk.ask(); return 'ok'})()"
sshot 4-question 0.6
js "__g.autoDay('story')"
sshot 5-results 1
js "(async()=>{__g.go.stories(); await new Promise(r=>setTimeout(r,1500)); return 'ok'})()"
sshot 6-stories 1
js "(async()=>{__g.go.supplies(); await new Promise(r=>setTimeout(r,1500)); return 'ok'})()"
sshot 7-supplies 1
finish
