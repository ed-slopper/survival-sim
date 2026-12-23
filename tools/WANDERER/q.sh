#!/bin/bash
# single-shot background-safe
D=$(dirname $0); A=$(date +%s); bash $D/run.sh "$@" 2>&1; echo "waited+ran $(( $(date +%s)-A ))"
