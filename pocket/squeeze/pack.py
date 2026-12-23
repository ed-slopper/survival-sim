import lzma,sys
d=sys.stdin.buffer.read()
sys.stdout.buffer.write(lzma.compress(d,format=lzma.FORMAT_ALONE,filters=[{'id':lzma.FILTER_LZMA1,'preset':9|lzma.PRESET_EXTREME,'lc':3,'lp':0,'pb':0,'nice_len':273,'dict_size':1<<23}]))
