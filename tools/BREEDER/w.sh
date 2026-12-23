#!/bin/bash
for i in $(seq 116); do grep -q "^sec" "$1" && break; sleep 5; done; sleep 3; cat "$1"
