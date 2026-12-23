#!/bin/bash
# setlook.sh "NAMES" : builds these pieces and packs their pictures
cd $(dirname $0); T=${T:-110} SPP=${SPP:-24} bash run3.sh ${S:-set3.py} $1 | grep "Err\|{'\|File\|line"; python3 texp.py $(for n in $1;do echo game/$n;done) | tail -1
