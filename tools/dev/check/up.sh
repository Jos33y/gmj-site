cd /home/claude/gmj/check
curl -s -o /dev/null http://127.0.0.1:4321/ || (setsid nohup python3 -I serve.py /home/claude/gmj/repo/dist 4321 >/dev/null 2>&1 &)
sleep 1
