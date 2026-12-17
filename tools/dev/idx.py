import os,re,sys
D='/home/claude/gmj/media/photos/2026'
fs=sorted(os.listdir(D),key=lambda f:int(f.split('_')[1]))
def path(i): return os.path.join(D,fs[i-1])
