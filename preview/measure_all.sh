#!/bin/bash
# usage: WS=390x844 FS="0 1" TH=dark|light bash preview/measure_all.sh. Per-text-node contrast on fixture renders.
export NODE_PATH=../Langvi/node_modules; cd ~/apps/Revline
source <(sed -n '/^FX=/p;/^D=/p' preview/shoot_all.sh)
NAMES="feed search garage studio more detail thread stock vehicleform addvehicle import performance team about onboarding"
SP=('feed=r=feed&'"$D" 'search=r=search&'"$D" 'garage=r=garage&'"$D" 'studio=r=studio&'"$D" 'more=r=more&'"$D" 'detail=r=detail:{"id":"sample-e-type-series-1"}&'"$D" 'thread=r=thread:{"id":"sample-e-type-series-1"}&'"$D" 'stock=r=stock&'"$D" 'vehicleform=r=vehicleform:{"id":"sample-defender-90"}&'"$D" 'addvehicle=r=vehicleform&'"$D" 'import=r=import&'"$D" 'performance=r=performance&'"$D" 'team=r=team&'"$D" 'about=r=about&'"$D" 'onboarding=r=onboarding')
TH=${TH:-dark}; L=(); for s in "${SP[@]}"; do L+=("$s&theme=$TH"); done
for w in ${WS}; do for f in ${FS}; do d=/tmp/sx-$TH-$w-$f; mkdir -p $d/img; rm -f $d/*.json
 W=${w%x*} H=${w#*x} SCROLL=$f TEXTS=$d node preview/shoot.js "${L[@]}" >/dev/null 2>&1
 for n in $NAMES; do mv docs/screens/$n.png $d/img/ 2>/dev/null; done
 echo "== $TH $w $f"; SC=2 NAV=0 python3 tools/measure_text.py $d $d/img $NAMES 2>&1 | grep -E "below 4.5: [1-9]|Error|Trace"
done; done; echo DONE
