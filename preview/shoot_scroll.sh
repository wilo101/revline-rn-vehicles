#!/bin/bash
# intermediate scroll states for contrast checks -> /tmp/ct
export NODE_PATH=../Langvi/node_modules
mkdir -p /tmp/ct
for f in 0 0.33 0.66 1; do
 for w in 390x844 360x640; do
  W=${w%x*} H=${w#*x} SCROLL=$f timeout 50 node preview/shoot.js "home=r=home" "payments=r=payments" "asset=r=asset:{\"id\":\"a1\"}" "cards=r=cards" "analytics=r=analytics" >/dev/null 2>&1
  for n in home payments asset cards analytics; do cp docs/screens/$n.png /tmp/ct/$n-$w-$f.png; done
 done
done
