#!/usr/bin/env python3
"""Tiny helper: run SQL against the shared Supabase project via the
Management API (needs $SUPABASE_ACCESS_TOKEN). Usage:
  python3 tools/db.py "select ..."      or     python3 tools/db.py -f file.sql
"""
import json, os, sys, urllib.request

def q(sql):
    req = urllib.request.Request(
        "https://api.supabase.com/v1/projects/dzlhsdpgyxnjwudmrnul/database/query",
        data=json.dumps({"query": sql}).encode(),
        headers={"Authorization": "Bearer " + os.environ["SUPABASE_ACCESS_TOKEN"],
                 "Content-Type": "application/json", "User-Agent": "train-cli"})
    return json.loads(urllib.request.urlopen(req).read())

if __name__ == "__main__":
    sql = open(sys.argv[2]).read() if sys.argv[1] == "-f" else sys.argv[1]
    print(json.dumps(q(sql), indent=2, ensure_ascii=False, default=str))
