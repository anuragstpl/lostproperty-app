#!/usr/bin/env bash
# Smoke test on an emulator: a day served by the autopilot, a day with wrong handovers, a day
# where too few are served (it repeats), supplies, stories.
PKG=com.anuragstpl.lostproperty
source "$(dirname "$0")/${SMOKE_HEAD:-head.sh}"
shot 01-title
connect
js "JSON.stringify({banner: getComputedStyle(document.documentElement).getPropertyValue('--banner'), top: getComputedStyle(document.documentElement).getPropertyValue('--top'), text: __g.text().slice(0,60)})"
js "__g.autoDay('story', -1, 0, 1)"
shot 02-desk
js "__g.autoDay('story')"
shot 03-results
js "__g.autoDay('story', -1, 2)"
shot 04-results-wrongs
js "__g.autoDay('story', 2)"
shot 05-results-short
js "(async()=>{__g.go.supplies(); await new Promise(r=>setTimeout(r,1500)); return __g.text().slice(0,160)})()"
shot 06-supplies
js "(async()=>{__g.go.stories(); await new Promise(r=>setTimeout(r,1500)); return __g.text().slice(0,160)})()"
shot 07-stories
js "(async()=>{__g.go.title(); await new Promise(r=>setTimeout(r,1500)); return __g.core('state',{})})()"
shot 08-title
finish
