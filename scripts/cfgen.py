"""Free image generation via Cloudflare Workers AI (FLUX), within the daily free allowance.
Usage: python cfgen.py jobs.json outdir
jobs.json: [{"name": "...", "prompt": "...", "model": "flux-1-schnell", "steps": 8, "w": 1024, "h": 768, "seed": 1}]
Credentials come only from CLOUDFLARE_ACCOUNT_ID / CLOUDFLARE_API_TOKEN (process env, else the
Windows user environment). They are never printed. Existing files are skipped.
"""
import base64, json, os, pathlib, sys, time, urllib.error, urllib.request

def cred(name):
    v = os.environ.get(name)
    if v:
        return v
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as k:
            return winreg.QueryValueEx(k, name)[0]
    except OSError:
        return None

ACC, TOK = cred("CLOUDFLARE_ACCOUNT_ID"), cred("CLOUDFLARE_API_TOKEN")
if not ACC or not TOK:
    sys.exit("Cloudflare credentials are not set")

MODELS = {
    "flux-1-schnell": "@cf/black-forest-labs/flux-1-schnell",
    "flux-2-klein-4b": "@cf/black-forest-labs/flux-2-klein-4b",
    "flux-2-klein-9b": "@cf/black-forest-labs/flux-2-klein-9b",
    "flux-2-dev": "@cf/black-forest-labs/flux-2-dev",
}

def multipart(fields):
    boundary = "----cfgen" + str(int(time.time() * 1000))
    body = b""
    for k, v in fields.items():
        body += (f"--{boundary}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n").encode()
    body += f"--{boundary}--\r\n".encode()
    return body, f"multipart/form-data; boundary={boundary}"

def run(job):
    model = job.get("model", "flux-1-schnell")
    url = f"https://api.cloudflare.com/client/v4/accounts/{ACC}/ai/run/{MODELS[model]}"
    headers = {"Authorization": f"Bearer {TOK}"}
    if model == "flux-1-schnell":
        data = json.dumps({"prompt": job["prompt"], "steps": job.get("steps", 8),
                           "seed": job.get("seed", 1)}).encode()
        headers["Content-Type"] = "application/json"
    else:  # flux-2 family takes multipart form data
        fields = {"prompt": job["prompt"], "width": job.get("w", 1024), "height": job.get("h", 768),
                  "seed": job.get("seed", 1)}
        if "steps" in job:
            fields["steps"] = job["steps"]
        data, ctype = multipart(fields)
        headers["Content-Type"] = ctype
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=240) as r:
        payload = json.loads(r.read())
    img = (payload.get("result") or {}).get("image")
    if not img:
        raise RuntimeError("no image in response: " + json.dumps(payload)[:300])
    return base64.b64decode(img)

def main():
    jobs = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    for i, job in enumerate(jobs, 1):
        f = out / f"{job['name']}.jpg"
        if f.exists():
            print("skip", f.name); continue
        print(f"[{i}/{len(jobs)}] {job['name']} ({job.get('model', 'flux-1-schnell')})", flush=True)
        try:
            f.write_bytes(run(job)); print("  ok", f.stat().st_size, "bytes", flush=True)
        except urllib.error.HTTPError as e:
            print("  HTTP", e.code, e.read()[:400].decode("utf-8", "replace"), flush=True)
        except Exception as e:
            print("  error:", str(e)[:400], flush=True)

if __name__ == "__main__":
    main()
