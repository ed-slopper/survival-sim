#!/bin/bash
# bash g.sh <save in|new> <save out|-> <columns>  < actions.js ; pictures land in shots/A.jpg
cd "$(dirname "$0")"; mkdir -p shots; rm -f shots/z*.png
{ echo 'module.exports=async t=>{'; cat prelude.js -; echo 'log(await t.txt());log(await t.num());}'; } > cur.js
node play.cjs "$1" "$2" cur.js; bash sheet.sh A "$3" $(cd shots; ls z*.png | sed 's/.png//')
