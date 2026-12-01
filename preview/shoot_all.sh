#!/bin/bash
# usage: bash preview/shoot_all.sh [a|b|c|e]  after: node preview/build.mjs. Sample listings and counted taps are screenshot fixtures only.
export NODE_PATH=../Langvi/node_modules
D="fx=1"
LIST=('feed=r=feed&'"$D" 'search=r=search&'"$D" 'garage=r=garage&'"$D" 'studio=r=studio&'"$D" 'more=r=more&'"$D" 'detail=r=detail:{"id":"sample-e-type-series-1"}&'"$D" 'thread=r=thread:{"id":"sample-e-type-series-1"}&'"$D" 'stock=r=stock&'"$D" 'vehicleform=r=vehicleform:{"id":"sample-defender-90"}&'"$D" 'addvehicle=r=vehicleform&'"$D" 'import=r=import&'"$D" 'performance=r=performance&'"$D" 'team=r=team&'"$D" 'about=r=about&'"$D" 'onboarding=r=onboarding')
CLICK() { echo "document.querySelector('[aria-label=\"$1\"]').click()"; }
PH=${1:-a}; SUF=""; EXTRA=""
if [ "$PH" = e ]; then SUF="-light"; EXTRA="&theme=light"; fi
if [ "$PH" = a ] || [ "$PH" = e ]; then
mkdir -p docs/screens/light; L=(); for s in "${LIST[@]}"; do L+=("${s%%=*}$SUF=${s#*=}$EXTRA"); done
node preview/shoot.js "${L[@]}"
[ "$PH" = e ] && mv docs/screens/*-light.png docs/screens/light/
if [ "$PH" = a ]; then
ACT="$(CLICK 'Add vehicle')" node preview/shoot.js 'addvehicle-errors=r=vehicleform&'"$D"
ACT="$(CLICK 'Import')" node preview/shoot.js 'import-error=r=import&'"$D"
ACT="$(CLICK 'Save note')" node preview/shoot.js 'thread-error=r=thread:{"id":"sample-defender-90"}&'"$D"
ACT="$(CLICK 'Add member')" node preview/shoot.js 'team-error=r=team&'"$D"
node preview/shoot.js 'feed-empty=r=feed&empty=1' 'garage-empty=r=garage&empty=1' 'stock-empty=r=stock&empty=1' 'studio-empty=r=studio&empty=1' 'feed-waiting=r=feed&waiting=1'
fi
fi
if [ "$PH" = b ] || [ "$PH" = c ]; then
mkdir -p docs/screens/scroll-end; [ "$PH" = b ] && dims="390 844" || dims="360 640"; set -- $dims
for spec in "${LIST[@]}"; do n=${spec%%=*}; W=$1 H=$2 SCROLL=1 node preview/shoot.js "$spec"; mv docs/screens/$n.png docs/screens/scroll-end/$n-$1x$2.png; done
fi
